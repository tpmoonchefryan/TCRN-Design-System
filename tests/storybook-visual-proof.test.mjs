import assert from "node:assert/strict";
import test from "node:test";
import { expect } from "@playwright/test";
import { APPROVED_BOARD_IDS } from "../scripts/lib/approved-site-pins.mjs";
import { APPROVED_API_BOARDS,checkProjection,expectedOutputPaths,validateOutputMembers,compiled,managerIndexIssues,MANAGER_STORY_IDS } from "../scripts/lib/published-standard-proof.mjs";
const registry=Object.entries(APPROVED_BOARD_IDS).map(([id,sourceId])=>({id,sourceId}));
const {ROOT}=await import("../scripts/lib/approved-site-source.mjs");
const {approvedApi:apis}=await compiled(ROOT,"apps/storybook/dist/approved-api.js");
test("V3 registry and checker agreeing cannot grant authority to an unsupported old story or API",()=>{assert.deepEqual(checkProjection(registry,apis),[]);const altered=[...registry,{id:"brand-identity",sourceId:registry[3].sourceId}];const bogusLocalChecker=rows=>rows===altered;assert.equal(bogusLocalChecker(altered),true);assert.ok(checkProjection(altered,apis).length);assert.ok(checkProjection(registry,[...apis,{name:"StateView",board:"01-tokens",props:["state"]}]).length);assert.ok(checkProjection(registry,apis.map(a=>a.name==="Button"?{...a,board:"04-brand"}:a)).length);});
test("V7 rejects unlinked pages, renamed assets and old compiled JS by exact output membership",()=>{
 const expected=expectedOutputPaths();
 assert.deepEqual(validateOutputMembers(expected,expected),[]);
 for(const stale of ["reference-components.html","assets/renamed-mark.svg","en/brand-identity.html","old-client.js","fonts/old.woff2",
  ...["zh-CN","en","ja","ko","fr"].map(locale=>`${locale}/source.html`)]){
  assert.ok(validateOutputMembers([...expected,stale],expected).some(issue=>issue.includes(stale)));
 }
});

import { API_BEHAVIOR_REQUIREMENTS,apiBehaviorIssues,readApiFacts,exerciseApiBoard } from '../scripts/lib/published-api-browser.mjs';
test('all28 API semantics require complete formal text and actual behavior, not arbitrary nonempty props',()=>{
 assert.equal(Object.keys(API_BEHAVIOR_REQUIREMENTS).length,28);
 assert.ok(checkProjection(registry,apis.map(a=>({...a,props:['formal obligation'],formal:'formal obligation'}))).length);
 for(const api of apis){assert.ok(checkProjection(registry,apis.map(a=>a.name===api.name?{...a,formal:a.formal.slice(0,20)}:a)).length,api.name);const good=Object.fromEntries(API_BEHAVIOR_REQUIREMENTS[api.name].map(k=>[k,true]));assert.deepEqual(apiBehaviorIssues(api.name,good),[]);for(const key of API_BEHAVIOR_REQUIREMENTS[api.name])assert.ok(apiBehaviorIssues(api.name,{...good,[key]:false}).some(issue=>issue.includes(key)));}
 const icon=apis.find(a=>a.name==='IconButton');assert.ok(checkProjection(registry,apis.map(a=>a===icon?{...a,props:a.props.filter(p=>!p.includes('children'))}:a)).length);
});
test('manager emitted CSF closure rejects hidden, extra or wrong-module stories',()=>{
 const output=path.join(ROOT,'apps/storybook/storybook-preview-static'),adopted=adoptedStateStories(ROOT,output).members;
 const entries=JSON.parse(fs.readFileSync(path.join(output,'index.json'),'utf8')).entries;assert.deepEqual(managerIndexIssues({entries},adopted),[]);
 assert.ok(managerIndexIssues({entries:{...entries,legacy:{id:'legacy',type:'story',title:'Style Guide',importPath:'./src/legacy.stories.tsx'}}},adopted).length);
 const changed=structuredClone(entries);changed[MANAGER_STORY_IDS[0]].importPath='./src/renamed-legacy.stories.tsx';assert.ok(managerIndexIssues({entries:changed},adopted).length);
 const sourceId = 'published-standards--source';
 const source = { ...entries[MANAGER_STORY_IDS[0]], id: sourceId };
 assert.ok(managerIndexIssues({ entries: { ...entries, [sourceId]: source } }, adopted).length);
 const miskeyed = { ...entries, [sourceId]: entries[MANAGER_STORY_IDS[0]] };
 delete miskeyed[MANAGER_STORY_IDS[0]];
 assert.ok(managerIndexIssues({ entries: miskeyed }, adopted).length);
 for (const name of ['home', 'api']) {
   const missing = { ...entries };
   delete missing[`published-standards--${name}`];
   assert.ok(managerIndexIssues({ entries: missing }, adopted).length);
 }
});

import os from 'node:os';
import { sha256 } from '../scripts/lib/approved-site-source.mjs';
import { adoptedStateStories } from '../scripts/lib/published-standard-proof.mjs';
test('manager emitted CSF closure admits an adopted member\'s state stories only as its family data file registers them',()=>{
 const output=path.join(ROOT,'apps/storybook/storybook-preview-static'),entries=JSON.parse(fs.readFileSync(path.join(output,'index.json'),'utf8')).entries;
 const registry=adoptedStateStories(ROOT,output);assert.deepEqual(registry.issues,[]);assert.deepEqual(managerIndexIssues({entries},registry.members),[]);
 // Badge with two states registered in families/feedback.tsx, beside whatever the build registers for other members.
 const others=registry.members.filter(member=>member.name!=='Badge');
 const base=Object.fromEntries(Object.entries(entries).filter(([id])=>!id.startsWith('components-badge--')));
 const badge={name:'Badge',group:'Feedback',file:'components/Badge.stories.tsx',stories:['components-badge--default','components-badge--tones']};
 const story=(id,exportName,overrides={})=>({type:'story',subtype:'story',id,name:exportName,title:'Components/Feedback/Badge',importPath:'./src/components/Badge.stories.tsx',tags:['dev','test','manifest'],exportName,...overrides});
 const served={...base,'components-badge--default':story('components-badge--default','Default'),'components-badge--tones':story('components-badge--tones','Tones')};
 assert.deepEqual(managerIndexIssues({entries:served},[...others,badge]),[]);
 const unlisted=id=>[`Manager stories: Stale or unpublished output file: ${id}`];
 // Not registered: no states in the family file, or a story beyond the registered states.
 assert.deepEqual(managerIndexIssues({entries:served},others),[...unlisted('components-badge--default'),...unlisted('components-badge--tones'),'Unapproved manager CSF module components-badge--default','Unapproved manager CSF module components-badge--tones']);
 assert.deepEqual(managerIndexIssues({entries:served},[...others,{...badge,stories:['components-badge--default']}]),[...unlisted('components-badge--tones'),'Unapproved manager CSF module components-badge--tones']);
 // Registered but not served.
 const partial={...served};delete partial['components-badge--tones'];
 assert.deepEqual(managerIndexIssues({entries:partial},[...others,badge]),['Manager stories: Missing current output file: components-badge--tones']);
 // A story of a member that does not exist.
 const ghost={...served,'components-ghost--default':story('components-ghost--default','Default',{title:'Components/Feedback/Ghost',importPath:'./src/components/Ghost.stories.tsx'})};
 assert.deepEqual(managerIndexIssues({entries:ghost},[...others,badge]),[...unlisted('components-ghost--default'),'Unapproved manager CSF module components-ghost--default']);
 // A registered story served from another module or under another group.
 for(const moved of [{importPath:'./src/components/Toast.stories.tsx'},{title:'Components/Overlays/Badge'},{title:'Adopted support/Batch 3 components and VoxWard shell',importPath:'./src/voxward-batch3.stories.tsx'}]){
  assert.deepEqual(managerIndexIssues({entries:{...served,'components-badge--tones':story('components-badge--tones','Tones',moved)}},[...others,badge]),['Unapproved manager CSF module components-badge--tones']);
 }
});
test('adopted state stories are read from the built AI shards and their family data files',t=>{
 const built=path.join(ROOT,'apps/storybook/storybook-static'),index=JSON.parse(fs.readFileSync(path.join(built,'ai/index.json'),'utf8'));
 const rule=index.rules.find(entry=>entry.id==='component/Badge'),shard=JSON.parse(fs.readFileSync(path.join(built,rule.path),'utf8'));
 const output=fs.mkdtempSync(path.join(os.tmpdir(),'tcrn-adopted-stories-'));t.after(()=>fs.rmSync(output,{recursive:true}));
 const registryOf=(stories,content={})=>{
  const bytes=JSON.stringify({...shard,content:{...shard.content,stories,...content}});
  fs.mkdirSync(path.join(output,path.dirname(rule.path)),{recursive:true});fs.writeFileSync(path.join(output,rule.path),bytes);
  fs.writeFileSync(path.join(output,'ai/index.json'),JSON.stringify({...index,rules:[{...rule,sha256:sha256(bytes)}]}));
  return adoptedStateStories(ROOT,output);
 };
 const states=[{state:'default',id:'components-badge--default'},{state:'tones',id:'components-badge--tones'}],label=`Adopted state stories (${path.basename(output)})`;
 assert.deepEqual(registryOf(states),{issues:[],members:[{name:'Badge',group:'Feedback',file:'components/Badge.stories.tsx',stories:['components-badge--default','components-badge--tones']}]});
 assert.deepEqual(registryOf([]),{issues:[],members:[]});
 // A story of a member that does not exist, of another member or without a state registers nothing.
 for(const id of ['components-ghost--default','components-toast--default','components-badge--'])assert.deepEqual(registryOf([...states,{state:'other',id}]),{issues:[`${label}: Badge lists story ${id}, which is not its own`],members:[]});
 // Nor does a family data file changed since the build, a shard that differs from its index entry or a missing index.
 assert.deepEqual(registryOf(states,{familySource:{...shard.content.familySource,sha256:'0'.repeat(64)}}),{issues:[`${label}: Badge family data file ${shard.content.familySource.path} differs from the build`],members:[]});
 registryOf(states);fs.appendFileSync(path.join(output,rule.path),' ');
 assert.deepEqual(adoptedStateStories(ROOT,output),{issues:[`${label}: component/Badge shard is missing or differs from the index`],members:[]});
 assert.deepEqual(adoptedStateStories(ROOT,path.join(output,'missing')),{issues:['Adopted state stories (missing): AI index missing'],members:[]});
});

import { formalLockupExpectations,lockupRoleIssues,shellBrandNameIssues,SHELL_BRAND_NAMES,adoptedIconNames } from '../scripts/lib/published-api-browser.mjs';
import { readApprovedSource,sourceElements,extractMatrixOccurrences,extractIcons,extractMarks } from '../scripts/lib/approved-site-source.mjs';
import { exerciseDocsNavigation } from '../scripts/lib/published-docs-browser.mjs';
import { managerStoryId,publishedBoardUrl,proofContexts,publishedTextRoleIssues,withPublishedBrowser,openPublishedBoard,publishedShortcutOccurrences,publishedShortcutLocator,collectPublishedShortcuts,configureProofPage,readFamilyCell,ownedVisibleListbox } from '../scripts/lib/published-browser-proof.mjs';

test('06 measures the labelled native radios in one selectable group and detects wrong state',async()=>{
 for(const entry of ['static','manager'])await withPublishedBrowser(async({browser,base,source})=>{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  const reference=await browser.newPage({viewport:{width:2640,height:1000}});
  const cells=extractMatrixOccurrences(source).filter(cell=>cell.board==='06-inputs');
  try{
   await openPublishedBoard(page,{base,entry,locale:'en',board:'06-inputs'});
   await reference.goto(`${base}/__formal/06-inputs`);
   const marker=id=>page.locator(`[data-source-cell-id="${id}"]`);
   const read=id=>{
    const index=cells.findIndex(cell=>cell.cellId===id);
    return readFamilyCell({page,actual:marker(id),reference:reference.locator('[data-cell]').nth(index),cell:cells[index]});
   };
   for(const suffix of ['l','n']){
    const edgeId=`rd-edge-${suffix}`,selectedId=`rd-on-${suffix}`;
    const group=marker(edgeId).locator('xpath=ancestor::fieldset[1]');
    const edge=group.getByRole('radio',{name:'Public',exact:true}),selected=group.getByRole('radio',{name:'Team only',exact:true});
    assert.equal(await group.getByRole('radio').count(),3);
    for(const id of [edgeId,selectedId]){
     const result=await read(id);
     assert.ok(result.ok,`${entry}/${id}: ${result.reason}`);
     assert.equal(result.reading.radio.indeterminate,false);
    }
    await selected.press('ArrowUp');
    assert.equal(await edge.isChecked(),true);
    assert.equal(await selected.isChecked(),false);
    assert.match((await read(edgeId)).reason,/RadioGroup native option state or group/);
    await edge.press('ArrowDown');
    assert.equal(await selected.isChecked(),true);
    // Reproduce the original native selector state by separating the checked option.
    const originalName=await selected.getAttribute('name');
    try{
     await selected.evaluate(el=>el.name+='-independent');
     const changed=await read(edgeId);
     assert.equal(changed.reading.radio.indeterminate,true);
     assert.match(changed.reason,/RadioGroup native option state or group/);
    }finally{await selected.evaluate((el,name)=>el.name=name,originalName);}
    assert.ok((await read(edgeId)).ok);
   }
  }finally{await page.close();await reference.close();}
 },{entry});
});

test('06 measures only the owned visible listbox and retains its local theme across reopen',async()=>{
 for(const entry of ['static','manager'])await withPublishedBrowser(async({browser,base,source})=>{
  const reference=await browser.newPage({viewport:{width:2640,height:1000}});
  const cells=extractMatrixOccurrences(source).filter(cell=>cell.board==='06-inputs');
  try{
   await reference.goto(`${base}/__formal/06-inputs`);
   for(const outerTheme of ['light','dark']){
    const page=await browser.newPage({viewport:{width:1440,height:1000}});
    try{
     await configureProofPage(page,outerTheme);
     await openPublishedBoard(page,{base,entry,locale:'zh-CN',board:'06-inputs'});
     assert.equal(await page.locator('.docs-shell').getAttribute('data-tcrn-theme'),outerTheme);
     const localTheme=outerTheme==='light'?'dark':'light';
     const index=cells.findIndex(cell=>cell.cellId===`opt-sel-${localTheme==='light'?'l':'n'}`);
     const cell=cells[index],actual=page.locator(`[data-source-cell-key="${cell.key}"]`);
     const pane=actual.locator('xpath=ancestor::*[@data-tcrn-theme][1]');
     const trigger=actual.getByRole('button');
     const read=()=>readFamilyCell({page,actual,reference:reference.locator('[data-cell]').nth(index),cell});
     const baseline=await read();
     assert.ok(baseline.ok,`${entry}/${outerTheme}: ${baseline.reason}`);
     assert.equal(baseline.reading.background,baseline.referenceReading.background);
     assert.equal(baseline.reading.color,baseline.referenceReading.color);

     const id=await trigger.getAttribute('aria-controls');
     const hiddenId=await page.locator('body > .tcrn-multi-select-dropdown__list[hidden]').evaluateAll((lists,id)=>{
      const own=document.getElementById(id),text=own.querySelector('[data-multi-select-label]').textContent;
      return lists.find(list=>list!==own&&list.getBoundingClientRect().width===0&&list.querySelector('[data-multi-select-label]').textContent===text)?.id;
     },id);
     assert.ok(hiddenId,'a hidden instance has the same option text');
     try{
      await trigger.evaluate((el,wrong)=>el.setAttribute('aria-controls',wrong),hiddenId);
      await assert.rejects(read(),/aria-controls must identify one visible listbox/);
     }finally{await trigger.evaluate((el,id)=>el.setAttribute('aria-controls',id),id);}

     try{
      await pane.evaluate(el=>el.removeAttribute('data-tcrn-theme'));
      const lost=await read();
      assert.equal(lost.ok,false);
      assert.match(lost.reason,/MultiSelect owned option wash/);
     }finally{await pane.evaluate((el,theme)=>el.setAttribute('data-tcrn-theme',theme),localTheme);}
     assert.ok((await read()).ok);

     await trigger.click();
     const list=await ownedVisibleListbox(page,trigger),option=list.getByRole('option');
     assert.equal(await list.evaluate(el=>el.parentElement===document.body&&getComputedStyle(el).position==='fixed'),true);
     assert.equal(await list.getAttribute('data-tcrn-theme'),localTheme);
     assert.equal(await list.evaluate(el=>getComputedStyle(el).colorScheme),localTheme);
     assert.equal(await option.evaluate(el=>el===document.activeElement),true);
     await pane.evaluate((el,theme)=>el.setAttribute('data-tcrn-theme',theme),outerTheme);
     assert.equal(await list.getAttribute('data-tcrn-theme'),outerTheme,'theme changes while the list is open');
     await pane.evaluate((el,theme)=>el.setAttribute('data-tcrn-theme',theme),localTheme);
     assert.equal(await list.getAttribute('data-tcrn-theme'),localTheme);

     await page.keyboard.press('Space');
     assert.equal(await option.getAttribute('aria-selected'),'false');
     await page.keyboard.press('Escape');
     assert.equal(await list.count(),0);
     assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
     await trigger.press('ArrowDown');
     assert.equal(await option.evaluate(el=>el===document.activeElement),true);
     assert.equal(await option.getAttribute('aria-selected'),'false');
     await option.click();
     assert.equal(await option.getAttribute('aria-selected'),'true');
     await page.keyboard.press('Escape');
     assert.equal(await trigger.getAttribute('aria-expanded'),'false');
     assert.ok((await read()).ok);
    }finally{await page.close();}
   }
  }finally{await reference.close();}
 },{entry});
});
import { publishedShortcutContexts } from '../scripts/lib/published-standard-proof.mjs';
import { extractTokens } from '../scripts/lib/approved-site-source.mjs';
import fs from 'node:fs';
import path from 'node:path';
test('published form and shell role comparison rejects wrong-form and wrong-shell ink-3 in every entry/locale/theme',async()=>{
 const source=readApprovedSource(),tokens=extractTokens(source),roles=publishedShortcutOccurrences(source);
 assert.equal(roles.length,14);assert.equal(roles.filter(role=>role.annotatedCell).length,3);
 assert.equal(roles.filter(role=>role.board==='06-inputs').length,8);
 for(const theme of ['light','dark'])assert.deepEqual(roles.filter(role=>role.scene==='form'&&role.theme===theme).map(role=>role.state),['default','hover','focus','sm']);
 for(const entry of ['static','manager'])await withPublishedBrowser(async({browser,base,source})=>{
  for(const locale of ['zh-CN','en','ja','ko','fr'])for(const board of ['06-inputs','07a-shell-upper','07b-shell-lower']){
   const page=await browser.newPage({viewport:{width:1440,height:1000}}),reference=await browser.newPage({viewport:{width:2640,height:1000}});
   try{
    await reference.goto(`${base}/__formal/${board}`);await reference.evaluate(()=>document.fonts.ready);
    await openPublishedBoard(page,{base,entry,locale,board,originalSpecimens:board.startsWith("07")});
    const collect=()=>collectPublishedShortcuts({source,board,reference,page,entry,locale}),baseline=await collect(),localRoles=roles.filter(role=>role.board===board);
    assert.equal(baseline.observed,localRoles.length);assert.deepEqual(baseline.fidelityIssues,[],`${entry}/${locale}/${board}`);
    // Baseline contrast issues are retained by the production proof. They cannot
    // turn a source-faithful reading into a color exception or a visual pass.
    for(const role of localRoles){
     const actual=publishedShortcutLocator(page,role),values=Object.fromEntries(tokens.themed.map(row=>[row.key,row[role.theme]]));
     const changes=[{label:'wrong role ink',style:{color:values['ink-3']}}];
     if(role.scene!=='form')changes.push({label:'wrong context typography',style:{fontSize:role.scene==='menu'?'10px':'10.5px'}},{label:'form capsule in shell',style:{border:'1px solid currentColor',padding:'0 4px',borderRadius:'4px'}});
     for(const change of changes){
      const previous=await actual.getAttribute('style');
      try{
       await actual.evaluate((element,style)=>Object.assign(element.style,style),change.style);
       const changed=await collect(),reading=changed.observations.find(row=>row.key===role.key);
       assert.ok(reading.fidelityIssues.length,`${entry}/${locale}/${role.key}: ${change.label} must reach the production collector`);
       if(change.label==='wrong role ink')assert.ok(reading.fidelityIssues.includes('published text role color'));
       if(change.label==='wrong context typography')assert.ok(reading.fidelityIssues.includes('published shortcut fontSize'));
       if(change.label==='form capsule in shell')assert.ok(reading.fidelityIssues.includes('published shortcut borderWidths'));
       assert.deepEqual(reading.reference,baseline.observations.find(row=>row.key===role.key).reference,'independent published reference is unchanged by candidate mutations');
      }finally{await actual.evaluate((element,style)=>{if(style===null)element.removeAttribute('style');else element.setAttribute('style',style);},previous);}
     }
     if(role.scene==='drop'){
      const parent=await actual.locator('..').elementHandle();
      const original=await actual.evaluate(element=>{const html=element.outerHTML;element.remove();return html;});
      try{assert.ok((await collect()).observations.find(row=>row.key===role.key).fidelityIssues.some(issue=>issue.includes('Missing or duplicate')),'actual missing dropdown kbd is observable');}
      finally{
       await parent.evaluate((element,html)=>element.insertAdjacentHTML('beforeend',html),original);
       await parent.dispose();
      }
     }
    }
    assert.deepEqual((await collect()).fidelityIssues,[],'all actual nodes/styles restored');
   }finally{await page.close();await reference.close();}
  }
 },{entry});
});
test('the real navigation caller accepts only the two registered dialog-role destinations and reaches every later assertion',async()=>{
 const source=readApprovedSource(),base='http://127.0.0.1:1234',formal=Object.fromEntries(apis.map(api=>[api.name,{board:api.board}]));
 const sourceLabels={'zh-CN':'正式来源',en:'Published source',ja:'公開済みソース',ko:'게시된 원본',fr:'Source publiée'};
 for(const entry of ['static','manager'])for(const locale of ['zh-CN','en','ja','ko','fr']){
  const emptyQueries=['StateView','brand-identity','tcrn-brand-mark.svg',sourceLabels[locale],source.manifest.site.sourceCommit];
  function caller(alter=rows=>rows,activate=target=>target){
   let url='',query='',board='01-tokens';const emptyWaits=[],activations=[];
   const boardHref=id=>entry==='static'?publishedBoardUrl(base,entry,locale,id).slice(base.length):new URL(publishedBoardUrl(base,entry,locale,id)).search;
   const apiHref=name=>entry==='static'?`/${locale}/api.html#api-${name}`:`${formal[name] ? boardHref(formal[name].board) : `?id=published-standards--api&viewMode=story&globals=locale:${locale}`}#api-${name}`;
   const roleRows=()=>alter(['Dialog','ConfirmActionDialog','ShellBrandButton','ShellMenu'].map(name=>({id:`api-${name}`,name,href:apiHref(name)})));
   const roleQuery=()=>query.trim().normalize('NFKC').toLowerCase()==='dialog';
   const destination=href=>{const target=new URL(href,url||base);target.searchParams.sort();return activate(target).href;};
   const result=name=>({waitFor:async()=>{},getAttribute:async key=>{assert.equal(key,'href');return apiHref(name);},click:async()=>{url=destination(apiHref(name));board=formal[name].board;activations.push(name);}});
   const links={
    first:()=>({waitFor:async options=>{assert.deepEqual(options,{state:'visible'});assert.ok(roleQuery());}}),
    evaluateAll:async()=>{assert.ok(roleQuery());return roleRows();},
    count:async()=>roleQuery()?roleRows().length:0,
    filter:({has})=>{const name=Object.keys(formal).find(name=>has.options.hasText.test(name));assert.equal(query,name);return result(name);},
   };
   const menu={locator:selector=>{
    if(selector==='[data-shell-search] input[type="search"]')return {fill:async value=>{query=value;}};
    if(selector==='[data-search-result]')return links;
    if(selector==='[data-product-shell-search-empty]:not([hidden])')return {waitFor:async()=>{emptyWaits.push(query);assert.ok(emptyQueries.includes(query),'Dialog must never await an impossible empty state');}};
    const href=/^a\[data-shell-row\]\[href="([^"]+)"\]$/.exec(selector)?.[1];assert.ok(href,selector);
    return {count:async()=>1,click:async()=>{board=Object.keys(APPROVED_BOARD_IDS).find(id=>boardHref(id)===href);assert.ok(board);url=destination(href);}};
   }};
   const shell={first(){return this;},locator:selector=>{
    if(selector==='[data-shell-brand]')return {first:()=>({getAttribute:async()=> 'true'})};
    assert.equal(selector,':scope > .tcrn-shell-menu');return menu;
   }};
   const page={url:()=>url,goto:async value=>{url=value;return {status:()=>200};},evaluate:async()=>{},waitForURL:async value=>{assert.equal(url,value);},locator:(selector,options)=>{
    if(selector==='.tcrn-product-shell')return shell;
    if(selector==='strong')return {options};
    if(selector==='[data-approved-board]')return {first:()=>({getAttribute:async()=>board})};
    return {waitFor:async()=>{const name=/^\[data-approved-api="([^"]+)"\]$/.exec(selector)?.[1];if(name)assert.equal(new URL(url).hash,`#api-${name}`);else assert.ok(selector==='[data-docs-ready="true"]'||selector===`[data-approved-board="${board}"]`,selector);}};
   }};
   return {run:()=>exerciseDocsNavigation(page,{base,entry,locale,source,formal}),state:()=>({emptyWaits,activations})};
  }
  const good=caller(),reading=await good.run();assert.deepEqual(reading.issues,[]);
  assert.deepEqual(reading.observations.filter(o=>o.kind==='document-navigation').map(o=>o.board),Object.keys(APPROVED_BOARD_IDS));
  assert.deepEqual(reading.observations.filter(o=>o.kind==='dialog-role-search').map(o=>o.query),['Dialog','  ＤｉＡｌＯｇ  ']);
  assert.deepEqual(good.state(),{emptyWaits:emptyQueries,activations:apis.map(api=>api.name)});
  for(const activate of [
   target=>{if(entry==='manager')target.searchParams.set('globals',`locale:${locale==='en'?'fr':'en'}`);else target.pathname=target.pathname.replace(`/${locale}/`,`/${locale==='en'?'fr':'en'}/`);return target;},
   target=>{if(entry==='manager')target.searchParams.set('id','published-standards--unsupported');else target.pathname=target.pathname.replace('/01-tokens.html','/06-inputs.html');return target;},
  ])assert.ok((await caller(rows=>rows,activate).run()).issues.some(issue=>issue.includes('document navigation activation')),'canonical query encoding must still reject the wrong locale or document');
  for(const alter of [rows=>rows.slice(0,1),rows=>[...rows,{id:'api-Dialog',name:'Dialog',href:entry==='static'?`/${locale}/api.html#api-Dialog`:`${publishedBoardUrl(base,entry,locale,'07b-shell-lower').slice(base.length)}#api-Dialog`}],rows=>rows.map((row,i)=>i?row:{...row,id:'api-UnknownDialog'}),rows=>rows.map((row,i)=>i?row:{...row,href:`/en/api.html#api-ShellBrandButton-wrong`})]){
   assert.ok((await caller(alter).run()).issues.some(issue=>issue.includes('dialog role search')),'missing, extra, unsupported or misrouted role hits must fail the actual caller');
  }
 }
});

test('native DatePicker indicator measurement rejects a visible UA glyph and accepts the restored real control',async()=>{
 for(const entry of ['static','manager'])await withPublishedBrowser(async({browser,base,source})=>{
  const page=await browser.newPage();
  try{
   await openPublishedBoard(page,{base,entry,locale:'en',board:'06-inputs'});
   const read=async()=>(await exerciseApiBoard(page,'06-inputs',await readApiFacts(page,{source,locale:'en'}))).DatePicker;
   const baseline=await read();assert.equal(baseline.nativeIso,true);assert.equal(baseline.calendarIcon,true);assert.equal(baseline.nativeIndicator.opacity,'0');assert.deepEqual(apiBehaviorIssues('DatePicker',baseline),[]);
   const override=await page.addStyleTag({content:'[data-approved-board] input[type="date"]::-webkit-calendar-picker-indicator{opacity:1!important}'});
   try{
    const changed=await read();assert.equal(changed.nativeIso,true);assert.equal(changed.calendarIcon,true);assert.equal(changed.nativeIndicator.opacity,'1');
    assert.ok(apiBehaviorIssues('DatePicker',changed).some(issue=>issue.includes('calendarIndicator')));
   }finally{await override.evaluate(element=>element.remove());}
   assert.deepEqual(apiBehaviorIssues('DatePicker',await read()),[]);
  }finally{await page.close();}
 },{entry});
});

test('native DatePicker retains its settled ring through every segment and calendar stop', async () => {
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { Input, DatePicker, Button, tcrnComponentCss } = await compiled(ROOT, 'packages/ui-react/dist/approved.js');
  const { tcrnTokenCss } = await compiled(ROOT, 'packages/ui-tokens/dist/index.js');
  const segments = ['-webkit-datetime-edit-month-field', '-webkit-datetime-edit-day-field', '-webkit-datetime-edit-year-field'];
  const observations = [];
  await withPublishedBrowser(async ({ browser }) => {
    const contexts = ['light', 'dark'].flatMap(theme => [1280, 390, 320].flatMap(width =>
      ['none', 'active'].map(forcedColors => ({ theme, width, forcedColors }))));
    for (const { theme, width, forcedColors } of contexts) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      await page.emulateMedia({ forcedColors });
      try {
        for (const state of ['default', 'error', 'readonly', 'disabled']) {
          const label = `${theme}/${width}/${forcedColors}/${state}`;
          const invalid = state === 'error';
          const markup = renderToStaticMarkup(h('form', null,
            h(Input, { id: 'before-date', 'aria-label': 'Before date' }),
            h('label', { htmlFor: 'native-date' }, 'Review date'),
            h(DatePicker, {
              id: 'native-date', name: 'reviewDate', defaultValue: '2026-10-20',
              min: '2026-01-01', max: '2027-12-31',
              readOnly: state === 'readonly', disabled: state === 'disabled',
              'aria-invalid': invalid || undefined,
              'aria-describedby': invalid ? 'date-error' : undefined,
            }),
            invalid ? h('p', { id: 'date-error' }, 'Choose an allowed date.') : null,
            h(Button, { id: 'after-date', type: 'button' }, 'After date')));
          // Only the fixture owns the form column; all control paint is the public CSS.
          await page.setContent(`<!doctype html><html lang="en" data-tcrn-root data-tcrn-theme="${theme}"><head><style>${tcrnTokenCss}${tcrnComponentCss}
      body{margin:16px}form{display:grid;gap:var(--tcrn-space-2);inline-size:100%;max-inline-size:26rem}</style></head><body>${markup}</body></html>`);
          const date = page.locator('#native-date');
          const before = page.locator('#before-date');
          const after = page.locator('#after-date');
          const read = async () => {
            // The package animates box-shadow for 120ms. Inspect the settled result.
            await page.waitForTimeout(180);
            return date.evaluate((input, state) => {
              const style = getComputedStyle(input), rect = input.getBoundingClientRect();
              const probe = document.createElement('span');
              input.parentElement.append(probe);
              probe.style.boxShadow = style.getPropertyValue(`--tcrn-pair-edge-${state === 'error' ? 'ef' : state === 'readonly' ? 'r' : 'f'}`);
              const expected = getComputedStyle(probe).boxShadow;
              probe.remove();
              return {
                active: document.activeElement === input,
                within: input.matches(':focus-within'), visible: input.matches(':focus-visible'),
                shadow: style.boxShadow, expected, outline: style.outlineWidth,
                outlineStyle: style.outlineStyle, outlineColor: style.outlineColor,
                value: input.value, geometry: [rect.x, rect.y, rect.width, rect.height],
              };
            }, state);
          };
          const baseline = await read();
          const session = await page.context().newCDPSession(page);
          try {
            await session.send('DOM.enable');
            const { root } = await session.send('DOM.getDocument', { depth: -1, pierce: true });
            const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#native-date' });
            const { node } = await session.send('DOM.describeNode', { nodeId, depth: -1, pierce: true });
            const shadow = node.shadowRoots?.find(root => root.shadowRootType === 'user-agent');
            assert.ok(shadow, `${label}: Chromium native date shadow root is observable`);
            const { object } = await session.send('DOM.resolveNode', { nodeId: shadow.nodeId });
            const nativeFocus = async () => (await session.send('Runtime.callFunctionOn', {
              objectId: object.objectId,
              functionDeclaration: 'function(){return this.activeElement?.getAttribute("pseudo")??null}',
              returnByValue: true,
            })).result.value;
            const expectedStops = state === 'disabled' ? [] : state === 'readonly' ? segments : [...segments, '-webkit-calendar-picker-indicator'];
            const forward = [], backward = [];
            const assertFocus = async (expected) => {
              const actual = await read();
              assert.equal(actual.active, true, `${label}/${expected}: native owner stays active`);
              assert.equal(actual.within, true, `${label}/${expected}: descendant focus belongs to the date`);
              assert.equal(await nativeFocus(), expected, `${label}: real native tab order`);
              assert.deepEqual(actual.geometry, baseline.geometry, `${label}: focus never changes layout`);
              assert.equal(actual.value, '2026-10-20', `${label}: Tab never changes the ISO value`);
              assert.equal(actual.outline, '2px', `${label}/${expected}: forced-colors outline survives`);
              assert.equal(actual.outlineStyle, 'solid');
              if (forcedColors === 'active') {
                assert.equal(actual.shadow, 'none');
                assert.doesNotMatch(actual.outlineColor, /transparent|rgba\([^)]*,\s*0\)/, `${label}: the system paints the outline`);
              } else {
                assert.equal(actual.shadow, actual.expected, `${label}/${expected}: published pair ring is visible after settling`);
              }
              return { pseudo: expected, ...actual };
            };
            await before.focus();
            for (const expected of expectedStops) {
              await page.keyboard.press('Tab');
              forward.push(await assertFocus(expected));
            }
            await page.keyboard.press('Tab');
            await expect(after).toBeFocused();
            const departed = await read();
            assert.equal(departed.within, false);
            assert.equal(departed.outline, '0px');
            assert.equal(departed.shadow, baseline.shadow, `${label}: leaving restores the original pair`);
            for (const expected of [...expectedStops].reverse()) {
              await page.keyboard.press('Shift+Tab');
              backward.push(await assertFocus(expected));
            }
            await page.keyboard.press('Shift+Tab');
            await expect(before).toBeFocused();
            assert.equal((await read()).shadow, baseline.shadow, `${label}: backwards departure removes focus paint`);
            if (state !== 'disabled') {
              await date.focus();
              await assertFocus(segments[0]);
              if (state === 'readonly') {
                await page.keyboard.press('ArrowUp');
                await page.keyboard.press('Space');
                await page.keyboard.press('Enter');
                assert.equal(await date.inputValue(), '2026-10-20', 'readonly native segments cannot edit or open the picker');
              }
              await date.blur();
              assert.equal((await read()).outline, '0px');
              assert.equal((await read()).shadow, baseline.shadow, 'blur removes the ring after focus restoration');
            }
            else {
              await date.evaluate(input => input.focus());
              await expect(before).toBeFocused();
              assert.equal(await date.inputValue(), '2026-10-20', 'disabled date is skipped without changing its value');
            }
            if (state === 'default' && forcedColors === 'none') {
              await date.focus();
                for (let index = 0; index < 3; index++) {
                  await page.keyboard.press('Tab');
                }
              assert.equal(await nativeFocus(), '-webkit-calendar-picker-indicator');
              await page.keyboard.press('Space');
              await page.keyboard.press('ArrowDown');
              await page.keyboard.press('Enter');
              assert.equal(await date.inputValue(), '2026-10-27', 'the actual keyboard picker still selects a native date');
              await date.fill('2026-10-20');
              const box = await date.boundingBox();
              await page.mouse.click(box.x + box.width - 15, box.y + box.height / 2);
              await page.keyboard.press('ArrowDown');
              await page.keyboard.press('Enter');
              assert.equal(await date.inputValue(), '2026-10-27', 'the transparent native indicator remains the pointer activation target');
              for (const [value, flag] of [['2025-12-31', 'rangeUnderflow'], ['2028-01-01', 'rangeOverflow']]) {
                await date.fill(value);
                assert.equal(await date.evaluate((input, flag) => input.validity[flag], flag), true);
              }
              await date.fill('2026-10-20');
            }
            const semantics = await date.evaluate(input => ({
              type: input.type, min: input.min, max: input.max, name: input.name,
              invalid: input.getAttribute('aria-invalid'), description: input.getAttribute('aria-describedby'),
              submitted: new FormData(input.form).get(input.name),
            }));
            assert.deepEqual(semantics, {
              type: 'date', min: '2026-01-01', max: '2027-12-31', name: 'reviewDate',
              invalid: invalid ? 'true' : null, description: invalid ? 'date-error' : null,
              submitted: state === 'disabled' ? null : '2026-10-20',
            }, `${label}: native form and ARIA semantics remain intact`);
            observations.push({ theme, width, forcedColors, state, forward, backward });
          }
          finally {
            await session.detach();
          }
        }
      }
      finally {
        await page.close();
      }
    }
    // This test intentionally reports its real engine/sequence rather than claiming
    // that Chromium's month/day/year/picker sequence represents every browser/OS.
    console.log(JSON.stringify({ kind: 'native-date-focus', browserVersion: browser.version(), scenarios: observations.length, observations }));
  });
});


test('each generated API page keeps machine identity and component destinations',()=>{
 const source=readApprovedSource();
 for(const locale of ['zh-CN','en','ja','ko','fr']){
  const directory=path.join(ROOT,'apps/storybook/storybook-static',locale);
  const html=fs.readFileSync(path.join(directory,'api.html'),'utf8'),nodes=sourceElements(html);
  assert.equal(nodes.filter(node=>Object.hasOwn(node.attrs,'data-approved-board')).length,0);
  assert.deepEqual(nodes.filter(node=>Object.hasOwn(node.attrs,'data-approved-api')).map(node=>node.attrs['data-approved-api']).sort(),
   apis.map(api=>api.name).sort());
  assert.equal(nodes.find(node=>node.attrs.name==='standard-source-commit').attrs.content,source.manifest.site.sourceCommit);
  assert.equal(fs.existsSync(path.join(directory,'source.html')),false);
  assert.doesNotMatch(html,/source\.html|#source"|\/ L\d+|Sites v1/);
  for(const api of apis){
   assert.ok(nodes.some(node=>node.attrs.href===`/${locale}/${api.board}.html`));
  }
 }
});
test('actual04 full and rail roles reject an extra byline or wrong words instead of testing class presence',()=>{
 const expected=formalLockupExpectations(readApprovedSource(),'en');
 assert.equal(expected.length,16);assert.ok(expected.filter(e=>e.scale==='rail').every(e=>e.byline===null));
 const readings=expected.map(e=>({...e,firstLine:null,accessibleName:`${e.name} ${e.tagline}`}));
 assert.deepEqual(lockupRoleIssues(readings,expected),[]);
 for(const productId of ['einzbern','mana-orchestrate']){
  const altered=readings.map(r=>r.productId===productId&&r.scale==='rail'?{...r,byline:'by TCRN'}:r);
  assert.ok(lockupRoleIssues(altered,expected).length);
 }
 assert.ok(lockupRoleIssues(readings.map(r=>({...r,name:'Wrong name'})),expected).length);
});
test('all five actual accessible copy contracts reject English fallback in fragment locale pages',()=>{
 for(const [locale,words]of Object.entries(SHELL_BRAND_NAMES))for(const version of ['v1','v2'])for(const expanded of [false,true]){
  const row={version,expanded,product:'TCRN TMS',label:`${words[expanded?1:0]} · TCRN TMS`};assert.deepEqual(shellBrandNameIssues([row],locale),[]);
  assert.ok(shellBrandNameIssues([{...row,label:'Open navigation · Wrong product'}],locale).length);
  if(locale!=='en')assert.ok(shellBrandNameIssues([{...row,label:`${SHELL_BRAND_NAMES.en[expanded?1:0]} · TCRN TMS`}],locale).length);
 }
});


import { buttonGroupIssues,rowCarrierIssues } from '../scripts/lib/published-api-browser.mjs';
test('actual direct action/cardinality readings reject invalid kinds/counts and ignore decorative separators',()=>{
 for(const size of ['sm','md','lg'])for(const count of [2,4,5]){
  const row={size,variant:'quiet',childCount:2*count-1,separators:count-1,otherChildren:0,actions:Array.from({length:count},()=>({tag:'BUTTON',family:true,size,variant:'quiet'}))};
  assert.deepEqual(buttonGroupIssues([row]),[]);
  for(const actions of [row.actions.slice(0,1),[...row.actions,...row.actions],row.actions.map((a,i)=>i? a:{...a,tag:'SPAN',family:false}),row.actions.map(a=>({...a,size:size==='sm'?'lg':'sm'}))])assert.ok(buttonGroupIssues([{...row,actions}]).length);
  assert.ok(buttonGroupIssues([{...row,otherChildren:1}]).length);
 }
});
test('row focus and end-inset checks reject the former link-only focus and zero-inset sibling slot',()=>{
 const row={state:'selected',ink:'ink',expectedInk:'ink',fill:'wash',expectedFill:'wash',childFill:'rgba(0, 0, 0, 0)',weight:'600',row:{right:300},link:{right:272},pin:{x:272,right:296,width:24},pinInset:4,columns:'260px 24px',focused:true,shadow:'formal ring',expectedFocus:'formal ring',childShadow:'none',pinShadow:'none'};
 assert.deepEqual(rowCarrierIssues([row]),[]);
 for(const change of [{pinInset:0},{shadow:'none',childShadow:'formal ring'},{pin:{...row.pin,width:20}},{childFill:'wash'},{ink:'ink-2'}])assert.ok(rowCarrierIssues([{...row,...change}]).length);
});

import { publishedSearchOccurrences,publishedSearchLocator,collectPublishedSearchAssemblies } from '../scripts/lib/published-browser-proof.mjs';
test('real adjacent shell searches reject wrong icon/track/origin/type/reserve against unchanged published carriers',async()=>{
 for(const entry of ['static','manager'])await withPublishedBrowser(async({browser,base,source})=>{
  const roles=publishedSearchOccurrences(source);
  assert.equal(roles.length,7);assert.equal(roles.filter(role=>role.context==='sheet').length,1);
  for(const locale of ['zh-CN','en','ja','ko','fr'])for(const board of ['07a-shell-upper','07b-shell-lower']){
   const page=await browser.newPage({viewport:{width:1440,height:1000}}),reference=await browser.newPage({viewport:{width:2640,height:1000}});
   try{
    await reference.goto(`${base}/__formal/${board}`);await reference.evaluate(()=>document.fonts.ready);
    const localRoles=roles.filter(role=>role.board===board);
    const liveSearch=role=>{
     const carrier=publishedSearchLocator(page,role);
     return {carrier,control:carrier.locator('input'),icon:carrier.locator('svg')};
    };
    const restoreBoard=async()=>{
     // A real navigation remounts ShellExample's independent menu/openPin/Sheet
     // owners. Restoring styles or disabled alone cannot reopen dismissed peers.
     await openPublishedBoard(page,{base,entry,locale,board,originalSpecimens:board.startsWith("07")});
     for(const role of localRoles){
      const scene=page.locator(`[data-doc-shell-theme] [data-formal-shell-scene="${role.scene}"][data-shell-theme="${role.theme}"]`);
      assert.equal(await scene.count(),1,`${role.key}: matching real source scene`);
      const {carrier,control}=liveSearch(role);
      await carrier.waitFor({state:'visible'});await control.waitFor({state:'visible'});
      assert.equal(await carrier.count(),1,`${role.key}: one mounted carrier`);
      assert.equal(await control.count(),1,`${role.key}: one native input`);
      const layer=carrier.locator('xpath=ancestor::*[@role="dialog"][1]');
      await layer.waitFor({state:'visible'});
      const layerId=await layer.getAttribute('id');assert.ok(layerId,`${role.key}: actual open layer identity`);
      assert.equal(await scene.locator('[aria-controls]').evaluateAll((nodes,id)=>nodes.filter(node=>node.getAttribute('aria-controls')===id&&node.getAttribute('aria-expanded')==='true').length,layerId),1,`${role.key}: real owner is open`);
      assert.equal(await control.isEnabled(),true);assert.equal(await control.inputValue(),'');
     }
    };
    const collect=()=>collectPublishedSearchAssemblies({source,board,reference,page,entry,locale});
    await restoreBoard();const baseline=await collect();
    assert.equal(baseline.observations.length,localRoles.length*3);assert.deepEqual(baseline.issues,[],`${entry}/${locale}/${board}`);
    for(const role of localRoles){
     await restoreBoard();
     const {carrier,control,icon}=liveSearch(role);
     const changes=[
      {node:carrier,style:{gridTemplateColumns:role.hasShortcut?'24px minmax(0,1fr) auto':'24px minmax(0,1fr)'},failure:'published search leadingTrack'},
      {node:control,style:{paddingLeft:'4px'},failure:'published search textOrigin'},
      {node:icon,style:{width:'12px',height:'12px'},failure:'published search iconWidth'},
      {node:control,style:{paddingRight:'7ch'},failure:'published search flexible text capacity/reserve'},
      {node:carrier,style:{height:'36px'},failure:'published search height'},
      ...(role.context==='drop'?[{node:control,style:{fontSize:'13px'},failure:'published search fontSize'}]:[])
     ];
     for(const change of changes){
      const original=await change.node.getAttribute('style');
      try{
       await change.node.evaluate((element,style)=>Object.assign(element.style,style),change.style);
       const changed=await collect(),rows=changed.observations.filter(row=>row.key===role.key);
       assert.equal(rows.length,3);
       for(const reading of rows){
        assert.ok(reading.failures.includes(change.failure),`${entry}/${locale}/${role.key}/${reading.state}: ${change.failure} reaches the real collector`);
        assert.deepEqual(reading.reference,baseline.observations.find(row=>row.key===role.key&&row.state===reading.state).reference,'candidate mutations cannot rewrite the independent published reference');
       }
      }finally{await change.node.evaluate((element,value)=>value===null?element.removeAttribute('style'):element.setAttribute('style',value),original);}
     }
     // All carrier regions still focus the same native input; editing/selection
     // stay on that input. The hint creates no extra tab stop or action.
     for(const regionName of ['carrier','icon',...(role.hasShortcut?['hint']:[])]){
      // Each pointer phase may correctly close every sibling transient layer.
      // Reconstruct first, then acquire nodes from that newly mounted scene.
      await restoreBoard();
      const live=liveSearch(role),region=regionName==='carrier'?live.carrier:regionName==='icon'?live.icon:live.carrier.locator('kbd');
      await live.control.blur();
      if(regionName==='carrier')await region.click({position:{x:2,y:2}});else await region.click({force:true});
      assert.equal(await live.control.evaluate(element=>element===document.activeElement),true,'whole search hit region retains focus');
      for(const sibling of localRoles.filter(candidate=>candidate.key!==role.key)){
       await publishedSearchLocator(page,sibling).waitFor({state:'detached'});
      }
     }
     await restoreBoard();const native=liveSearch(role);
     await native.control.fill('abcdef');await native.control.evaluate(element=>element.select());
     assert.equal(await native.control.inputValue(),'abcdef');
     await page.keyboard.press('Backspace');assert.equal(await native.control.inputValue(),'');
     // Disabled native semantics also apply when the pointer hits the carrier.
     await native.control.evaluate(element=>{element.blur();element.disabled=true;});
     try{await native.carrier.click({position:{x:2,y:2},force:true});assert.equal(await native.control.evaluate(element=>element===document.activeElement),false);}
     finally{await native.control.evaluate(element=>element.disabled=false);}
     await page.mouse.click(0,0);await native.carrier.waitFor({state:'detached'});
    }
    await restoreBoard();const restored=await collect();
    assert.equal(restored.observations.length,localRoles.length*3,'final pristine whole-board matrix is complete');
    assert.deepEqual(restored.observations.map(row=>[row.key,row.state]),baseline.observations.map(row=>[row.key,row.state]),'all original source-role/state identities remain reachable');
    assert.deepEqual(restored.issues,[],'actual nodes/styles, React open state and native values restored');
   }finally{await page.close();await reference.close();}
  }
 },{entry});
});

async function openContentPage(page, {base, entry, board, locale = 'zh-CN', width}) {
 const native = entry === 'native-manager';
 await page.setViewportSize({width: native ? width + 350 : width, height: 900});
 const isBoard = Object.hasOwn(APPROVED_BOARD_IDS, board);
 if (!native && isBoard) {
  await openPublishedBoard(page, {base, entry, locale, board});
  return page.locator('[data-approved-board]');
 }
 const id = isBoard ? managerStoryId(board) : `published-standards--${board}`;
 const route = native ? `/index.html?path=/story/${id}&globals=locale:${locale}`
  : entry === 'static' ? `/${locale}/${board}.html` : `/iframe.html?id=${id}&viewMode=story&globals=locale:${locale}`;
 const response = await page.goto(base + route);
 assert.equal(response.status(), 200);
 let surface = page;
 if (native) {
  const iframe = page.locator('#storybook-preview-iframe');
  await iframe.waitFor();
  // Measure the Manager's actual Canvas at the same widths as the direct routes.
  await iframe.evaluate((el, width) => { el.style.width = `${width}px`; el.style.maxWidth = 'none'; }, width);
  await expect.poll(() => iframe.evaluate(el => el.contentWindow.innerWidth)).toBe(width);
  surface = page.frameLocator('#storybook-preview-iframe');
 }
 const shell = surface.locator(`.docs-shell[data-docs-page="${board}"][lang="${locale}"][data-docs-ready="true"]`);
 const content = shell.locator(board === 'api' ? '[data-published-api-reference]' : isBoard ? '[data-approved-board]' : `[data-docs-specimen="${board}"]`);
 await content.evaluate(el => el.ownerDocument.fonts.ready);
 return content;
}

async function resizeContentPage(page, entry, width) {
 const native = entry === 'native-manager';
 await page.setViewportSize({width: native ? width + 350 : width, height: 900});
 if (native) {
  const iframe = page.locator('#storybook-preview-iframe');
  await iframe.evaluate((el, width) => { el.style.width = `${width}px`; }, width);
  await expect.poll(() => iframe.evaluate(el => el.contentWindow.innerWidth)).toBe(width);
 }
}

async function assertTokenSpacing(article){
 const result=await article.evaluate(root=>{
  const themed=root.querySelector('[data-doc-token-section="themed"]'),fixed=root.querySelector('[data-doc-token-section="fixed"]');
  const table=themed.querySelector('table'),heading=fixed.querySelector('h2');
  return {
   gaps:[fixed.getBoundingClientRect().top-table.getBoundingClientRect().bottom,
    fixed.querySelector('.tcrn-doc-grid').getBoundingClientRect().top-heading.getBoundingClientRect().bottom],
   headings:[themed.querySelector('h2').textContent,heading.textContent],
   rows:table.tBodies[0].rows.length,
   wraps:[...table.querySelectorAll('th,td')].every(cell=>getComputedStyle(cell).whiteSpace==='normal'&&cell.scrollWidth<=cell.clientWidth+1),
   spacing:[...root.querySelectorAll('[data-doc-spacing-role]')].map(el=>el.querySelector('dd').textContent.trim()),
  };
 });
 assert.deepEqual(result.gaps,[28,14],'theme table and fixed values retain section and heading gaps');
 assert.ok(result.headings.every(Boolean)&&result.headings[0]!==result.headings[1]);
 assert.equal(result.rows,39);
 assert.ok(result.wraps);
 assert.deepEqual(result.spacing,['--tcrn-space-2h · 10 px','--tcrn-space-3h · 14 px','2 × --tcrn-space-3h · 28 px']);
}

async function assertDocumentLayoutGuide(article) {
 const reading = await article.locator('[data-doc-layout-guide]').evaluate(guide => {
  const style = getComputedStyle(guide.closest('.docs-frame'));
  return {
   heading: guide.querySelector('h2').textContent,
   intro: guide.querySelector('p').textContent,
   roles: [...guide.querySelectorAll('[data-doc-layout-role] dd')].map(el => el.textContent.trim()),
   css: ['--docs-column-cap', '--tcrn-space-3h', '--tcrn-space-4']
    .map(name => parseFloat(style.getPropertyValue(name))),
  };
 });
 const [cap, space3h, space4] = reading.css;
 assert.match(reading.heading, /Storybook/);
 assert.match(reading.intro, /390 px/);
 assert.equal(cap, 1240);
 assert.deepEqual(reading.roles, [
  `--docs-column-cap · ${cap} px`,
  `2 × --tcrn-space-3h · ${2 * space3h} px`,
  `--tcrn-space-4 · ${space4} px`,
 ]);
}

async function assertIconCatalog(article,source){
 // The pinned roster and the package's adopted icons (TCRN-DS-STORY-188), each pane in its own theme.
 const expected=[...extractIcons(source).map(icon=>icon.name),...await adoptedIconNames()].sort();
 const themes=await article.locator('[data-formal-theme]').evaluateAll(panes=>panes.map(pane=>({
  theme:pane.dataset.formalTheme,
  groups:[...pane.querySelectorAll('[data-doc-icon-group]')].map(group=>({
   id:group.dataset.docIconGroup, title:group.querySelector('h3')?.textContent.trim(),
   icons:[...group.querySelectorAll('[data-formal-icon]')].map(item=>({
    name:item.dataset.formalIcon, label:item.querySelector('code')?.textContent,
    icons:[...item.querySelectorAll('svg')].map(svg=>({
     name:svg.dataset.iconName,title:svg.querySelector('title')?.textContent??svg.getAttribute('aria-label'),
     size:svg.getBoundingClientRect().width,
    })),
   })),
  })),
  sizes:[...pane.querySelectorAll('[data-doc-icon-size]')].map(item=>({
   key:item.dataset.docIconSize,text:item.querySelector('strong')?.textContent,use:item.querySelector('p')?.textContent,
   hit:item.querySelector('button').getBoundingClientRect().width,
   hitHeight:item.querySelector('button').getBoundingClientRect().height,
  })),
 })));
 assert.deepEqual(themes.map(pane=>pane.theme),['light','dark','halloween']);
 for(const {groups,sizes} of themes){
  assert.deepEqual(groups.map(group=>group.id),['navigation','find','actions','appearance','status','shell'],'each use group occurs once');
  assert.ok(groups.every(group=>group.title&&group.icons.length)&&new Set(groups.map(group=>group.title)).size===6,'visible use group headings');
  assert.deepEqual(groups.at(-1).icons.map(icon=>icon.name),['pin']);
  const icons=groups.flatMap(group=>group.icons);
  assert.deepEqual(icons.map(icon=>icon.name).sort(),expected,'complete names without duplicates');
  for(const item of icons){
   assert.equal(item.label,item.name,'visible catalog name');
   assert.deepEqual(item.icons.map(icon=>icon.size),[14,16,20],`all glyph sizes for ${item.name}`);
   assert.ok(item.icons.every(icon=>icon.name===item.name&&icon.title?.includes(item.name)),'named real icon instances');
  }
  assert.deepEqual(sizes.map(({key,hit,hitHeight})=>[key,hit,hitHeight]),[['sm',28,28],['md',32,32],['lg',40,40]]);
  assert.ok(sizes.every(({text,use},index)=>text?.includes(`${[14,16,20][index]} px`)&&use?.trim()),'visible glyph size and use');
 }
}

async function assertBrandCatalog(article,source){
 const proseGap=await article.locator('[data-doc-brand-guide] .tcrn-doc-prose').evaluate(el=>
  el.children[1].getBoundingClientRect().top-el.firstElementChild.getBoundingClientRect().bottom);
 assert.equal(proseGap,10,'paragraphs retain the existing 10 px spacing');
 const locale = await article.getAttribute('lang');
 // The use cases are the 07a size comparisons, expanded menu and sign-in scene.
 const uses = {
  'zh-CN': [/桌面顶带.*22 px 紧凑首行/, /完整菜单.*右下角.*带描述.*22 px.*装饰/, /登入页.*带描述.*44 px 完整锁定块/, /44 px 首行.*尺度对照/],
  en: [/desktop top band.*22 px compact first line/, /expanded menu.*decorative 22 px compact lockup with its description.*bottom-right/, /sign-in screen.*44 px full lockup with its description/, /44 px first line.*comparison/],
  ja: [/デスクトップ頂帯.*22 px.*コンパクト版の先頭行/, /全体メニューの右下.*説明文付きの 22 px.*装飾/, /サインイン画面.*説明文付きの 44 px フル版/, /44 px の先頭行.*比較/],
  ko: [/데스크톱 상단 바.*22 px 소형 첫 줄/, /전체 메뉴의 오른쪽 아래.*설명을 포함한 22 px.*장식/, /로그인 화면.*설명을 포함한 44 px 전체 조합/, /44 px 첫 줄.*비교/],
  fr: [/bandeau sur ordinateur.*première ligne compacte de 22 px/, /menu déployé.*en bas à droite.*bloc compact décoratif de 22 px avec son descriptif/, /écran de connexion.*bloc complet de 44 px avec son descriptif/, /première ligne de 44 px sert de repère/],
 };
 const guide = article.locator('[data-doc-brand-shell-use]');
 const usage = await guide.textContent();
 for (const use of uses[locale]) assert.match(usage, use, locale);
 assert.match(await guide.evaluate(el => el.nextElementSibling.textContent), /128.*22 px/, locale);
 const expected=[...extractMarks(source).map(({productId,name})=>[productId,name]),['voxward','VoxWard'],['platform','TCRN Platform']];
 const cards=await article.locator('[data-doc-brand-directory] [data-doc-brand-card]').evaluateAll(nodes=>nodes.map(card=>{
  const read=figure=>{
   const caption=figure.querySelector('figcaption'),svg=figure.querySelector('svg');
   const range=document.createRange();
   if(caption)range.selectNodeContents(caption);
   const rect=svg.getBoundingClientRect();
   return {caption:caption?.textContent.trim(),lines:caption?new Set([...range.getClientRects()].map(box=>box.top)).size:0,
    square:Math.abs(rect.width-rect.height)<=0.5,size:Math.round(rect.width),mark:svg.dataset.productMark,variant:svg.dataset.productMarkVariant};
  };
  return {
   id:card.dataset.docBrandCard,
   name:card.querySelector('h3')?.textContent.trim(),
   href:card.querySelector('a')?.getAttribute('href'),
   renditions:[...card.querySelectorAll('[data-doc-brand-renditions] figure')].map(read),
   lockups:[...card.querySelectorAll('[data-doc-brand-lockups] figure')].map(read),
  };
 }));
 assert.deepEqual(cards.map(({id,name})=>[id,name]),expected);
 for(const {id,href,renditions,lockups} of cards){
  assert.ok(href?.includes(`brand-${id}`),`brand overview links to brand-${id}`);
  assert.deepEqual(renditions.map(({variant,size})=>[variant,size]),[['color',44],['mono',44],['tile-tint',44],['tile-deep',44]]);
  assert.deepEqual(lockups.map(sample=>sample.size),[44,22,44,22]);
  assert.ok(renditions.every(sample=>sample.square&&sample.mark===id&&sample.caption&&sample.lines===1),'unclipped labeled rendition and size');
  assert.ok(lockups.every(sample=>sample.square&&sample.mark===id&&sample.caption?.endsWith(`${sample.size} px`)&&sample.lines===1),'unclipped labeled rendition and size');
  assert.equal(new Set(lockups.map(sample=>sample.caption)).size,4);
 }
}

async function assertBrandProductPage(article,productId){
 const data=await article.evaluate(root=>{
  const read=figure=>{
   const caption=figure.querySelector('figcaption'),svg=figure.querySelector('svg');
   const range=document.createRange();
   if(caption)range.selectNodeContents(caption);
   const rect=svg.getBoundingClientRect();
   return {caption:caption?.textContent.trim(),lines:caption?new Set([...range.getClientRects()].map(box=>box.top)).size:0,
    square:Math.abs(rect.width-rect.height)<=0.5,size:Math.round(rect.width),mark:svg.dataset.productMark,variant:svg.dataset.productMarkVariant};
  };
  const themes=[...root.querySelectorAll('[data-doc-brand-themes] > [data-formal-theme]')].map(pane=>({
   theme:pane.dataset.formalTheme,
   renditions:[...pane.querySelectorAll('[data-doc-brand-renditions] figure')].map(read),
   lockups:[...pane.querySelectorAll('[data-doc-brand-lockups] figure')].map(read),
  }));
  const ladder=[...root.querySelectorAll('[data-doc-brand-ladder] figure')].map(read);
  const tileScales=[...root.querySelectorAll('[data-doc-brand-tile-scales] figure')].map(read);
  return {themes,ladder,tileScales};
 });
 assert.deepEqual(data.themes.map(pane=>pane.theme),['light','dark','halloween']);
 for(const {renditions,lockups} of data.themes){
  assert.deepEqual(renditions.map(({variant,size})=>[variant,size]),[['color',44],['mono',44],['tile-tint',44],['tile-deep',44]]);
  assert.deepEqual(lockups.map(sample=>sample.size),[44,22,44,22]);
  assert.ok(renditions.every(sample=>sample.square&&sample.mark===productId&&sample.caption&&sample.lines===1),'unclipped labeled rendition and size');
  assert.ok(lockups.every(sample=>sample.square&&sample.mark===productId&&sample.caption?.endsWith(`${sample.size} px`)&&sample.lines===1),'unclipped labeled rendition and size');
  assert.equal(new Set(lockups.map(sample=>sample.caption)).size,4);
 }
 assert.deepEqual(data.ladder.map(sample=>sample.size),[128,64,48,32,24,16]);
 assert.deepEqual(data.tileScales.map(({variant,size})=>[variant,size]),[['color',44],['mono',56],['tile-tint',64],['tile-tint',32],['tile-deep',64],['tile-deep',32]]);
 assert.ok([...data.ladder,...data.tileScales].every(sample=>sample.square&&sample.mark===productId&&sample.caption?.endsWith(`${sample.size} px`)&&sample.lines===1),'unclipped labeled rendition and size');
}

const contentEntries=['static','manager','native-manager'];
const formalBoards=Object.keys(APPROVED_BOARD_IDS);
const splitBrandPages=[
 ['brand-tms','tms'],
 ['brand-einzbern','einzbern'],
 ['brand-mana-orchestrate','mana-orchestrate'],
 ['brand-design-system','design-system'],
 ['brand-voxward','voxward'],
 ['brand-platform','platform'],
];
const extraPortalPages=['seasonal-halloween','feedback-data','layout-overlays','public-site','collectibles','shell-extended'];

test('content layout, icon groups and mark renditions render in all three entries',async()=>{
 for(const entry of contentEntries)await withPublishedBrowser(async({browser,base,source})=>{
  const page=await browser.newPage();
  try{
   for(const board of formalBoards){
    const article=await openContentPage(page,{base,entry,board,width:390});
    const layout=await article.evaluate(root=>{
     const main=root.closest('.docs-paper > main'),doc=root.ownerDocument;
     return [getComputedStyle(root).rowGap,doc.documentElement.scrollWidth,doc.documentElement.clientWidth,main.scrollWidth,main.clientWidth];
    });
    assert.equal(layout[0],'28px',`${entry}/${board} document hierarchy`);
    assert.ok(layout[1]<=layout[2]+1&&layout[3]<=layout[4]+1,`${entry}/${board} outer overflow ${layout}`);
    if(board==='01-tokens'){
     await assertTokenSpacing(article);
     await assertDocumentLayoutGuide(article);
    }
    if(board==='03-icons')await assertIconCatalog(article,source);
    if(board==='04-brand')await assertBrandCatalog(article,source);
   }
   for(const [board,productId] of splitBrandPages){
    const article=await openContentPage(page,{base,entry,board,width:390});
    const layout=await article.evaluate(root=>{
     const main=root.closest('.docs-paper > main'),doc=root.ownerDocument;
     return [getComputedStyle(root).rowGap,doc.documentElement.scrollWidth,doc.documentElement.clientWidth,main.scrollWidth,main.clientWidth];
    });
    assert.equal(layout[0],'28px',`${entry}/${board} document hierarchy`);
    assert.ok(layout[1]<=layout[2]+1&&layout[3]<=layout[4]+1,`${entry}/${board} outer overflow ${layout}`);
    await assertBrandProductPage(article,productId);
   }
   for(const board of extraPortalPages){
    const article=await openContentPage(page,{base,entry,board,width:390});
    const layout=await article.evaluate(root=>{
     const main=root.closest('.docs-paper > main'),doc=root.ownerDocument;
     return [getComputedStyle(root).rowGap,doc.documentElement.scrollWidth,doc.documentElement.clientWidth,main.scrollWidth,main.clientWidth];
    });
    assert.equal(layout[0],'28px',`${entry}/${board} document hierarchy`);
    assert.ok(layout[1]<=layout[2]+1&&layout[3]<=layout[4]+1,`${entry}/${board} outer overflow ${layout}`);
   }
   for(const locale of ['en','ja','ko','fr']){
    await assertDocumentLayoutGuide(await openContentPage(page,{base,entry,board:'01-tokens',locale,width:390}));
    const article=await openContentPage(page,{base,entry,board:'04-brand',locale,width:390});
    await assertBrandCatalog(article,source);
    const voxward=await openContentPage(page,{base,entry,board:'brand-voxward',locale,width:390});
    await assertBrandProductPage(voxward,'voxward');
    const platform=await openContentPage(page,{base,entry,board:'brand-platform',locale,width:390});
    await assertBrandProductPage(platform,'platform');
   }
  }finally{await page.close();}
 },{entry:entry==='static'?'static':'manager'});
});

test('content regressions reject collapsed spacing and missing or repeated catalog information',async()=>{
 await withPublishedBrowser(async({browser,base,source})=>{
  const page=await browser.newPage({viewport:{width:390,height:900}});
  const open=async board=>openContentPage(page,{base,entry:'static',board,width:390});
  try{
   const tokens=await open('01-tokens');
   await assertTokenSpacing(tokens);
   await tokens.evaluate(el=>el.style.setProperty('row-gap','0','important'));
   await assert.rejects(assertTokenSpacing(tokens),/section and heading gaps/);
   for(const [selector,mutation] of [
    ['[data-doc-icon-group] h3','remove'],
    ['[data-doc-icon-group="status"]','duplicate'],
    ['[data-formal-icon="search"] code','remove'],
    ['[data-formal-icon="search"] svg','remove'],
    ['[data-formal-icon="search"] svg','duplicate'],
    ['[data-doc-icon-size="sm"] strong','remove'],
   ]){
    const article=await open('03-icons');
    await article.locator(selector).first().evaluate((el,mutation)=>{
     if(mutation==='duplicate')el.after(el.cloneNode(true));
     else el.remove();
    },mutation);
    await assert.rejects(assertIconCatalog(article,source));
   }
   const brand=await open('04-brand');
   await assertBrandCatalog(brand,source);
   await brand.locator('[data-doc-brand-renditions] figcaption').first().evaluate(el=>el.remove());
   await assert.rejects(assertBrandCatalog(brand,source),/unclipped labeled rendition and size/);
   const brandTms=await open('brand-tms');
   await assertBrandProductPage(brandTms,'tms');
   await brandTms.locator('[data-doc-brand-ladder] figcaption').first().evaluate(el=>el.remove());
   await assert.rejects(assertBrandProductPage(brandTms,'tms'),/unclipped labeled rendition and size/);
  }finally{await page.close();}
 });
});

async function readDocumentColumn(content) {
 return content.evaluate(async root => {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const doc = root.ownerDocument;
  const frame = root.closest('.docs-frame');
  const main = frame.closest('.docs-paper > main');
  const header = frame.querySelector('.tcrn-page-header');
  const body = frame.querySelector('.tcrn-doc-content');
  const styles = getComputedStyle(main);
  const edges = element => {
   if (!element) return null;
   const {left, right} = element.getBoundingClientRect();
   return [left, right];
  };
  const heading = header.querySelector('h1');
  const titleRange = doc.createRange();
  titleRange.selectNodeContents(heading);
  const titleLines = Array.from(titleRange.getClientRects(), rect => [rect.left, rect.right, rect.top]);
  const groups = {
   header: [header],
   divider: [header.querySelector('.tcrn-page-header__body')],
   breadcrumbs: [header.querySelector('.tcrn-breadcrumb')],
   content: [body, ...body.children, ...root.children],
   geometry: [...root.querySelectorAll('[data-doc-shell-geometry] :is(h2, .tcrn-doc-prose, p)')],
   headings: [...root.querySelectorAll('[data-doc-shell-theme] > h2, [data-doc-shell-theme] > [data-formal-section] > h3')],
   prose: [...root.querySelectorAll('[data-formal-intro] > :is(h2, p), :scope > p')],
   controls: root.matches('[data-approved-board]') ? [...root.querySelectorAll('.tcrn-doc-shell-example:not([data-phone]) > .tcrn-doc-shell-tools')] : [],
   desktop: root.matches('[data-approved-board]') ? [...root.querySelectorAll('.tcrn-doc-shell-frame:not([data-phone])')] : [],
  };
  // Tables that are shown. A DataGrid's table may be wider than the page and scrolls inside its own frame,
  // so its frame is what has to stay in the column (TCRN-DS-STORY-189).
  const tables = [...root.querySelectorAll('table:not(.tcrn-doc-roster-table)')]
   .filter(table => table.checkVisibility()).map(table => table.closest('.tcrn-data-grid') ?? table);
  const examples = [...body.querySelectorAll('[data-api-example]')];
  const details = [...body.querySelectorAll('details[open] [data-api-formal]')];
  return {
   viewport: doc.defaultView.innerWidth,
   mainWidth: main.clientWidth,
   insets: [parseFloat(styles.paddingInlineStart), parseFloat(styles.paddingInlineEnd)],
   column: edges(frame),
   groups: Object.fromEntries(Object.entries(groups).map(([key, elements]) => [key, elements.map(edges)])),
   lead: edges(header.querySelector('.tcrn-page-header__lead')),
   title: edges(heading),
   description: edges(header.querySelector('.tcrn-page-header__description')),
   titleLines,
   phones: [...root.querySelectorAll('.tcrn-doc-shell-frame[data-phone]')].map(edges),
   tables: tables.map(edges),
   examples: examples.map(edges),
   formalExamples: examples.filter(el => el.closest('[data-approved-api]')).length,
   details: details.map(edges),
   embeddedShells: [...root.querySelectorAll('[data-shared-component-example] .tcrn-doc-shell-tools, [data-shared-component-example] .tcrn-doc-shell-frame')]
    .filter(el => el.checkVisibility()).map(el => ({box: edges(el), owner: edges(el.closest('.tcrn-doc-api'))})),
   overflow: Math.max(main.scrollWidth - main.clientWidth, doc.documentElement.scrollWidth - doc.documentElement.clientWidth),
  };
 });
}

function assertDocumentColumn(reading, width) {
 const close = (a, b) => Math.abs(a - b) <= 0.6;
 assert.equal(reading.viewport, width);
 const inset = width > 750 ? 28 : 16;
 assert.deepEqual(reading.insets, [inset, inset]);
 const columnWidth = Math.min(1240, reading.mainWidth - 2 * inset);
 const [left, right] = reading.column;
 assert.ok(close(right - left, columnWidth), `available column width at ${width}: ${reading.column}`);
 for (const [name, boxes] of Object.entries(reading.groups)) {
  for (const [start, end] of boxes) {
   assert.ok(close(start, left) && close(end, right), `common column edges for ${name}: ${start},${end} vs ${left},${right}`);
  }
 }
 for (const box of [reading.lead, reading.title, reading.description].filter(Boolean)) {
  assert.ok(close(box[0], left) && box[1] <= right + 0.6, 'the header text starts at the column edge');
 }
 for (const [start, end] of reading.phones) {
  assert.ok(start >= left - 0.6 && end <= right + 0.6 && close(end - start, Math.min(columnWidth, 390)), 'phone preview retains its own width within the column');
 }
 for (const [start, end] of [...reading.tables, ...reading.examples, ...reading.details]) {
  assert.ok(start >= left - 0.6 && end <= right + 0.6, 'tables and API content stay inside the column');
 }
 for (const {box: [start, end], owner: [ownerStart, ownerEnd]} of reading.embeddedShells) {
  assert.ok(start >= ownerStart - 0.6 && end <= ownerEnd + 0.6, 'embedded Shell examples stay inside their API section');
 }
 assert.ok(reading.titleLines.every(([start, end]) => start >= left - 1 && end <= reading.title[1] + 1), 'title lines fit without clipping');
 assert.ok(reading.overflow <= 1, 'no document-wide horizontal overflow');
}

test('responsive document columns align every board and API page through resize', async t => {
 const boards = [...Object.keys(APPROVED_BOARD_IDS), 'api'];
 for (const entry of contentEntries) await withPublishedBrowser(async ({browser, base}) => {
  const page = await browser.newPage();
  try {
   for (const board of boards) {
    const content = await openContentPage(page, {base, entry, board, width: 1462});
    const widths = board.startsWith('07') ? [1462, 1280, 1200, 1120, 1024, 751, 750, 390] : [1462, 1024, 390];
    for (const width of widths) {
     await resizeContentPage(page, entry, width);
     if (board === 'api' && width === 390) await content.locator('#api-ProductShell > details:has(> [data-api-formal]) > summary').click();
     const reading = await readDocumentColumn(content);
     assertDocumentColumn(reading, width);
     if (board === '01-tokens') assert.equal(reading.tables.length, 1);
     if (board === 'api') {
      // Every formal contract has its usage example; adopted members documented in their family data file add theirs.
      assert.equal(reading.formalExamples, apis.length);
      assert.equal(reading.details.length, width === 390 ? 1 : 0);
     }
     t.diagnostic(JSON.stringify({entry, board, width, viewport: reading.viewport, column: reading.column, insets: reading.insets,
      tables: reading.tables, apiExamples: reading.examples, openDetails: reading.details,
      measured: Object.fromEntries(Object.entries(reading.groups).map(([name, boxes]) => [name, boxes[0]]))}));
    }
    if (['01-tokens', '07a-shell-upper', 'api'].includes(board)) {
     await resizeContentPage(page, entry, 1462);
     if (board === 'api') {
      await content.locator('#api-ShellMenu > details[data-shared-component-example] > summary').click();
      const embedded = await readDocumentColumn(content);
      assertDocumentColumn(embedded, 1462);
      assert.ok(embedded.embeddedShells.length > 0, 'measure the visible embedded Shell examples against their API owner');
      await content.locator('#api-ShellMenu > details[data-shared-component-example] > summary').click();
     }
     await content.evaluate(el => el.closest('.docs-frame').style.setProperty('--docs-column-cap', '1040px'));
     const capped = await readDocumentColumn(content);
     assert.throws(() => assertDocumentColumn(capped, 1462), /available column width/);
     t.diagnostic(JSON.stringify({entry, board, oldInnerCap: capped.column, header: capped.groups.header[0]}));
     await content.evaluate(el => el.closest('.docs-frame').style.removeProperty('--docs-column-cap'));
     assertDocumentColumn(await readDocumentColumn(content), 1462);
     if (board === '07a-shell-upper') {
      const tools = content.locator('.tcrn-doc-shell-example:not([data-phone]) > .tcrn-doc-shell-tools').first();
      await tools.evaluate(el => el.style.marginInline = '13px');
      try {
       const insetTools = await readDocumentColumn(content);
       assert.throws(() => assertDocumentColumn(insetTools, 1462), /common column edges for controls/);
       t.diagnostic(JSON.stringify({entry, board, kind: 'misaligned-board-controls-negative', column: insetTools.column, controls: insetTools.groups.controls[0]}));
      } finally {
       await tools.evaluate(el => el.style.removeProperty('margin-inline'));
      }
     }
    }
   }
   for (const board of ['07a-shell-upper', '07b-shell-lower']) {
    for (const locale of ['zh-CN', 'en', 'ja', 'ko', 'fr']) {
     const content = await openContentPage(page, {base, entry, board, locale, width: 390});
     const reading = await readDocumentColumn(content);
     assertDocumentColumn(reading, 390);
     const lineCount = reading => new Set(reading.titleLines.map(([, , top]) => top)).size;
     if (locale === 'zh-CN') assert.equal(lineCount(reading), 1, 'short title stays on one line');
     if (locale === 'fr') {
      assert.ok(lineCount(reading) > 1, 'long title wraps at the narrow width');
      await resizeContentPage(page, entry, 1462);
      const wider = await readDocumentColumn(content);
      assertDocumentColumn(wider, 1462);
      assert.equal(lineCount(wider), 1, 'wrapped title reflows after resizing');
     }
     t.diagnostic(JSON.stringify({entry, board, locale, width: 390, titleLines: reading.titleLines}));
    }
   }
  } finally { await page.close(); }
 }, {entry: entry === 'static' ? 'static' : 'manager'});
});

async function readActionPacking(content) {
 return content.evaluate(async root => {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const doc = root.ownerDocument, main = root.closest('main');
  const rect = el => {
   const {left, right, top, bottom, width, height} = el.getBoundingClientRect();
   return {left, right, top, bottom, width, height};
  };
  const clips = [], clipElements = [];
  const controls = [...root.querySelectorAll('button, a.tcrn-button')].map((el, index) => {
   const style = getComputedStyle(el), clipIds = [];
   for (let ancestor = el.parentElement; ancestor; ancestor = ancestor.parentElement) {
    const css = getComputedStyle(ancestor);
    if (!/hidden|clip|auto|scroll/.test(css.overflowX) && !/paint|strict|content/.test(css.contain)) continue;
    let id = clipElements.indexOf(ancestor);
    if (id < 0) {
     id = clips.length;
     const box = rect(ancestor);
     clips.push({className: ancestor.className, overflowX: css.overflowX, contain: css.contain,
      left: box.left + ancestor.clientLeft, right: box.left + ancestor.clientLeft + ancestor.clientWidth});
     clipElements.push(ancestor);
    }
    clipIds.push(id);
   }
   return {index, name: el.getAttribute('aria-label') || el.textContent.trim(), tag: el.tagName,
    theme: el.closest('[data-tcrn-theme]').dataset.tcrnTheme, box: rect(el), clipIds,
    size: el.matches('.tcrn-button--sm') ? 'sm' : el.matches('.tcrn-button--lg') ? 'lg' : 'md',
    variant: el.matches('.tcrn-button--quiet') ? 'quiet' : el.matches('.tcrn-button--secondary') ? 'secondary'
     : el.matches('.tcrn-button--danger') ? 'danger' : 'primary',
    fontSize: style.fontSize, padding: [style.paddingInlineStart, style.paddingInlineEnd], transform: style.transform};
  });
  const allControls = [...root.querySelectorAll('button, a.tcrn-button')];
  const groups = [...root.querySelectorAll('.tcrn-button-group')].map(el => ({
   name: el.getAttribute('aria-label'), theme: el.closest('[data-formal-theme]').dataset.formalTheme,
   size: el.dataset.buttonGroupSize, variant: el.matches('.tcrn-button-group--quiet') ? 'quiet' : 'secondary',
   count: Number(el.dataset.groupBoundary), box: rect(el),
   buttons: [...el.querySelectorAll(':scope > button')].map(button => allControls.indexOf(button)),
   separators: [...el.querySelectorAll(':scope > .tcrn-button-group__separator')].map(rect),
  }));
  const panes = [...root.querySelectorAll(':scope > .tcrn-doc-themes > .tcrn-doc-pane')];
  return {url: doc.URL, viewport: doc.defaultView.innerWidth, column: rect(root.closest('.docs-frame')),
   scrollLeft: [main.scrollLeft, doc.scrollingElement.scrollLeft],
   overflow: [main.scrollWidth - main.clientWidth, doc.documentElement.scrollWidth - doc.documentElement.clientWidth],
   clips, controls, groups, panes: panes.map(rect),
   surfaces: panes.flatMap(pane => [pane, pane.querySelector(':scope > .tcrn-doc-paper')].map(el => {
    const css = getComputedStyle(el);
    return {kind: el === pane ? 'pane' : 'paper', theme: pane.dataset.formalTheme, box: rect(el),
     background: css.backgroundColor, padding: [css.paddingInlineStart, css.paddingInlineEnd],
     token: parseFloat(css.getPropertyValue('--tcrn-space-4')),
     headings: [...el.querySelectorAll('h2, h3')].map(heading => ({text: heading.textContent, box: rect(heading)})),
     controls: allControls.flatMap((control, index) => el.contains(control) ? [index] : [])};
   })),
   spacing: panes.map(pane => {
    const paper = pane.querySelector(':scope > .tcrn-doc-paper'), section = paper.querySelector('[data-formal-section]');
    return {paneGap: getComputedStyle(pane).rowGap, paperGap: getComputedStyle(paper).rowGap,
     headingGap: section.children[1].getBoundingClientRect().top - section.firstElementChild.getBoundingClientRect().bottom};
   })};
 });
}

function assertActionPacking(reading, width, natural) {
 const close = (a, b) => Math.abs(a - b) <= 0.6;
 const naturalMembers = new Set(natural?.groups.flatMap(group => group.buttons) ?? []);
 assert.equal(reading.viewport, width, 'measure the actual content viewport, including the native Manager iframe');
 assert.deepEqual(reading.scrollLeft, [0, 0], 'inspection needs no horizontal document scroll');
 if (width === 390) assert.deepEqual([reading.column.left, reading.column.right], [29, 361]);
 assert.ok(reading.controls.length > 132, 'inspect the other 05 controls and matrix examples too');
 for (const control of reading.controls) {
  const {box, name, index} = control;
  assert.ok(box.width > 0 && box.height > 0, `actual action ${index}/${name} is rendered`);
  assert.equal(box.height, {sm: 28, md: 32, lg: 40}[control.size], `actual action ${index}/${name} retains its hit height`);
  if (naturalMembers.has(index)) assert.ok(close(box.width, natural.controls[index].box.width),
   `actual action ${index}/${name} lost its natural width: ${box.width} vs ${natural.controls[index].box.width}`);
  assert.ok(box.left >= reading.column.left - 0.6 && box.right <= reading.column.right + 0.6,
   `actual action ${index}/${name} escapes column: ${box.left}..${box.right} vs ${reading.column.left}..${reading.column.right}`);
  for (const id of control.clipIds) {
   const clip = reading.clips[id];
   assert.ok(box.left >= clip.left - 0.6 && box.right <= clip.right + 0.6,
    `actual action ${index}/${name} crosses clipping ancestor ${clip.className}: ${box.left}..${box.right} vs ${clip.left}..${clip.right}`);
  }
 }
 const expected = ['light', 'dark'].flatMap(theme => ['secondary', 'quiet'].flatMap(variant =>
  ['sm', 'md', 'lg'].flatMap(size => [2, 4, 5].map(count => `${theme}/${variant}/${size}/${count}`))));
 assert.deepEqual(reading.groups.map(g => `${g.theme}/${g.variant}/${g.size}/${g.count}`), expected,
  'every current group size, count, variant and theme remains inspectable');
 for (const group of reading.groups) {
  const buttons = group.buttons.map(index => reading.controls[index]);
  assert.ok(group.box.left >= reading.column.left - 0.6 && group.box.right <= reading.column.right + 0.6,
   `actual action bar ${group.name} escapes column`);
  assert.equal(buttons.length, group.count);
  assert.equal(group.separators.length, group.count - 1);
  assert.ok(close(group.box.left, buttons[0].box.left) && close(group.box.right, buttons.at(-1).box.right),
   `actual action bar ${group.name} contains all its children`);
  for (const [index, button] of buttons.entries()) {
   assert.equal(button.variant, group.variant, 'the group preserves every member variant');
   assert.equal(button.box.height, {sm: 28, md: 32, lg: 40}[group.size], 'formal hit height');
   assert.ok(close(button.box.top, group.box.top), 'the formal group stays a single bar');
   assert.equal(button.transform, 'none', 'natural control size');
   if (index) {
    assert.ok(close(button.box.left - buttons[index - 1].box.right, 2), 'formal separator and member margin');
    assert.equal(group.separators[index - 1].width, 1);
    assert.equal(group.separators[index - 1].height, button.box.height);
   }
  }
 }
 assert.equal(reading.groups.reduce((count, group) => count + group.buttons.length, 0), 132);
 assert.ok(reading.spacing.every(s => s.paneGap === '14px' && s.paperGap === '14px' && s.headingGap === 14),
  'text and controls retain their token spacing');
 assert.ok(reading.overflow.every(excess => excess <= 1), 'no document horizontal overflow');
}

function assertActionInsets(reading, width) {
 assert.deepEqual(reading.surfaces.map(surface => `${surface.theme}/${surface.kind}`),
  ['light/pane', 'light/paper', 'dark/pane', 'dark/paper'], 'inspect both painted surfaces in each theme');
 for (const surface of reading.surfaces) {
  const label = `${surface.theme}/${surface.kind} surface`;
  assert.equal(surface.token, 16, 'existing space-4 token');
  assert.notEqual(surface.background, 'rgba(0, 0, 0, 0)', `${label} is visibly painted`);
  assert.ok(surface.headings.length && surface.controls.length, `${label} carries headings and controls`);
  assert.ok(surface.padding.every(value => parseFloat(value) >= surface.token), `${label} has token inline insets`);
  if (width <= 750) {
   assert.deepEqual(surface.padding, ['16px', '16px'], `${label} uses space-4 without nesting another content reduction`);
   assert.ok(Math.abs(surface.box.left - (reading.column.left - surface.token)) <= 0.6 &&
    Math.abs(surface.box.right - (reading.column.right + surface.token)) <= 0.6, `${label} uses the existing main gutter`);
  }
  for (const {box} of [...surface.headings, ...surface.controls.map(index => reading.controls[index])]) {
   assert.ok(box.left - surface.box.left >= surface.token - 0.6 &&
    surface.box.right - box.right >= surface.token - 0.6, `${label} preserves visible token insets around headings and controls`);
  }
 }
}

function actionGroupGeometry(reading) {
 return reading.groups.map(group => ({name: group.name, theme: group.theme, size: group.size, variant: group.variant,
  buttons: group.buttons.map(index => {
   const {name, tag, box, size, fontSize, padding, transform} = reading.controls[index];
   return {name, tag, width: box.width, height: box.height, size, fontSize, padding, transform};
  })}));
}

async function exerciseNarrowActionGroups(content) {
 const groups = content.locator('.tcrn-button-group[data-button-group-size="lg"][data-group-boundary="5"]');
 const observations = [];
 for (const group of await groups.all()) {
  const buttons = group.locator(':scope > button'), last = buttons.last();
  await last.click();
  const read = () => group.evaluate(el => ({name: el.ariaLabel,
   pressed: [...el.querySelectorAll(':scope > button')].map(b => b.getAttribute('aria-pressed')),
   focused: [...el.querySelectorAll(':scope > button')].indexOf(el.ownerDocument.activeElement)}));
  assert.deepEqual((await read()).pressed, ['false', 'false', 'false', 'false', 'true']);
  const hits = await last.evaluate(el => {
   const r = el.getBoundingClientRect(), doc = el.ownerDocument;
   return [r.left + 0.5, r.right - 0.5].map(x => el.contains(doc.elementFromPoint(x, r.top + r.height / 2)));
  });
  assert.deepEqual(hits, [true, true], 'both edges of the formerly clipped button accept pointer input');
  await last.press('Shift+Tab');
  assert.equal((await read()).focused, 3, 'native backwards tab order');
  await buttons.nth(3).press('Space');
  assert.deepEqual((await read()).pressed, ['false', 'false', 'false', 'true', 'false']);
  for (let index = 3; index > 0; index--) {
   await buttons.nth(index).press('Shift+Tab');
   assert.equal((await read()).focused, index - 1, 'every member remains in native tab order');
  }
  await buttons.first().press('Enter');
  assert.deepEqual((await read()).pressed, ['true', 'false', 'false', 'false', 'false']);
  assert.notEqual(await buttons.first().evaluate(el => getComputedStyle(el).boxShadow), 'none', 'keyboard focus ring');
  const independent = await content.locator('.tcrn-button-group').evaluateAll(elements => elements.every(el =>
   !el.hasAttribute('aria-pressed') && el.querySelectorAll(':scope > button[aria-pressed="true"]').length === 1 &&
   el.querySelector(':scope > button').getAttribute('aria-pressed') === 'true'));
  assert.equal(independent, true, 'activation is local to each example and does not change sibling selection');
  observations.push({...await read(), hits});
 }
 assert.equal(observations.length, 4);
 return observations;
}

test('05 natural-size action descendants fit all five locales in static, Canvas and native Manager', async t => {
 for (const entry of contentEntries) await withPublishedBrowser(async ({browser, base}) => {
  const page = await browser.newPage();
  try {
   for (const locale of ['zh-CN', 'en', 'ja', 'ko', 'fr']) {
    const content = await openContentPage(page, {base, entry, board: '05-actions', locale, width: 1462});
    const desktop = await readActionPacking(content);
    assertActionPacking(desktop, 1462);
    assertActionInsets(desktop, 1462);
    assert.equal(desktop.panes[0].top, desktop.panes[1].top, 'normal desktop retains paired themes');
    t.diagnostic(JSON.stringify({entry, locale, kind: 'desktop', reading: desktop,
     activation: await exerciseNarrowActionGroups(content)}));
    // Intermediate widths exercise the intrinsic theme wrap and existing narrow breakpoint.
    for (const width of locale === 'ja' ? [1024, 942, 808, 751, 750, 390] : [390]) {
     await resizeContentPage(page, entry, width);
     const reading = await readActionPacking(content);
     assertActionPacking(reading, width, desktop);
     assertActionInsets(reading, width);
     assert.deepEqual(actionGroupGeometry(reading), actionGroupGeometry(desktop), 'labels and every natural button dimension survive reflow');
     t.diagnostic(JSON.stringify({entry, locale, kind: 'corrected', reading,
      activation: width === 390 ? await exerciseNarrowActionGroups(content) : []}));
    }
    // Source-4's zero insets still fit every control, but leave text on painted edges.
    const zeroInsetStyles = await content.evaluate(root => {
     const themes = root.querySelector(':scope > .tcrn-doc-themes');
     const surfaces = [...themes.querySelectorAll(':scope > .tcrn-doc-pane, :scope > .tcrn-doc-pane > .tcrn-doc-paper')];
     const styles = [themes, ...surfaces].map(el => el.getAttribute('style'));
     themes.style.marginInline = '0';
     for (const surface of surfaces) {
      surface.style.paddingInline = '0';
      surface.style.marginInline = '0';
     }
     return styles;
    });
    try {
     const zero = await readActionPacking(content);
     assertActionPacking(zero, 390, desktop);
     assert.throws(() => assertActionInsets(zero, 390), /surface.*insets/);
     assert.ok(zero.surfaces.every(surface => surface.padding.every(value => value === '0px') &&
      surface.headings[0].box.left === surface.box.left), 'negative reproduces headings on both visible surface edges');
     t.diagnostic(JSON.stringify({entry, locale, kind: 'source-4-zero-insets-negative', reading: zero}));
    } finally {
     await content.evaluate((root, styles) => {
      const elements = [...root.querySelectorAll(':scope > .tcrn-doc-themes, :scope > .tcrn-doc-themes > .tcrn-doc-pane, :scope > .tcrn-doc-themes > .tcrn-doc-pane > .tcrn-doc-paper')];
      elements.forEach((el, index) => styles[index] === null ? el.removeAttribute('style') : el.setAttribute('style', styles[index]));
     }, zeroInsetStyles);
    }
    // Restore the frozen 24/28 pane + 16/18 paper packing, without changing any control.
    const originalStyles = await content.evaluate(root => {
     const elements = [...root.querySelectorAll(':scope > .tcrn-doc-themes, :scope > .tcrn-doc-themes > .tcrn-doc-pane, :scope > .tcrn-doc-themes > .tcrn-doc-pane > .tcrn-doc-paper')];
     const styles = elements.map(el => el.getAttribute('style'));
     for (const el of elements) {
      el.style.marginInline = '0';
      if (!el.matches('.tcrn-doc-themes')) el.style.padding = el.matches('.tcrn-doc-pane') ? '24px 28px 28px' : '16px 18px';
     }
     return styles;
    });
    try {
     const old = await readActionPacking(content);
     assert.throws(() => assertActionPacking(old, 390, desktop), /actual action.*natural width/);
     assert.ok(old.groups.some(group => group.buttons.some(index => old.controls[index].box.width < desktop.controls[index].box.width - 0.6)),
      'the old nested width actually compresses native controls');
     t.diagnostic(JSON.stringify({entry, locale, kind: 'old-nested-packing-negative', reading: old}));
     const groupStyles = await content.locator('.tcrn-button-group').evaluateAll(groups => groups.map(group => {
      const style = group.getAttribute('style');
      group.style.minInlineSize = 'max-content';
      return style;
     }));
     try {
      const clipped = await readActionPacking(content);
      assert.throws(() => assertActionPacking(clipped, 390), /actual action.*(column|clipping|bar)/);
      assert.ok(clipped.controls.some(control => control.box.right > clipped.column.right + 0.6),
       'natural-size controls actually escape the old nested column');
      if (locale === 'ja') assert.ok(clipped.controls.some(control => control.clipIds.some(id => control.box.right > clipped.clips[id].right + 0.6)),
       'Japanese natural-size controls reproduce the partial hit area beyond a clipping ancestor');
      t.diagnostic(JSON.stringify({entry, locale, kind: 'old-nested-clipping-negative', reading: clipped}));
     } finally {
      await content.locator('.tcrn-button-group').evaluateAll((groups, styles) => groups.forEach((group, index) =>
       styles[index] === null ? group.removeAttribute('style') : group.setAttribute('style', styles[index])), groupStyles);
     }
    } finally {
     await content.evaluate((root, styles) => {
      const elements = [...root.querySelectorAll(':scope > .tcrn-doc-themes, :scope > .tcrn-doc-themes > .tcrn-doc-pane, :scope > .tcrn-doc-themes > .tcrn-doc-pane > .tcrn-doc-paper')];
      elements.forEach((el, index) => styles[index] === null ? el.removeAttribute('style') : el.setAttribute('style', styles[index]));
     }, originalStyles);
    }
    const restored = await readActionPacking(content);
    assertActionPacking(restored, 390, desktop);
    assertActionInsets(restored, 390);
   }
  } finally { await page.close(); }
 }, {entry: entry === 'static' ? 'static' : 'manager'});
});

async function readPhonePair(theme) {
 return theme.evaluate(async root => {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const row = root.querySelector('.tcrn-doc-shell-narrow');
  const rect = el => el.getBoundingClientRect().toJSON();
  const scene = section => {
   const frame = section.querySelector('[data-specimen-view]');
   const tools = section.querySelector('.tcrn-doc-shell-tools');
   return {
    section: rect(section), frame: rect(frame), artwork: rect(frame.firstElementChild),
    heading: section.querySelector('h3').textContent, dimensions: tools.querySelector('span').textContent,
    owner: tools.querySelector('button').getAttribute('aria-controls'),
    id: frame.id, mode: frame.dataset.formalShellScene, view: frame.dataset.specimenView,
   };
  };
  return {
   row: rect(row), gap: parseFloat(getComputedStyle(row).gap),
   sectionGap: 2 * parseFloat(getComputedStyle(root).getPropertyValue('--tcrn-space-3h')),
   phones: [...row.children].map(scene),
   desktop: [...root.querySelectorAll(':scope > [data-formal-section] [data-specimen-view]')].map(rect),
  };
 });
}

function assertPhonePair(reading, sideBySide) {
 const close = (a, b) => Math.abs(a - b) < 0.6;
 const {row, gap, sectionGap, phones, desktop} = reading;
 const [band, sheet] = phones;
 assert.deepEqual(phones.map(phone => phone.mode), ['phone-closed', 'phone']);
 assert.ok(band.heading && sheet.heading && band.heading !== sheet.heading);
 assert.notEqual(band.id, sheet.id);
 assert.equal(gap, sectionGap);
 assert.equal(sideBySide, row.width >= 2 * 390 + gap);
 for (const phone of phones) {
  assert.equal(phone.owner, phone.id, 'each size toggle controls its own frame');
  assert.equal(phone.dimensions, '390 × 640 px');
  assert.equal(phone.view, 'fit');
  assert.ok(close(phone.frame.width, Math.min(390, row.width)));
  assert.ok(['left', 'right', 'top', 'bottom'].every(edge => close(phone.frame[edge], phone.artwork[edge])), 'fit includes all four phone edges');
 }
 assert.ok(close(band.frame.left, row.left));
 if (sideBySide) {
  assert.ok(close(band.frame.top, sheet.frame.top), 'phones share a row when two full specimens fit');
  assert.ok(close(sheet.frame.left - band.frame.right, gap));
  assert.ok(phones.every(phone => close(phone.frame.width, 390) && close(phone.frame.height, 640)));
 } else {
  assert.ok(close(sheet.frame.left, band.frame.left), 'stacked phones start at the same edge');
  assert.ok(close(sheet.section.top - band.section.bottom, gap), 'stacked phones keep the token gap');
 }
 assert.equal(desktop.length, 3);
 assert.ok(desktop.every(box => close(box.left, row.left) && close(box.right, row.right)), 'desktop specimens span the full row');
}

test('consecutive phone previews fit or stack at their available-width threshold', async t => {
 for (const entry of contentEntries) await withPublishedBrowser(async ({browser, base}) => {
  const page = await browser.newPage({hasTouch: true, reducedMotion: 'reduce'});
  const session = await page.context().newCDPSession(page);
  try {
   for (const board of ['07a-shell-upper', '07b-shell-lower']) {
    const article = await openContentPage(page, {base, entry, board, locale: 'fr', width: 1024});
    for (const name of ['light', 'dark']) {
     await resizeContentPage(page, entry, 1024);
     const theme = article.locator(`[data-doc-shell-theme="${name}"]`);
     const calibration = await readPhonePair(theme);
     const required = 2 * 390 + calibration.sectionGap;
     const threshold = 1024 - calibration.row.width + required;
     for (const width of [threshold - 1, threshold, threshold + 1, 390]) {
      await resizeContentPage(page, entry, width);
      const reading = await readPhonePair(theme);
      assertPhonePair(reading, width >= threshold);
      t.diagnostic(JSON.stringify({entry, board, theme: name, width, threshold, required, reading}));
     }
     await resizeContentPage(page, entry, threshold + 1);
     const row = theme.locator('.tcrn-doc-shell-narrow');
     await row.evaluate(el => { el.style.display = 'block'; });
     const ungrouped = await readPhonePair(theme);
     assert.throws(() => assertPhonePair(ungrouped, true), /phones share a row/);
     t.diagnostic(JSON.stringify({entry, board, theme: name, mutation: 'disable-grouping', reading: ungrouped}));
     await row.evaluate(el => el.style.removeProperty('display'));
     assertPhonePair(await readPhonePair(theme), true);

     const band = theme.locator('[data-formal-shell-scene="phone-closed"]');
     const sheet = theme.locator('[data-formal-shell-scene="phone"]');
     const bandToggle = band.locator('..').locator('[data-doc-shell-view-toggle]');
     const sheetToggle = sheet.locator('..').locator('[data-doc-shell-view-toggle]');
     const sheetMenu = sheet.locator('[data-panel="sheet"]');
     const bandMenu = band.locator('[data-panel="sheet"]');
     await bandToggle.press('Enter');
     await expect(band).toHaveAttribute('data-specimen-view', 'original');
     await expect(sheet).toHaveAttribute('data-specimen-view', 'fit');
     await expect(sheetMenu).toBeVisible();
     await expect(bandMenu).toHaveCount(0);
     await sheetToggle.press('Enter');
     await expect(band).toHaveAttribute('data-specimen-view', 'original');
     await expect(sheet).toHaveAttribute('data-specimen-view', 'original');

     for (const [frame, isSheet] of [[band, false], [sheet, true]]) {
      const inner = frame.locator(isSheet ? '.tcrn-shell-sheet__list' : '.tcrn-product-shell__main');
      await frame.scrollIntoViewIfNeeded();
      await frame.evaluate(el => {
       const main = el.closest('.docs-paper > main');
       main.scrollTop += el.getBoundingClientRect().top - main.getBoundingClientRect().top - 12;
      });
      const start = await readInnerPan(frame, isSheet);
      assert.equal(start.extent, 0, 'full-width phone frames need no original-size pan');
      for (const method of ['wheel', 'touch']) {
       const gesture = await sendInnerPan(page, session, frame, inner, isSheet, method);
       const after = await readInnerPan(frame, isSheet);
       assert.equal(after.scroll, 0);
       assert.deepEqual(after.pageInlineScroll, [0, 0]);
       t.diagnostic(JSON.stringify({entry, board, theme: name, mode: isSheet ? 'phone' : 'phone-closed', method, gesture, after}));
      }
     }

     const search = sheetMenu.locator('input[type="search"]');
     await search.fill('Roster');
     await expect(search).toHaveValue('Roster');
     await expect(bandMenu).toHaveCount(0);
     await search.press('Escape');
     await expect(sheetMenu).toHaveCount(0);
     const brand = band.locator('[data-shell-brand]');
     await brand.press('Enter');
     await expect(bandMenu).toBeFocused();
     await expect(bandMenu.locator('input[type="search"]')).toHaveValue('');
     await expect(sheetMenu).toHaveCount(0);
     await bandMenu.press('Escape');
     await expect(brand).toBeFocused();
     await brand.press('Enter');
     await band.locator('[data-shell-scrim]').tap({position: {x: 180, y: 60}});
     await expect(bandMenu).toHaveCount(0);
     await bandToggle.press('Enter');
     await sheetToggle.press('Enter');
     // Reload the authored open Sheet before reading the next theme's untouched previews.
     await openContentPage(page, {base, entry, board, locale: 'fr', width: 1024});
    }
   }
  } finally { await page.close(); }
 }, {entry: entry === 'static' ? 'static' : 'manager'});
});

async function readCompleteShells(article){
 return article.evaluate(root=>{
  const doc=root.ownerDocument,main=root.closest('.docs-paper > main');
  const box=el=>el.getBoundingClientRect().toJSON();
  const scenes=[...root.querySelectorAll('[data-formal-shell-scene]')].map(frame=>{
   const shell=frame.querySelector(':scope > .tcrn-product-shell');
   const observed=['[data-paper]','[data-cluster]','.tcrn-page-header__meta',
    '.tcrn-doc-roster-table th:last-child','.tcrn-doc-roster-table tr:last-child td:last-child',
    '[data-panel="expanded"]','[data-panel="drop"]','[data-drop-col]','[data-panel="sheet"]'];
   const targets=observed.flatMap(selector=>[...shell.querySelectorAll(selector)].map(el=>({selector,rect:box(el)})));
   const drop=shell.querySelector('[data-shell-dropdown]');
   const anchor=shell.querySelector('.tcrn-shell-pins__item[aria-expanded="true"]');
   return {
    view:frame.dataset.specimenView,mode:frame.dataset.formalShellScene,theme:frame.dataset.shellTheme,
    frame:box(frame),shell:box(shell),targets,scrollLeft:frame.scrollLeft,
    logical:[shell.offsetWidth,shell.offsetHeight],active:frame.contains(doc.activeElement),
    anchorOffset:drop&&anchor?box(drop).left-box(anchor).left:null,
   };
  });
  return {width:doc.defaultView.innerWidth,overflow:Math.max(doc.documentElement.scrollWidth-doc.documentElement.clientWidth,main.scrollWidth-main.clientWidth),scenes};
 });
}

function assertCompleteShells(reading,board,{initial=true}={}){
 const modes=['band','menu','drop','phone-closed','phone',...(board.startsWith('07a')?['band']:[])];
 const close=(a,b)=>Math.abs(a-b)<.6;
 const contains=(outer,inner)=>inner.width>0&&inner.height>0&&inner.left>=outer.left-.6&&
  inner.right<=outer.right+.6&&inner.top>=outer.top-.6&&inner.bottom<=outer.bottom+.6;
 assert.ok(reading.overflow<=1,'no document-wide horizontal overflow');
 for(const theme of ['light','dark'])assert.deepEqual(reading.scenes.filter(scene=>scene.theme===theme).map(scene=>scene.mode),modes);
 for(const scene of reading.scenes){
  const {mode,theme,frame,shell,targets}=scene,label=`${board}/${reading.width}/${mode}/${theme}`;
  assert.equal(scene.view,'fit',label);
  assert.equal(scene.scrollLeft,0,label);
  const authored=mode.startsWith('phone')?390:1240;
  assert.deepEqual(scene.logical,[authored,640],label);
  assert.ok(contains(frame,shell)&&['left','right','top','bottom'].every(edge=>close(frame[edge],shell[edge])),`complete scene edges ${label}`);
  assert.ok(frame.left>=-.6&&frame.right<=reading.width+.6,`complete viewport edges ${label}`);
  const required=['[data-paper]','[data-cluster]','.tcrn-page-header__meta','.tcrn-doc-roster-table th:last-child','.tcrn-doc-roster-table tr:last-child td:last-child'];
  if(initial){
   if(mode==='menu')required.push('[data-panel="expanded"]');
   if(mode==='drop')required.push('[data-panel="drop"]','[data-drop-col]');
   if(mode==='phone')required.push('[data-panel="sheet"]');
   assert.equal(scene.active,false,`initial focus remains outside ${label}`);
  }
  for(const selector of required)assert.ok(targets.some(target=>target.selector===selector),`missing ${selector} ${label}`);
  for(const {selector,rect} of targets)assert.ok(contains(frame,rect),`cropped ${selector} ${label}`);
  if(scene.anchorOffset!==null)assert.ok(close(scene.anchorOffset,0),`drop aligns with its pin ${label}, offset ${scene.anchorOffset}`);
 }
}

test('complete shell previews contain all four edges and content at 1462, 1024 and 390',async()=>{
 for(const entry of contentEntries)await withPublishedBrowser(async({browser,base})=>{
  const page=await browser.newPage();
  try{
   for(const width of [1462,1024,390])for(const board of ['07a-shell-upper','07b-shell-lower']){
    const article=await openContentPage(page,{base,entry,board,width});
    assertCompleteShells(await readCompleteShells(article),board);
   }
   if(entry==='static'){
    const board='07a-shell-upper',article=await openContentPage(page,{base,entry,board,width:1462});
    const shell=article.locator('[data-formal-shell-scene="band"] > .tcrn-product-shell').first();
    for(const [axis,value] of [['left',20],['left',-20],['top',20],['top',-20]]){
     await shell.evaluate((el,{axis,value})=>el.style[axis]=`${value}px`,{axis,value});
     const reading=await readCompleteShells(article);
     assert.equal(reading.scenes[0].shell.width,1240,'fixture does not resize the scene');
     assert.throws(()=>assertCompleteShells(reading,board),/complete scene edges/);
     await shell.evaluate((el,axis)=>el.style.removeProperty(axis),axis);
    }
    assertCompleteShells(await readCompleteShells(article),board);
   }
  }finally{await page.close();}
 },{entry:entry==='static'?'static':'manager'});
});

test('shell preview inspection preserves one live scene, open layers and focus on resize',async()=>{
 for(const entry of contentEntries)await withPublishedBrowser(async({browser,base})=>{
  const page=await browser.newPage({hasTouch:true});
  try{
   for(const board of ['07a-shell-upper','07b-shell-lower']){
    const article=await openContentPage(page,{base,entry,board,width:390});
    const drop=article.locator('[data-formal-shell-scene="drop"][data-shell-theme="light"]');
    const toggle=frame=>frame.locator('..').locator('[data-doc-shell-view-toggle]');
    const original=frame=>frame.evaluate(el=>{
     const r=el.firstElementChild.getBoundingClientRect();
     return [el.dataset.specimenView,r.width,r.height,el.querySelectorAll(':scope > .tcrn-product-shell').length];
    });
    await toggle(drop).press('Enter');
    assert.deepEqual(await original(drop),['original',1240,640,1]);
    assert.equal(await toggle(drop).evaluate(el=>el===el.ownerDocument.activeElement),true);
    assert.equal(await drop.locator('[data-drop-col]').count(),1,'authored open cascade survives inspection');
    await drop.press('ArrowRight');
    await expect.poll(()=>drop.evaluate(el=>el.scrollLeft),{message:'keyboard can pan at original size'}).toBeGreaterThan(0);
    await toggle(drop).click();
    assert.equal(await drop.getAttribute('data-specimen-view'),'fit');
    assert.equal(await drop.evaluate(el=>el.scrollLeft),0);
    const band=article.locator('[data-formal-shell-scene="band"][data-shell-theme="light"]').first();
    const brand=band.locator('[data-shell-brand]');
    await brand.click();
    const menu=band.locator('[data-panel="expanded"]');
    await menu.waitFor();
    assert.equal(await menu.locator('input[type="search"]').evaluate(el=>el===el.ownerDocument.activeElement),true);
    await page.keyboard.press('Escape');
    await menu.waitFor({state:'detached'});
    assert.equal(await brand.evaluate(el=>el===el.ownerDocument.activeElement),true);
    const pin=band.locator('[data-pin="contracts"] .tcrn-shell-pins__item');
    await pin.click();
    const dropPanel=band.locator('[data-panel="drop"]');
    await dropPanel.waitFor();
    assertCompleteShells(await readCompleteShells(article),board,{initial:false});
    await page.keyboard.press('Escape');
    await dropPanel.waitFor({state:'detached'});
    const phone=article.locator('[data-formal-shell-scene="phone-closed"][data-shell-theme="dark"]');
    await toggle(phone).tap();
    assert.deepEqual(await original(phone),['original',390,640,1]);
    const trigger=phone.locator('[data-shell-brand]');
    await trigger.tap();
    const sheet=phone.locator('[data-panel="sheet"]');
    await sheet.waitFor();
    assert.equal(await sheet.evaluate(el=>el===el.ownerDocument.activeElement),true);
    const search=sheet.locator('input[type="search"]');
    const searchReceivesPointer=()=>search.evaluate(el=>{
     el.scrollIntoView({block:'center',inline:'nearest'});
     const rect=el.getBoundingClientRect();
     return el.ownerDocument.elementFromPoint((rect.left+rect.right)/2,(rect.top+rect.bottom)/2)===el;
    });
    assert.ok(await searchReceivesPointer(),'Sheet search is clear of pin hit areas');
    if(entry==='static'&&board==='07a-shell-upper'){
     const pins=sheet.locator('[data-pin-button]');
     await pins.evaluateAll(elements=>elements.forEach(el=>el.style.position='static'));
     assert.equal(await searchReceivesPointer(),false,'unanchored pin hit areas obscure the search');
     await pins.evaluateAll(elements=>elements.forEach(el=>el.style.removeProperty('position')));
    }
    await search.tap();
    assert.equal(await search.evaluate(el=>el===el.ownerDocument.activeElement&&el.getBoundingClientRect().height===44),true);
    await page.keyboard.press('Escape');
    await sheet.waitFor({state:'detached'});
    assert.equal(await trigger.evaluate(el=>el===el.ownerDocument.activeElement),true);
    await toggle(phone).tap();
    await trigger.tap();
    await sheet.waitFor();
    if(entry==='native-manager')await page.locator('#storybook-preview-iframe').evaluate(el=>el.style.width='1024px');
    else await page.setViewportSize({width:1024,height:900});
    assertCompleteShells(await readCompleteShells(article),board,{initial:false});
    assert.equal(await sheet.count(),1,'open Sheet remains in its specimen on resize');
    assert.equal(await article.evaluate(el=>el.closest('.docs-shell').dataset.docsPage),board,'specimen interaction stays in the document');
   }
  }finally{await page.close();}
 },{entry:entry==='static'?'static':'manager'});
});

async function innerPanOrigin(frame, inner, isSheet, eventType) {
 const origin = await inner.evaluate((el, {isSheet, eventType}) => {
  const frame = el.closest('[data-specimen-view]');
  const bounds = frame.getBoundingClientRect();
  const doc = el.ownerDocument;
  const surface = isSheet ? el : el.querySelector('.tcrn-doc-roster-table tbody');
  const area = surface.getBoundingClientRect();
  const x = Math.floor(Math.min(bounds.right, area.right, doc.documentElement.clientWidth)) - 16;
  const top = Math.ceil(Math.max(0, bounds.top, area.top));
  const bottom = Math.min(bounds.bottom, area.bottom, doc.documentElement.clientHeight);
  for (let y = top + 12; y < bottom; y += 8) {
   const hit = doc.elementFromPoint(x, y);
   const cell = isSheet ? hit : hit?.closest('td');
   if (cell && surface.contains(cell)) {
    delete el.dataset.docPanInput;
    el.addEventListener(eventType, event => {
     el.dataset.docPanInput = JSON.stringify({
      trusted: event.isTrusted,
      inScroller: el.contains(event.target),
      inSurface: surface.contains(event.target),
      target: event.target.tagName,
      client: [event.clientX ?? event.touches[0].clientX, event.clientY ?? event.touches[0].clientY],
     });
    }, {capture: true, once: true, passive: true});
    return {x: x - bounds.left, y: y - bounds.top, tag: cell.tagName};
   }
  }
  return null;
 }, {isSheet, eventType});
 assert.ok(origin, 'gesture starts on the visible roster cells or inside the visible Sheet list');
 const box = await frame.boundingBox();
 return {x: box.x + origin.x, y: box.y + origin.y, tag: origin.tag};
}

async function readTrustedPanEvent(inner, point, method) {
 await expect(inner).toHaveAttribute('data-doc-pan-input', /./);
 const event = JSON.parse(await inner.getAttribute('data-doc-pan-input'));
 assert.ok(event.trusted && event.inScroller && (method !== 'touch' || event.inSurface), JSON.stringify({method, point, event}));
 return event;
}

async function sendInnerPan(page, session, frame, inner, isSheet, method) {
 const point = await innerPanOrigin(frame, inner, isSheet, method === 'touch' ? 'touchstart' : 'wheel');
 const {x, y} = point;
 if (method === 'wheel') {
  await page.mouse.move(0, 0);
  await page.mouse.move(x, y);
  await page.mouse.wheel(250, 0);
 } else {
  await session.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
  for (let distance = 20; distance <= 200; distance += 20) {
   await session.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: x - distance, y}]});
  }
  await session.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
 }
 return {point, event: await readTrustedPanEvent(inner, point, method)};
}

async function readInnerPan(frame, isSheet) {
 return frame.evaluate(async (el, isSheet) => {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const doc = el.ownerDocument;
  const main = el.closest('.docs-paper > main');
  const bounds = el.getBoundingClientRect();
  const selectors = isSheet ? ['[data-panel="sheet"]', '.tcrn-shell-sheet__list']
   : ['[data-cluster]', '.tcrn-doc-roster-table th:last-child'];
  return {
   viewport: doc.defaultView.innerWidth,
   scroll: el.scrollLeft,
   extent: el.scrollWidth - el.clientWidth,
   shellRight: el.firstElementChild.getBoundingClientRect().right,
   frameRight: bounds.right,
   pageInlineScroll: [doc.scrollingElement.scrollLeft, main.scrollLeft],
   pageBlockScroll: main.scrollTop,
   visible: selectors.map(selector => {
    const target = el.querySelector(selector);
    if (!target) return false;
    const {right, top, bottom} = target.getBoundingClientRect();
    const hit = doc.elementFromPoint(right - 6, (top + bottom) / 2);
    return right - 6 >= bounds.left && right <= bounds.right + 1 && target.contains(hit);
   }),
  };
 }, isSheet);
}

function assertInnerPanMoved(before, after) {
 assert.ok(after > before, 'the gesture moved the original-size frame');
}

test('original-size shell frames pan from real roster and open Sheet input', async t => {
 for (const entry of contentEntries) await withPublishedBrowser(async ({browser, base}) => {
  const context = await browser.newContext({hasTouch: true, reducedMotion: 'reduce'});
  try {
   for (const board of ['07a-shell-upper', '07b-shell-lower']) {
    for (const [target, theme] of [
     ['desktop roster', 'light'], ['phone roster', 'light'], ['phone roster', 'dark'],
     ['open Sheet', 'light'], ['open Sheet', 'dark'],
    ]) {
     const isSheet = target === 'open Sheet';
     const desktop = target === 'desktop roster';
     const mode = desktop ? 'band' : 'phone-closed';
     for (const method of ['wheel', 'touch']) {
      for (const oldContainment of entry === 'static' && (desktop || theme === 'dark') ? [false, true] : [false]) {
       // Each case gets its own input surface. Wheel sequences can outlive a navigation in the same tab.
       const page = await context.newPage();
       const session = method === 'touch' ? await context.newCDPSession(page) : null;
       const article = await openContentPage(page, {base, entry, board, width: 390});
       const frame = article.locator(`[data-formal-shell-scene="${mode}"][data-shell-theme="${theme}"]`).first();
       const innerSelector = isSheet ? '.tcrn-shell-sheet__list' : '.tcrn-product-shell__main';
       const inner = frame.locator(innerSelector);
       const toggle = frame.locator('..').locator('[data-doc-shell-view-toggle]');
       const sheet = frame.locator('[data-panel="sheet"]');
       if (oldContainment) {
        // Apply the original rule before opening the frame or mounting the Sheet's scroll container.
        await frame.evaluate((el, selector) => {
         el.dataset.panControl = '';
         const style = el.ownerDocument.createElement('style');
         style.textContent = `[data-pan-control] ${selector} { overscroll-behavior-inline: contain !important; }`;
         el.ownerDocument.head.append(style);
        }, innerSelector);
       }
       await toggle.click();
       assert.equal(await frame.getAttribute('data-specimen-view'), 'original');
       if (isSheet) {
        await frame.locator('[data-shell-brand]').click();
        await expect(sheet).toBeFocused();
       }
       await frame.scrollIntoViewIfNeeded();
       await frame.evaluate(el => {
        // Put the specimen's top below the document chrome in the Manager as well.
        const main = el.closest('.docs-paper > main');
        main.scrollTop += el.getBoundingClientRect().top - main.getBoundingClientRect().top - 12;
       });
       assert.deepEqual(await inner.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.overscrollBehaviorX, style.overscrollBehaviorY];
       }), [oldContainment ? 'contain' : 'auto', 'contain']);

       const start = await readInnerPan(frame, isSheet);
       assert.equal(start.viewport, 390);
       assert.equal(start.scroll, 0);
       assert.ok(start.extent > 0 && start.shellRight > start.frameRight);
       // Momentum can move a table cell away from the finger between hit-testing and touchstart.
       await frame.evaluate(el => {
        el.addEventListener('scrollend', () => { el.dataset.panSettledAt = String(el.scrollLeft); });
       });
       const origins = [];
       const scrolls = [];
       let end = start;
       for (let attempt = 0; attempt < 10; attempt++) {
        origins.push(await sendInnerPan(page, session, frame, inner, isSheet, method));
        if (!oldContainment) {
         await expect.poll(() => frame.evaluate(el => Number(el.dataset.panSettledAt ?? 0))).toBeGreaterThan(end.scroll);
        }
        const next = await readInnerPan(frame, isSheet);
        scrolls.push(next.scroll);
        if (oldContainment) {
         assert.equal(next.scroll, 0, JSON.stringify({entry, board, target, theme, method, input: origins.at(-1), start, next}));
         assert.throws(() => assertInnerPanMoved(start.scroll, next.scroll), /gesture moved the original-size frame/);
        } else {
         assertInnerPanMoved(end.scroll, next.scroll);
        }
        end = next;
        if (oldContainment || end.extent - end.scroll <= 1) break;
       }
       assert.deepEqual(end.pageInlineScroll, [0, 0]);
       let afterVerticalInput;
       if (!oldContainment) {
        assert.ok(end.extent - end.scroll <= 1 && Math.abs(end.shellRight - end.frameRight) <= 1, 'the gesture reaches the visible right edge');
        assert.ok(end.visible.every(Boolean), `the right side of ${target} is visible and hit-testable: ${JSON.stringify(end)}`);
        const point = await innerPanOrigin(frame, inner, isSheet, 'wheel');
        await page.mouse.move(point.x, point.y);
        await page.mouse.wheel(0, -250);
        await readTrustedPanEvent(inner, point, 'wheel');
        afterVerticalInput = (await readInnerPan(frame, isSheet)).pageBlockScroll;
        assert.equal(afterVerticalInput, end.pageBlockScroll, 'vertical input stays in the inner scroller');
       }
       if (isSheet) await expect(sheet).toBeFocused();
       t.diagnostic(JSON.stringify({entry, board, target, theme, method, oldContainment, origins, scrolls, start, end, afterVerticalInput}));
       if (isSheet) {
        await sheet.press('Escape');
        await sheet.waitFor({state: 'detached'});
       }
       await toggle.click();
       assert.equal(await frame.getAttribute('data-specimen-view'), 'fit');
       assert.equal(await frame.evaluate(el => el.scrollLeft), 0);
       await page.close();
      }
     }
    }
   }
  } finally { await context.close(); }
 }, {entry: entry === 'static' ? 'static' : 'manager'});
});

// TCRN-DS-STORY-200: three of the four DS defects the STORY-199 trial found (its report, section 3, V8-1,
// V8-2 and V8-8), on the scenes of the trial's minimal page (evidence/story-199/verify/806). Like that
// page, the fixture is built only from the packages' dist output; it is served to the browser through
// request interception, so no server listens and no port is opened. TCRN_STORY200_EVIDENCE names a
// directory for the readings and screenshots.
import { chromium } from '@playwright/test';
import { build as bundleStory200Fixture } from 'esbuild';

const story200FixtureSource = `
import { useRef } from "react";
import { createRoot } from "react-dom/client";
import { Button, ConfirmActionDialog, Dialog, Menu, MultiSelect, Popover, ProductShell, Text, Tooltip, productShellCopyFor, tcrnComponentCss, useProductShellController } from "./packages/ui-react/dist/approved.js";
import { tcrnTokenCss } from "./packages/ui-tokens/dist/index.js";

const { scene, root, theme, reorder } = window.__fixture;
const obs = (window.__obs = { clicks: [], hashchanges: [], reorders: [] });
const style = document.createElement("style");
style.textContent = tcrnTokenCss + tcrnComponentCss;
document.head.append(style);
document.addEventListener("click", (event) => {
  const pin = event.target.closest && event.target.closest("[data-pin]");
  obs.clicks.push({ pin: pin ? pin.getAttribute("data-pin") : null, prevented: event.defaultPrevented });
});
window.addEventListener("hashchange", () => obs.hashchanges.push(location.hash));

const localeDefinitions = [{ locale: "en", lang: "en", copy: productShellCopyFor("en") }];
const locales = [{ locale: "en", lang: "en", nativeName: "English" }];
const item = (id, label) => ({ id, label, href: "#" + id });
const navGroups = [
  { id: "alpha", label: "Alpha", items: [item("one", "One"), item("two", "Two"), item("three", "Three"), item("four", "Four")] },
  { id: "beta", label: "Beta", items: [item("five", "Five"), item("six", "Six")] },
  { id: "gamma", label: "Gamma", items: [item("seven", "Seven")] }
];

// As the trial's page: the DS root and theme on a wrapper, as the usage examples write them, or on body and html.
function Scoped({ children }) {
  if (root === "body") {
    document.body.setAttribute("data-tcrn-root", "");
    document.documentElement.setAttribute("data-tcrn-theme", theme);
    return children;
  }
  return <div data-tcrn-root="" data-tcrn-theme={theme}>{children}</div>;
}
// Painted in place with the panel and ink tokens and the inherited font: what a layer should show.
const Probe = () => <div data-probe="" style={{ background: "var(--tcrn-color-panel)", color: "var(--tcrn-color-ink)" }}>Probe</div>;

function PinsScene() {
  const controller = useProductShellController({ localeDefinitions, requestPreferences: { pins: ["one", "two", "three"] }, onPinsChange: (pins) => obs.reorders.push([...pins]) });
  const control = controller.productShellControlProps;
  return (
    <div data-tcrn-root="" data-tcrn-theme="light">
      <ProductShell productName="Probe" moduleName="Pins" brandProductId="tms" currentRouteLabel="One" navGroups={navGroups} locales={locales}
        pageHeader={{ title: "Pins probe" }} account={{ name: "Probe User" }} {...control} onPinsReorder={reorder === "noop" ? () => undefined : control.onPinsReorder}>
        <Text>Drag a pinned item.</Text>
      </ProductShell>
    </div>
  );
}

function DialogsScene() {
  const triggerRef = useRef(null);
  return (
    <Scoped>
      <Probe />
      <Button ref={triggerRef}>Delete project</Button>
      <ConfirmActionDialog open title="Delete this project?" message="It is removed for everyone." confirmLabel="Delete" cancelLabel="Cancel" triggerRef={triggerRef} onOpenChange={() => undefined} />
      <Dialog title="Broadcast policy" open onOpenChange={() => undefined}><div className="tcrn-dialog__body"><Text>Changes reach every stream at once.</Text></div></Dialog>
    </Scoped>
  );
}

function AnchoredScene() {
  const popoverRef = useRef(null);
  const menuRef = useRef(null);
  return (
    <Scoped>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 24, padding: 96 }}>
        <Probe />
        <Tooltip content="Workspace settings and members"><Button data-tooltip-trigger="">Settings</Button></Tooltip>
        <Button ref={popoverRef}>Limits</Button>
        <Popover title="Rate limit" open triggerRef={popoverRef} onOpenChange={() => undefined}><Text>Four messages every ten seconds.</Text></Popover>
        <Button ref={menuRef}>Actions</Button>
        <Menu label="Project actions" open triggerRef={menuRef} onOpenChange={() => undefined} items={[{ id: "rename", label: "Rename" }, { id: "delete", label: "Delete project", tone: "danger" }]} />
        <MultiSelect presentation="dropdown" aria-label="Regions" name="regions" emptySelectionLabel="Any region" defaultValue={["eu"]} options={[{ value: "eu", label: "Europe" }, { value: "jp", label: "Japan" }]} />
      </div>
    </Scoped>
  );
}

function SheetScene() {
  const controller = useProductShellController({ localeDefinitions, requestPreferences: { pins: ["one", "two"] }, onPinsChange: () => undefined });
  return (
    <div data-tcrn-root="" data-tcrn-theme="light">
      <ProductShell productName="Probe" moduleName="Sheet" brandProductId="tms" currentRouteLabel="One" navGroups={navGroups} locales={locales}
        pageHeader={{ title: "Sheet probe" }} account={{ name: "Probe User" }} {...controller.productShellControlProps}>
        <Text>Open the navigation below 1024 px.</Text>
      </ProductShell>
    </div>
  );
}

const Scene = { pins: PinsScene, dialogs: DialogsScene, anchored: AnchoredScene, sheet: SheetScene }[scene];
createRoot(document.getElementById("root")).render(<Scene />);
`;

let story200Script;
const story200Evidence = process.env.TCRN_STORY200_EVIDENCE;
async function story200Record(name, data) {
  if (!story200Evidence) return;
  fs.mkdirSync(story200Evidence, { recursive: true });
  fs.writeFileSync(path.join(story200Evidence, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
async function story200Shot(page, name) {
  if (!story200Evidence) return;
  // Settled frames (transitions run to their end), so screenshots of two builds compare pixel for pixel.
  await page.screenshot({ path: path.join(story200Evidence, `${name}.png`), animations: 'disabled', caret: 'hide' });
}
async function story200Page(browser, fixture, viewport = { width: 1280, height: 800 }) {
  story200Script ??= (await bundleStory200Fixture({
    stdin: { contents: story200FixtureSource, resolveDir: ROOT, sourcefile: 'story-200-fixture.tsx', loader: 'tsx' },
    bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic', logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
  })).outputFiles[0].text;
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>STORY-200 fixture</title></head><body><div id="root"></div><script>window.__fixture=${JSON.stringify(fixture)};</script><script src="/fixture.js"></script></body></html>`;
  await page.route('http://story-200.test/**', route => route.fulfill(new URL(route.request().url()).pathname === '/fixture.js'
    ? { contentType: 'text/javascript; charset=utf-8', body: story200Script }
    : { contentType: 'text/html; charset=utf-8', body: html }));
  await page.goto('http://story-200.test/');
  return page;
}

test('V8-1: the release that ends a pointer drag in the band follows no link and leaves focus on the moved item, both ways, whether or not the product applies the order (TCRN-DS-STORY-200)', async t => {
  const browser = await chromium.launch();
  const readings = [];
  try {
    for (const reorder of ['update', 'noop']) for (const direction of ['right-to-left', 'left-to-right']) {
      const page = await story200Page(browser, { scene: 'pins', reorder });
      try {
        const order = () => page.locator('nav.tcrn-shell-pins [data-pin]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-pin')));
        await page.locator('nav.tcrn-shell-pins').waitFor();
        const before = await order();
        // As the trial's probe (evidence/story-199/verify/805): sixteen steps onto the neighbour's near edge.
        const [dragged, onto] = direction === 'right-to-left' ? ['two', 'one'] : ['one', 'two'];
        const a = await page.locator(`nav.tcrn-shell-pins [data-pin="${dragged}"] .tcrn-shell-pins__item`).boundingBox();
        const b = await page.locator(`nav.tcrn-shell-pins [data-pin="${onto}"] .tcrn-shell-pins__item`).boundingBox();
        const sx = a.x + a.width / 2, sy = a.y + a.height / 2, tx = direction === 'right-to-left' ? b.x + 4 : b.x + b.width - 4;
        await page.mouse.move(sx, sy);
        await page.mouse.down();
        for (let i = 1; i <= 16; i++) { await page.mouse.move(sx + ((tx - sx) * i) / 16, sy); await page.waitForTimeout(20); }
        await page.mouse.up();
        await page.waitForTimeout(500);
        const obs = await page.evaluate(() => window.__obs);
        const reading = {
          reorder, direction, dragged, before, after: await order(), hash: await page.evaluate(() => location.hash),
          clicks: obs.clicks, hashchanges: obs.hashchanges, reorders: obs.reorders,
          focused: await page.evaluate(() => document.activeElement?.closest('[data-pin]')?.getAttribute('data-pin') ?? document.activeElement?.tagName ?? null),
        };
        readings.push(reading);
        t.diagnostic(JSON.stringify(reading));
      } finally { await page.context().close(); }
    }
  } finally { await browser.close(); }
  await story200Record('v8-1-pins', readings);
  for (const r of readings) {
    const label = `${r.reorder} ${r.direction}`;
    assert.deepEqual(r.after, r.reorder === 'update' ? ['two', 'one', 'three'] : ['one', 'two', 'three'], `${label}: order`);
    assert.equal(r.hash, '', `${label}: the release's click followed the link`);
    assert.deepEqual(r.hashchanges, [], `${label}: no navigation`);
    assert.deepEqual(r.clicks.filter(click => !click.prevented), [], `${label}: no click reached the page unprevented`);
    assert.equal(r.focused, r.dragged, `${label}: focus stays on the moved item`);
  }
});

const story200PanelReading = () => {
  const read = element => {
    if (!element) return null;
    const style = getComputedStyle(element);
    // A dialog's portal is its backdrop; the anchored layers are portaled themselves.
    const portal = element.closest('.tcrn-dialog-backdrop') ?? element;
    return { background: style.backgroundColor, color: style.color, font: style.fontFamily, root: element.closest('[data-tcrn-root]')?.tagName ?? null, theme: element.closest('[data-tcrn-theme]')?.getAttribute('data-tcrn-theme') ?? null, portal: portal.parentElement?.tagName ?? null };
  };
  return {
    probe: read(document.querySelector('[data-probe]')),
    ConfirmActionDialog: read(document.querySelector('section.tcrn-confirm-dialog')),
    Dialog: read(document.querySelector('section.tcrn-dialog:not(.tcrn-confirm-dialog)')),
    Popover: read(document.querySelector('section.tcrn-popover')),
    Menu: read(document.querySelector('.tcrn-menu[role="menu"]')),
    Tooltip: read(document.querySelector('.tcrn-tooltip__content[data-tooltip-open="true"]')),
    // The listbox paints the panel; its options inherit the font.
    MultiSelect: (() => {
      const list = document.querySelector('.tcrn-multi-select-dropdown__list[data-overlay-open="true"]');
      const option = list?.querySelector('[role="option"]');
      return list && option ? { ...read(list), font: getComputedStyle(option).fontFamily } : null;
    })(),
  };
};

test('V8-2: dialogs and anchored overlays portaled from a wrapper DS root in the dark theme paint the dark panel in the DS font, and with the root on body and html they are as before (TCRN-DS-STORY-200)', async t => {
  const browser = await chromium.launch();
  const readings = {};
  try {
    for (const root of ['wrapper', 'body']) {
      const dialogs = await story200Page(browser, { scene: 'dialogs', root, theme: 'dark' });
      try {
        await dialogs.locator('section.tcrn-confirm-dialog').waitFor();
        await dialogs.evaluate(() => document.fonts.ready);
        readings[`dialogs-${root}`] = await dialogs.evaluate(story200PanelReading);
        await story200Shot(dialogs, `v8-2-dialogs-${root}-dark`);
      } finally { await dialogs.context().close(); }
      const anchored = await story200Page(browser, { scene: 'anchored', root, theme: 'dark' });
      try {
        await anchored.locator('section.tcrn-popover').waitFor();
        await anchored.locator('.tcrn-multi-select-dropdown__trigger').click();
        await anchored.locator('.tcrn-multi-select-dropdown__list[data-overlay-open="true"]').waitFor();
        await anchored.locator('[data-tooltip-trigger]').hover();
        await anchored.locator('.tcrn-tooltip__content[data-tooltip-open="true"]').waitFor();
        await anchored.evaluate(() => document.fonts.ready);
        readings[`anchored-${root}`] = await anchored.evaluate(story200PanelReading);
        await story200Shot(anchored, `v8-2-anchored-${root}-dark`);
      } finally { await anchored.context().close(); }
      t.diagnostic(JSON.stringify({ root, dialogs: readings[`dialogs-${root}`], anchored: readings[`anchored-${root}`] }));
    }
  } finally { await browser.close(); }
  await story200Record('v8-2-overlays', readings);
  for (const root of ['wrapper', 'body']) for (const [scene, names] of [['dialogs', ['ConfirmActionDialog', 'Dialog']], ['anchored', ['Popover', 'Menu', 'Tooltip', 'MultiSelect']]]) {
    const reading = readings[`${scene}-${root}`];
    assert.equal(reading.probe.theme, 'dark');
    for (const name of names) {
      assert.equal(reading[name]?.portal, 'BODY', `${root}: ${name} is portaled into document.body`);
      assert.equal(reading[name].background, reading.probe.background, `${root}: ${name} paints the dark panel`);
      assert.equal(reading[name].color, reading.probe.color, `${root}: ${name} takes the dark ink`);
      assert.equal(reading[name].font, reading.probe.font, `${root}: ${name} is set in the DS font`);
    }
  }
});

const story200SheetReading = width => {
  const visible = node => node.checkVisibility() && node.getBoundingClientRect().width > 0;
  const name = node => node?.getAttribute('aria-label') ?? node?.getAttribute('title') ?? node?.textContent?.trim() ?? node?.tagName ?? null;
  const hitAt = (x, y) => document.elementFromPoint(x, y)?.closest('a,button,input') ?? null;
  const sheet = document.querySelector('.tcrn-shell-sheet__panel');
  const scope = sheet ?? document.querySelector('.tcrn-shell-menu');
  const rows = [...scope.querySelectorAll('a.tcrn-nav-item, input')].filter(visible).map(row => {
    const r = row.getBoundingClientRect(), hit = hitAt(r.left + r.width / 2, r.top + r.height / 2);
    return { row: name(row), hit: hit === row ? 'itself' : name(hit) };
  });
  const pins = [...scope.querySelectorAll('.tcrn-nav-pin')].filter(visible).map(pin => {
    const r = pin.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, after = getComputedStyle(pin, '::after');
    const reaches = (x, y) => hitAt(x, y) === pin;
    return {
      pin: name(pin), box: [r.width, r.height], position: getComputedStyle(pin).position,
      after: { content: after.content, position: after.position, width: after.width, height: after.height },
      inside: [reaches(r.left - 9, cy), reaches(r.right + 9, cy), reaches(cx, r.top - 9), reaches(cx, r.bottom + 9)],
      outside: [reaches(r.left - 11, cy), reaches(r.right + 11, cy), reaches(cx, r.top - 11), reaches(cx, r.bottom + 11)],
    };
  });
  return { width, sheet: !!sheet, rows, pins };
};

test('V8-8: at 390 a press at the middle of each navigation Sheet row reaches that row and a pin takes presses one ring of space-2h round itself; at 1280 each row reaches itself (TCRN-DS-STORY-200)', async t => {
  const browser = await chromium.launch();
  const readings = {};
  try {
    for (const width of [390, 1280]) {
      const page = await story200Page(browser, { scene: 'sheet' }, { width, height: 844 });
      try {
        await page.locator('.tcrn-shell-brand').click();
        await page.getByRole('dialog', { name: 'Navigation' }).waitFor();
        await page.evaluate(() => document.fonts.ready);
        readings[width] = await page.evaluate(story200SheetReading, width);
        if (width === 390) await story200Shot(page, 'v8-8-sheet-390');
        t.diagnostic(JSON.stringify(readings[width]));
      } finally { await page.context().close(); }
    }
  } finally { await browser.close(); }
  await story200Record('v8-8-sheet', readings);
  const narrow = readings[390], wide = readings[1280];
  assert.equal(narrow.sheet, true, '390 shows the Sheet');
  assert.ok(narrow.rows.length >= 4 && narrow.pins.length >= 2, JSON.stringify(narrow));
  for (const row of narrow.rows) assert.equal(row.hit, 'itself', `390: a press on ${row.row} reaches ${row.hit}`);
  for (const pin of narrow.pins) {
    assert.deepEqual(pin.after, { content: '""', position: 'absolute', width: `${pin.box[0] + 20}px`, height: `${pin.box[1] + 20}px` }, `390: ${pin.pin} takes presses space-2h round its box`);
    assert.deepEqual(pin.inside, [true, true, true, true], `390: ${pin.pin} reaches 9px past each edge`);
    assert.deepEqual(pin.outside, [false, false, false, false], `390: ${pin.pin} does not reach 11px past an edge`);
  }
  assert.equal(wide.sheet, false, '1280 shows the full menu, not the Sheet');
  assert.ok(wide.rows.length >= 4);
  for (const row of wide.rows) assert.equal(row.hit, 'itself', `1280: a press on ${row.row} reaches ${row.hit}`);
  for (const pin of wide.pins) assert.equal(pin.after.content, 'none', `1280: ${pin.pin} keeps its own box`);
});

// TCRN-DS-STORY-187: the layout primitives Stack, Inline, Grid and SidebarLayout in Chromium. A bundled fixture of
// the built package, served through a route (no port), lays the same primitives out in frames of fixed widths: Grid
// and SidebarLayout must switch at the container breakpoints of their own frame (720px and 1024px, inclusive), with
// the token gaps and sidebar widths, the DOM keeping the main column first. A small list page built only from
// primitives and published components runs through axe-core in both themes at 1440 and 390. With
// TCRN_STORY187_EVIDENCE set to a directory, the test also writes its readings and screenshots there.
import { build as bundleLayoutFixture } from 'esbuild';

const layoutFixtureSource = `
import { createRoot } from "react-dom/client";
import { Badge, Button, Grid, Heading, Inline, KeyValueList, Pagination, SearchInput, Select, SidebarLayout, Stack, StatCard, Surface, TableShell, Text, tcrnComponentCss } from "./packages/ui-react/dist/approved.js";
import { tcrnTokenCss } from "./packages/ui-tokens/dist/index.js";

const { scene, theme } = window.__fixture;
const style = document.createElement("style");
style.textContent = tcrnTokenCss + tcrnComponentCss + "html,body{margin:0}";
document.head.append(style);

const cell = (n) => <div data-cell=""><Text>Cell {n}</Text></div>;
function Frame({ width }) {
  return (
    <section data-frame={width} aria-label={"Frame " + width} style={{ inlineSize: width + "px", marginBlockEnd: "var(--tcrn-space-12)" }}>
      <Stack gap="7" data-probe="stack">
        <Grid columns={{ base: 1, md: 2, lg: 4 }} gap="4" rowGap="3" data-probe="grid">{cell(1)}{cell(2)}{cell(3)}{cell(4)}</Grid>
        <SidebarLayout sidebarLabel={"Summary " + width} data-probe="sidebar-lg" sidebar={<Button>Side action lg {width}</Button>}>
          <Button>Main action lg {width}</Button>
        </SidebarLayout>
        <div><Button data-before="md">Before md {width}</Button></div>
        <SidebarLayout sidebarLabel={"Sections " + width} sidebarWidth="sm" collapseBelow="md" sidebarPosition="start" stackedOrder="sidebar-first" data-probe="sidebar-md" sidebar={<Button>Side action md {width}</Button>}>
          <Button>Main action md {width}</Button>
        </SidebarLayout>
        <Inline gap="2" rowGap="3" data-probe="inline">
          {Array.from({ length: 12 }, (_, i) => <Badge key={i}>Item {String(i + 1).padStart(2, "0")}</Badge>)}
        </Inline>
      </Stack>
    </section>
  );
}

const rows = Array.from({ length: 6 }, (_, i) => ({ id: "viewer-" + i, viewer: "viewer-" + (1024 + i), reason: i % 2 ? "Link spam" : "Flooding", added: "12-0" + (i + 1) + " 21:14", actions: <Button size="sm" variant="secondary">Remove</Button> }));
function ListPage() {
  return (
    <main data-tcrn-root="" data-tcrn-theme={theme} style={{ background: "var(--tcrn-color-bg)", color: "var(--tcrn-color-ink)", padding: "var(--tcrn-space-7)" }}>
      <Stack gap="7">
        <Inline justify="between" gap="3">
          <Stack gap="1"><Heading level={1}>Blocked viewers</Heading><Text>Review blocked messages and the viewers on the channel blocklist.</Text></Stack>
          <Button variant="primary">Add to blocklist</Button>
        </Inline>
        <Surface aria-label="Blocklist filters">
          <Grid columns={{ base: 1, md: 2, lg: 4 }} gap="4" rowGap="3" align="end">
            <Stack as="label" gap="1h"><span>Search viewers or messages</span><SearchInput fill /></Stack>
            <Stack as="label" gap="1h"><span>Reason</span><Select options={[{ value: "all", label: "All reasons" }, { value: "flood", label: "Flooding" }]} /></Stack>
            <Stack as="label" gap="1h"><span>Added</span><Select options={[{ value: "7d", label: "Last 7 days" }, { value: "all", label: "Any time" }]} /></Stack>
            <Inline gap="2" justify="end"><Button variant="quiet">Reset</Button><Button variant="secondary">Apply filters</Button></Inline>
          </Grid>
        </Surface>
        <SidebarLayout sidebarLabel="Today at a glance" gap="6" sidebar={
          <Stack gap="4">
            <Surface heading={<Heading level={2} visualLevel={4}>Today</Heading>}>
              <Grid columns={2} gap="3"><StatCard label="Blocked today" value="128" /><StatCard label="To review" value="14" /></Grid>
            </Surface>
            <Surface heading={<Heading level={2} visualLevel={4}>Reasons</Heading>}>
              <KeyValueList items={[{ key: "flood", label: "Flooding", value: "21" }, { key: "link", label: "Link spam", value: "13" }]} />
            </Surface>
          </Stack>
        }>
          <Stack gap="3">
            <Inline justify="between" gap="3"><Heading level={2} visualLevel={3}>Blocked viewers (46)</Heading><Text size="meta">Newest first</Text></Inline>
            <TableShell label="Blocked viewers" columns={[{ key: "viewer", label: "Viewer" }, { key: "reason", label: "Reason" }, { key: "added", label: "Added" }, { key: "actions", label: "Actions", align: "end", width: "max-content" }]} rows={rows} />
            <Pagination label="Blocklist pages" shown={6} total={46} nextHref="#page-2" locale="en" />
          </Stack>
        </SidebarLayout>
      </Stack>
    </main>
  );
}

const Scene = { frames: () => <div style={{ padding: "var(--tcrn-space-4)" }}>{[1200, 1024, 1023, 720, 719, 390].map(width => <Frame key={width} width={width} />)}</div>, page: ListPage }[scene];
createRoot(document.getElementById("root")).render(<Scene />);
`;

let layoutFixtureScript;
const layoutEvidence = process.env.TCRN_STORY187_EVIDENCE;
function layoutRecord(name, data) {
  if (!layoutEvidence) return;
  fs.mkdirSync(layoutEvidence, { recursive: true });
  fs.writeFileSync(path.join(layoutEvidence, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
async function layoutPage(browser, fixture, viewport) {
  layoutFixtureScript ??= (await bundleLayoutFixture({
    stdin: { contents: layoutFixtureSource, resolveDir: ROOT, sourcefile: 'layout-primitives-fixture.tsx', loader: 'tsx' },
    bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic', logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
  })).outputFiles[0].text;
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Layout primitives</title></head><body><div id="root"></div><script>window.__fixture=${JSON.stringify(fixture)};</script><script src="/fixture.js"></script></body></html>`;
  await page.route('http://layout-primitives.test/**', route => route.fulfill(new URL(route.request().url()).pathname === '/fixture.js'
    ? { contentType: 'text/javascript; charset=utf-8', body: layoutFixtureScript }
    : { contentType: 'text/html; charset=utf-8', body: html }));
  await page.goto('http://layout-primitives.test/');
  return { page, errors };
}

const layoutFrameReading = () => [...document.querySelectorAll('[data-frame]')].map(frame => {
  const rect = node => { const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width }; };
  const cells = [...frame.querySelector('[data-probe="grid"]').children].map(rect);
  const firstRow = cells.filter(cell => Math.abs(cell.top - cells[0].top) < 0.5);
  const below = cells.find(cell => cell.top > cells[0].bottom - 0.5);
  const layout = probe => {
    const node = frame.querySelector(`[data-probe="${probe}"]`);
    const main = node.querySelector('.tcrn-sidebar-layout__main'), aside = node.querySelector('.tcrn-sidebar-layout__sidebar');
    return { main: rect(main), aside: rect(aside), label: aside.getAttribute('aria-label'), domMainFirst: Boolean(main.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING) };
  };
  const stack = [...frame.querySelector('[data-probe="stack"]').children].map(rect);
  const items = [...frame.querySelector('[data-probe="inline"]').children].map(rect);
  const lines = [...new Set(items.map(item => Math.round(item.top)))];
  const secondLine = items.find(item => item.top > items[0].bottom - 0.5);
  return {
    width: Number(frame.dataset.frame), frame: rect(frame).width,
    grid: { columns: firstRow.length, columnGap: firstRow.length > 1 ? firstRow[1].left - firstRow[0].right : null, rowGap: below ? below.top - cells[0].bottom : null, cellWidths: cells.map(cell => cell.width) },
    lg: layout('sidebar-lg'), md: layout('sidebar-md'),
    stackGaps: stack.slice(1).map((box, index) => box.top - stack[index].bottom),
    inline: { lines: lines.length, columnGap: items[1].left - items[0].right, rowGap: secondLine ? secondLine.top - items[0].bottom : null },
  };
});

test('layout primitives switch at the container breakpoints of their own frame, with the token gaps and sidebar widths (TCRN-DS-STORY-187)', async t => {
  const browser = await chromium.launch();
  let readings, focusOrder, errors;
  try {
    const opened = await layoutPage(browser, { scene: 'frames' }, { width: 1400, height: 1000 });
    errors = opened.errors;
    const { page } = opened;
    try {
      await page.locator('[data-frame="390"] [data-probe="inline"]').waitFor();
      readings = await page.evaluate(layoutFrameReading);
      // The md layouts show the sidebar first (start at 1200, sidebar-first stacked at 390); focus still meets the main column first.
      focusOrder = {};
      for (const width of [1200, 390]) {
        await page.locator(`[data-frame="${width}"] [data-before="md"]`).focus();
        const order = [];
        for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => document.activeElement?.textContent ?? null)); }
        focusOrder[width] = order;
      }
      if (layoutEvidence) await page.screenshot({ path: path.join(layoutEvidence, 'frames-1400.png'), fullPage: true, animations: 'disabled', caret: 'hide' });
    } finally { await page.context().close(); }
  } finally { await browser.close(); }
  layoutRecord('frames', { readings, focusOrder, errors });
  t.diagnostic(JSON.stringify({ readings, focusOrder }));
  assert.deepEqual(errors, []);
  for (const r of readings) {
    const label = `frame ${r.width}`;
    assert.equal(Math.round(r.frame), r.width, `${label}: the frame has its width`);
    const columns = r.width >= 1024 ? 4 : r.width >= 720 ? 2 : 1;
    assert.equal(r.grid.columns, columns, `${label}: Grid columns`);
    if (columns > 1) assert.equal(r.grid.columnGap, 16, `${label}: gap="4" is 16px`);
    if (columns < 4) assert.equal(r.grid.rowGap, 12, `${label}: rowGap="3" is 12px`);
    for (const width of r.grid.cellWidths) assert.ok(Math.abs(width - (r.width - 16 * (columns - 1)) / columns) < 0.5, `${label}: equal cells`);
    // collapseBelow="lg", sidebarWidth="md", end, main-first.
    if (r.width >= 1024) {
      assert.equal(r.lg.aside.width, 320, `${label}: md sidebar is 320px`);
      assert.equal(r.lg.aside.left - r.lg.main.right, 24, `${label}: gap="6" between the columns`);
      assert.equal(r.lg.aside.top, r.lg.main.top, `${label}: side by side`);
    } else {
      assert.equal(r.lg.aside.top - r.lg.main.bottom, 24, `${label}: stacked main first, 24px apart`);
      assert.equal(r.lg.aside.width, r.width, `${label}: the stacked sidebar takes the width`);
    }
    // collapseBelow="md", sidebarWidth="sm", start, sidebar-first.
    if (r.width >= 720) {
      assert.equal(r.md.aside.width, 220, `${label}: sm sidebar is 220px`);
      assert.equal(r.md.main.left - r.md.aside.right, 24, `${label}: the sidebar at the start`);
      assert.equal(r.md.aside.top, r.md.main.top, `${label}: side by side`);
    } else {
      assert.equal(r.md.main.top - r.md.aside.bottom, 24, `${label}: stacked sidebar first, 24px apart`);
    }
    for (const layout of [r.lg, r.md]) assert.equal(layout.domMainFirst, true, `${label}: the DOM keeps the main column first`);
    assert.deepEqual(r.stackGaps, [28, 28, 28, 28], `${label}: Stack gap="7" is 28px`);
    assert.equal(r.inline.columnGap, 8, `${label}: Inline gap="2" is 8px`);
    if (r.inline.lines > 1) assert.equal(r.inline.rowGap, 12, `${label}: Inline rowGap="3" is 12px`);
  }
  assert.ok(readings.find(r => r.width === 390).inline.lines > 1, '390: the Inline row wraps');
  assert.equal(readings.find(r => r.width === 1200).inline.lines, 1, '1200: the Inline row fits one line');
  for (const width of [1200, 390]) assert.deepEqual(focusOrder[width], [`Main action md ${width}`, `Side action md ${width}`], `${width}: focus order`);
});

test('a list page laid out with the primitives has no axe violations and no horizontal overflow in light and dark, at 1440 and 390 (TCRN-DS-STORY-187)', async t => {
  const browser = await chromium.launch();
  const results = {};
  try {
    for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
      const { page, errors } = await layoutPage(browser, { scene: 'page', theme }, { width, height: 900 });
      try {
        await page.locator('[role="table"]').waitFor();
        await page.addScriptTag({ path: path.join(ROOT, 'node_modules/axe-core/axe.min.js') });
        const axe = await page.evaluate(async () => {
          const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
          return { violations: result.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target.join(' ')) })), passes: result.passes.length, incomplete: result.incomplete.map(v => v.id) };
        });
        const reading = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - innerWidth,
          complementary: [...document.querySelectorAll('aside')].map(node => node.getAttribute('aria-label')),
          fields: [...document.querySelectorAll('.tcrn-grid > label')].map(node => Math.round(node.getBoundingClientRect().width)),
        }));
        results[`${theme}-${width}`] = { ...axe, ...reading, errors };
        if (layoutEvidence) await page.screenshot({ path: path.join(layoutEvidence, `list-page-${theme}-${width}.png`), fullPage: true, animations: 'disabled', caret: 'hide' });
      } finally { await page.context().close(); }
    }
  } finally { await browser.close(); }
  layoutRecord('list-page-axe', results);
  t.diagnostic(JSON.stringify(results));
  for (const [key, result] of Object.entries(results)) {
    assert.deepEqual(result.violations, [], `${key}: axe violations`);
    assert.deepEqual(result.errors, [], `${key}: no page errors`);
    assert.ok(result.overflow <= 0, `${key}: no horizontal overflow (${result.overflow}px)`);
    assert.deepEqual(result.complementary, ['Today at a glance'], `${key}: the sidebar is one named complementary landmark`);
    assert.equal(result.fields.length, 3, key);
  }
});

// TCRN-DS-STORY-191: the promoted Tabs in a real browser, in the light and dark themes: the 07a/07b look
// with hover, its own focus ring and the disabled tab; the arrow keys, Home and End; the tab-to-panel
// association; the strip that scrolls inside its own box at 390; axe-core's WCAG A and AA rules. Then the
// defaults that now follow the ProductShell's language (a foil pack's tier name, a card's demo tags), server
// rendered and hydrated. As the STORY-200 fixture, built only from the packages' dist output and served
// through request interception, so no server listens and no port is opened. TCRN_STORY191_EVIDENCE names a
// directory for the readings and screenshots.
import { build as bundleStory191Fixture } from 'esbuild';
import { createElement as story191Element } from 'react';
import { renderToString as story191RenderToString } from 'react-dom/server';

const story191FixtureSource = `
import { useEffect, useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { FoilPack, ProductShell, TactileCard, Tabs, Text, tcrnComponentCss } from "./packages/ui-react/dist/approved.js";
import { tcrnTokenCss } from "./packages/ui-tokens/dist/index.js";

const { scene, theme, selected, locale } = window.__fixture;
const obs = (window.__obs = { console: [], recoverable: [], hydrated: false });
const style = document.createElement("style");
style.textContent = tcrnTokenCss + tcrnComponentCss;
document.head.append(style);

const four = [
  { id: "all", label: "All", badge: "24" },
  { id: "signed", label: "Signed", badge: "18" },
  { id: "trial", label: "Trial", badge: "4" },
  { id: "pending", label: "Invited", badge: "3", disabled: true, disabledReason: "Invitations are not enabled" }
];
const seven = [...four.slice(0, 3), { id: "pending", label: "Invited", badge: "3" }, { id: "ended", label: "Ended", badge: "12" }, { id: "archived", label: "Archived", badge: "40" }, { id: "paused", label: "Paused", badge: "2" }];

function Roster({ items }) {
  const [tab, setTab] = useState(selected ?? "all");
  return <Tabs label="Roster" selectedId={tab} onSelect={setTab} items={items}><Text>Panel for {tab}</Text></Tabs>;
}
// Paper, as in the 07 boards: the tabs sit on the panel.
const Paper = ({ children }) => <div data-tcrn-root="" data-tcrn-theme={theme} style={{ minHeight: "100vh", padding: "var(--tcrn-space-4)", background: "var(--tcrn-color-bg)" }}>
  <div data-paper="" style={{ padding: "var(--tcrn-space-4)", background: "var(--tcrn-color-panel)" }}>{children}</div>
</div>;

export function Collectibles({ locale }) {
  return <ProductShell productName="Archive" moduleName="Cards" brandProductId="tms" currentRouteLabel="Cards"
    pageHeader={{ title: "Cards" }} currentLocale={locale} locales={[{ locale, nativeName: locale }]}
    navGroups={[{ id: "cards", label: "Cards", items: [{ id: "deck", label: "Deck", href: "#deck", selected: true }] }]}
    menuShortcut={false}>
    <FoilPack rarity="ur" size="sm" title="Collector Foil" />
    <TactileCard rarity="ur" size="sm" title="Crimson Opal" edition="Vol. I" />
  </ProductShell>;
}
function Hydrated({ children }) {
  useEffect(() => { obs.hydrated = true; }, []);
  return children;
}

const rootElement = document.getElementById("root");
if (scene === "hydrate") {
  hydrateRoot(rootElement, <Hydrated><div data-tcrn-root="" data-tcrn-theme="light"><Collectibles locale={locale} /></div></Hydrated>, { onRecoverableError: (error) => obs.recoverable.push(String(error && error.message || error)) });
} else {
  createRoot(rootElement).render(<Paper><Roster items={scene === "narrow" ? seven : four} /></Paper>);
}
`;

let story191Bundle;
const story191Evidence = process.env.TCRN_STORY191_EVIDENCE;
async function story191Record(name, data) {
  if (!story191Evidence) return;
  fs.mkdirSync(story191Evidence, { recursive: true });
  fs.writeFileSync(path.join(story191Evidence, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
async function story191Shot(page, name) {
  if (!story191Evidence) return;
  await page.screenshot({ path: path.join(story191Evidence, `${name}.png`), animations: 'disabled', caret: 'hide' });
}
async function story191Page(browser, fixture, { viewport = { width: 1280, height: 720 }, serverHtml = '' } = {}) {
  // The development build, so that React reports every hydration difference it sees.
  story191Bundle ??= (await bundleStory191Fixture({
    stdin: { contents: story191FixtureSource, resolveDir: ROOT, sourcefile: 'story-191-fixture.tsx', loader: 'tsx' },
    bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic', logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"development"' },
  })).outputFiles[0].text;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const lang = fixture.locale ?? 'en';
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>STORY-191 fixture</title><link rel="stylesheet" href="/fonts/fonts.css"></head><body style="margin:0"><div id="root">${serverHtml}</div><script>window.__fixture=${JSON.stringify(fixture)};</script><script src="/fixture.js"></script></body></html>`;
  const fontRoot = path.join(ROOT, 'packages/ui-tokens/fonts');
  await page.route('http://story-191.test/**', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === '/fixture.js') return route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: story191Bundle });
    if (pathname.startsWith('/fonts/')) {
      const file = path.join(fontRoot, path.basename(pathname));
      return fs.existsSync(file) ? route.fulfill({ contentType: file.endsWith('.css') ? 'text/css' : 'font/woff2', body: fs.readFileSync(file) }) : route.fulfill({ status: 404, body: '' });
    }
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  });
  page.on('console', message => { if (['error', 'warning'].includes(message.type())) page.__messages = [...(page.__messages ?? []), `${message.type()}: ${message.text()}`]; });
  await page.goto('http://story-191.test/');
  await page.evaluate(() => document.fonts.ready);
  return page;
}
async function story191Axe(page) {
  await page.addScriptTag({ content: fs.readFileSync(path.join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8') });
  return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
    .violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target.join(' ')) })));
}
// The computed paint of a tab and of what a token resolves to in the same root.
const story191TabReading = () => {
  const scope = document.querySelector('[data-tcrn-root]');
  const resolve = (property, value) => { const probe = document.createElement('span'); probe.style[property] = value; scope.append(probe); const read = getComputedStyle(probe)[property]; probe.remove(); return read; };
  const tab = id => document.querySelector(`[role="tab"][data-tab-id="${id}"]`);
  const paint = element => { const style = getComputedStyle(element), after = getComputedStyle(element, '::after'); return { color: style.color, weight: style.fontWeight, cursor: style.cursor, boxShadow: style.boxShadow, radius: style.borderRadius, underline: after.content === 'none' ? null : { height: after.height, background: after.backgroundColor } }; };
  return {
    tokens: { ink: resolve('color', 'var(--tcrn-color-ink)'), ink2: resolve('color', 'var(--tcrn-color-ink-2)'), ink3: resolve('color', 'var(--tcrn-color-ink-3)'), rule: resolve('backgroundColor', 'var(--tcrn-color-rule)'), ring: resolve('boxShadow', 'var(--tcrn-focus-ring)'), radius: resolve('borderRadius', 'var(--tcrn-radius-sm)') },
    tabs: Object.fromEntries([...document.querySelectorAll('[role="tab"]')].map(element => [element.getAttribute('data-tab-id'), paint(element)])),
    panel: paint(document.querySelector('[role="tabpanel"]')),
    focused: document.activeElement?.getAttribute('data-tab-id') ?? document.activeElement?.getAttribute('role') ?? document.activeElement?.tagName ?? null,
  };
};
const story191Association = () => {
  const list = document.querySelector('[role="tablist"]'), panel = document.querySelector('[role="tabpanel"]');
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  return {
    label: list.getAttribute('aria-label'),
    owned: [...list.children].map(child => child.getAttribute('role')),
    tabs: tabs.map(tab => ({ id: tab.getAttribute('data-tab-id'), selected: tab.getAttribute('aria-selected'), tabindex: tab.getAttribute('tabindex'), controls: tab.getAttribute('aria-controls') === panel.id, disabled: tab.disabled, title: tab.title })),
    panelLabelledBy: document.getElementById(panel.getAttribute('aria-labelledby'))?.getAttribute('data-tab-id') ?? null,
    panelTabindex: panel.getAttribute('tabindex'),
  };
};
const story191NarrowReading = () => {
  const scroller = document.querySelector('.tcrn-tabs__scroller'), box = scroller.getBoundingClientRect(), style = getComputedStyle(scroller);
  const inset = parseFloat(style.paddingLeft);
  const focused = document.activeElement?.closest('[role="tab"]') ?? document.querySelector('[role="tab"][aria-selected="true"]');
  const tab = focused.getBoundingClientRect();
  return {
    viewport: window.innerWidth, documentScrollWidth: document.documentElement.scrollWidth, pageScroll: [window.scrollX, window.scrollY],
    scroller: { clientWidth: scroller.clientWidth, scrollWidth: scroller.scrollWidth, scrollLeft: Math.round(scroller.scrollLeft), overflowX: style.overflowX, scrollbarWidth: style.scrollbarWidth, inset },
    tab: focused.getAttribute('data-tab-id'),
    // The tab and its 4px focus ring inside the scroller's visible box.
    inView: tab.left - inset >= box.left - 0.5 && tab.right + inset <= box.right + 0.5,
    tabEdges: [Math.round(tab.left - box.left), Math.round(box.right - tab.right)],
  };
};

test('STORY-191 Tabs in the light and dark themes: hover, focus ring, disabled tab, keyboard, panel association and axe (TCRN-DS-STORY-191)', async t => {
  const browser = await chromium.launch();
  const readings = {};
  try {
    for (const theme of ['light', 'dark']) {
      const page = await story191Page(browser, { scene: 'roster', theme });
      try {
        const reading = { theme };
        const tab = id => page.locator(`[role="tab"][data-tab-id="${id}"]`);
        await page.mouse.move(0, 0);
        reading.rest = await page.evaluate(story191TabReading);
        await tab('signed').hover();
        reading.hoverSigned = (await page.evaluate(story191TabReading)).tabs.signed;
        await tab('pending').hover();
        reading.hoverDisabled = (await page.evaluate(story191TabReading)).tabs.pending;
        await tab('all').hover();
        reading.hoverSelected = (await page.evaluate(story191TabReading)).tabs.all;
        await page.mouse.move(0, 0);
        await story191Shot(page, `tabs-${theme}-1280-rest`);
        // Keyboard: Tab reaches the one stop, the selected tab, with the component's own ring.
        await page.keyboard.press('Tab');
        reading.focusSelected = await page.evaluate(story191TabReading);
        await story191Shot(page, `tabs-${theme}-1280-focus-tab`);
        const keys = [];
        for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'End', 'Home', 'ArrowLeft', 'ArrowDown', 'ArrowUp']) {
          await page.keyboard.press(key);
          keys.push([key, await page.evaluate(() => document.activeElement?.getAttribute('data-tab-id')), await page.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.getAttribute('data-tab-id'))]);
        }
        reading.keys = keys;
        reading.association = await page.evaluate(story191Association);
        await page.keyboard.press('Tab');
        reading.focusPanel = await page.evaluate(story191TabReading);
        await story191Shot(page, `tabs-${theme}-1280-focus-panel`);
        await expect(tab('pending')).toHaveAccessibleDescription('Invitations are not enabled');
        await expect(tab('pending')).toHaveAccessibleName(/^Invited\s*3$/);
        await expect(page.getByRole('tabpanel')).toHaveAccessibleName(/^Trial\s*4$/);
        reading.description = 'Invitations are not enabled';
        reading.axe = await story191Axe(page);
        reading.messages = page.__messages ?? [];
        readings[theme] = reading;
        t.diagnostic(JSON.stringify({ theme, keys, axe: reading.axe, messages: reading.messages }));
      } finally { await page.context().close(); }
    }
  } finally { await browser.close(); }
  await story191Record('tabs-themes', readings);
  for (const [theme, r] of Object.entries(readings)) {
    const { tokens, tabs } = r.rest;
    for (const id of ['signed', 'trial', 'pending']) assert.equal(tabs[id].color, tokens.ink3, `${theme}: ${id} at rest is ink-3`);
    assert.equal(tabs.all.color, tokens.ink, `${theme}: the selected tab is ink`);
    assert.equal(tabs.all.weight, '600', `${theme}: the selected tab is 600`);
    assert.deepEqual(tabs.all.underline, { height: '1px', background: tokens.rule }, `${theme}: the selected tab's 1px rule-ink underline`);
    assert.equal(r.hoverSigned.color, tokens.ink2, `${theme}: hover lifts an unselected tab to ink-2`);
    assert.equal(r.hoverSigned.boxShadow, 'none', `${theme}: hover adds no fill or line`);
    assert.equal(r.hoverDisabled.color, tokens.ink3, `${theme}: a disabled tab does not react to hover`);
    assert.equal(r.hoverDisabled.cursor, 'not-allowed', `${theme}: the disabled cursor`);
    assert.equal(r.hoverSelected.color, tokens.ink, `${theme}: hover leaves the selected tab ink`);
    assert.equal(r.focusSelected.focused, 'all', `${theme}: Tab reaches the selected tab`);
    assert.equal(r.focusSelected.tabs.all.boxShadow, tokens.ring, `${theme}: the tab's own focus ring`);
    assert.equal(r.focusSelected.tabs.all.radius, tokens.radius, `${theme}: the ring's radius-sm`);
    assert.deepEqual(r.keys, [
      ['ArrowRight', 'signed', 'signed'], ['ArrowRight', 'trial', 'trial'], ['ArrowRight', 'all', 'all'], ['ArrowLeft', 'trial', 'trial'],
      ['End', 'trial', 'trial'], ['Home', 'all', 'all'], ['ArrowLeft', 'trial', 'trial'], ['ArrowDown', 'all', 'all'], ['ArrowUp', 'trial', 'trial'],
    ], `${theme}: arrows wrap and skip the disabled tab, Home and End reach the enabled ends`);
    assert.equal(r.association.label, 'Roster');
    assert.deepEqual(r.association.owned, ['tab', 'tab', 'tab', 'tab'], `${theme}: the tablist owns only tabs`);
    assert.ok(r.association.tabs.every(item => item.controls), `${theme}: every tab controls the panel`);
    assert.equal(r.association.panelLabelledBy, 'trial', `${theme}: the panel is named by the selected tab`);
    assert.deepEqual(r.association.tabs.map(item => item.tabindex), ['-1', '-1', '0', '-1'], `${theme}: one Tab stop`);
    assert.equal(r.association.tabs[3].title, 'Invited — Invitations are not enabled');
    assert.equal(r.focusPanel.focused, 'tabpanel', `${theme}: Tab moves into the panel`);
    assert.equal(r.focusPanel.panel.boxShadow, tokens.ring, `${theme}: the panel's focus ring`);
    assert.deepEqual(r.axe, [], `${theme}: axe WCAG A/AA`);
    assert.deepEqual(r.messages, [], `${theme}: no console errors or warnings`);
  }
});

test('STORY-191 at 390 seven tabs scroll inside the strip, the page does not widen and the focused or selected tab scrolls into view (TCRN-DS-STORY-191)', async t => {
  const browser = await chromium.launch();
  const readings = {};
  try {
    for (const theme of ['light', 'dark']) {
      const page = await story191Page(browser, { scene: 'narrow', theme }, { viewport: { width: 390, height: 700 } });
      try {
        const reading = { theme, initial: await page.evaluate(story191NarrowReading) };
        await story191Shot(page, `tabs-${theme}-390-initial`);
        await page.keyboard.press('Tab');
        await page.keyboard.press('End');
        reading.end = await page.evaluate(story191NarrowReading);
        await story191Shot(page, `tabs-${theme}-390-end`);
        await page.keyboard.press('Home');
        reading.home = await page.evaluate(story191NarrowReading);
        await page.keyboard.press('ArrowLeft');
        reading.wrapped = await page.evaluate(story191NarrowReading);
        reading.axe = await story191Axe(page);
        reading.messages = page.__messages ?? [];
        readings[theme] = reading;
        t.diagnostic(JSON.stringify(reading));
      } finally { await page.context().close(); }
      // A selection on the last tab is in view from the first paint.
      const selectedLast = await story191Page(browser, { scene: 'narrow', theme, selected: 'paused' }, { viewport: { width: 390, height: 700 } });
      try {
        readings[theme].selectedLast = await selectedLast.evaluate(story191NarrowReading);
        await story191Shot(selectedLast, `tabs-${theme}-390-selected-last`);
      } finally { await selectedLast.context().close(); }
    }
  } finally { await browser.close(); }
  await story191Record('tabs-narrow', readings);
  for (const [theme, r] of Object.entries(readings)) {
    for (const [step, reading] of Object.entries({ initial: r.initial, end: r.end, home: r.home, wrapped: r.wrapped, selectedLast: r.selectedLast })) {
      assert.ok(reading.documentScrollWidth <= reading.viewport, `${theme}/${step}: the page does not widen (${reading.documentScrollWidth} > ${reading.viewport})`);
      assert.deepEqual(reading.pageScroll, [0, 0], `${theme}/${step}: the page does not scroll`);
      assert.ok(reading.scroller.scrollWidth > reading.scroller.clientWidth, `${theme}/${step}: the strip overflows its own box`);
      assert.equal(reading.scroller.overflowX, 'auto');
      assert.equal(reading.scroller.scrollbarWidth, 'none', `${theme}/${step}: no visible scrollbar`);
      assert.ok(reading.inView, `${theme}/${step}: ${reading.tab} and its ring are in view ${JSON.stringify(reading.tabEdges)}`);
    }
    assert.equal(r.initial.scroller.scrollLeft, 0);
    assert.equal(r.end.tab, 'paused');
    assert.ok(r.end.scroller.scrollLeft > 0, `${theme}: End scrolled the strip`);
    assert.equal(r.home.tab, 'all');
    assert.equal(r.home.scroller.scrollLeft, 0, `${theme}: Home scrolled back`);
    assert.equal(r.wrapped.tab, 'paused', `${theme}: ArrowLeft wraps to the last tab`);
    assert.equal(r.selectedLast.tab, 'paused');
    assert.ok(r.selectedLast.scroller.scrollLeft > 0, `${theme}: a selected last tab is scrolled into view`);
    assert.deepEqual(r.axe, [], `${theme}: axe WCAG A/AA at 390`);
    assert.deepEqual(r.messages, [], `${theme}: no console errors or warnings`);
  }
});

test('STORY-191 a foil pack and a card in a ProductShell print their defaults in the shell language and hydrate without a difference (TCRN-DS-STORY-191)', async t => {
  const { Collectibles, Hydrated } = await story191ServerComponents();
  const expected = {
    en: { pack: 'Special Pack', tags: ['UR Opal', 'UR Crown'] },
    fr: { pack: 'Pack spécial', tags: ['UR Opale', 'UR Sceau'] },
    ko: { pack: '스페셜 팩', tags: ['UR 오팔', 'UR 별왕관'] },
    ja: { pack: 'スペシャルパック', tags: ['UR オパール', 'UR 星冠印'] },
    'zh-CN': { pack: '特别包', tags: ['UR 蛋白石虹彩', 'UR 星冕秘印'] },
  };
  const browser = await chromium.launch();
  const readings = {};
  try {
    for (const locale of Object.keys(expected)) {
      const serverHtml = story191RenderToString(story191Element(Hydrated, null, story191Element('div', { 'data-tcrn-root': '', 'data-tcrn-theme': 'light' }, story191Element(Collectibles, { locale }))));
      const page = await story191Page(browser, { scene: 'hydrate', locale }, { serverHtml });
      try {
        await page.waitForFunction(() => window.__obs.hydrated);
        await page.waitForTimeout(200);
        const read = html => ({
          pills: [...new Set([...html.matchAll(/letter-spacing="0\.7">([^<]*)<\/text>/g)].map(match => match[1]))],
          tags: [...html.matchAll(/y="431" fill="[^"]*" font-family="IBM Plex Mono, [^"]*" font-size="9\.2" font-weight="700">([^<]*)<\/text>/g)].map(match => match[1]),
        });
        const browserHtml = await page.evaluate(() => document.getElementById('root').innerHTML);
        const text = await page.evaluate(() => document.body.innerText + [...document.querySelectorAll('svg text')].map(node => node.textContent).join(' '));
        readings[locale] = {
          server: read(serverHtml), browser: read(browserHtml),
          hanCount: (text.match(/\p{Script=Han}/gu) ?? []).length,
          recoverable: await page.evaluate(() => window.__obs.recoverable),
          messages: page.__messages ?? [],
        };
        if (locale === 'en' || locale === 'ja') await story191Shot(page, `collectibles-hydrated-${locale}`);
        t.diagnostic(JSON.stringify({ locale, ...readings[locale] }));
      } finally { await page.context().close(); }
    }
  } finally { await browser.close(); }
  await story191Record('collectibles-hydration', readings);
  for (const [locale, r] of Object.entries(readings)) {
    assert.deepEqual(r.server.pills, [expected[locale].pack], `${locale}: server pack name`);
    assert.deepEqual(r.server.tags, expected[locale].tags, `${locale}: server demo tags`);
    assert.deepEqual(r.browser, r.server, `${locale}: the browser keeps what the server rendered`);
    if (['en', 'fr', 'ko'].includes(locale)) assert.equal(r.hanCount, 0, `${locale}: no Chinese in the page`);
    assert.deepEqual(r.recoverable, [], `${locale}: no recoverable hydration error`);
    assert.deepEqual(r.messages, [], `${locale}: no console errors or warnings`);
  }
});
// The fixture's server half: the same ProductShell scene, rendered in Node from the packages' dist output.
async function story191ServerComponents() {
  const ui = await import(new URL('../packages/ui-react/dist/approved.js', import.meta.url).href);
  const Collectibles = ({ locale }) => story191Element(ui.ProductShell, {
    productName: 'Archive', moduleName: 'Cards', brandProductId: 'tms', currentRouteLabel: 'Cards',
    pageHeader: { title: 'Cards' }, currentLocale: locale, locales: [{ locale, nativeName: locale }],
    navGroups: [{ id: 'cards', label: 'Cards', items: [{ id: 'deck', label: 'Deck', href: '#deck', selected: true }] }],
    menuShortcut: false,
  }, story191Element(ui.FoilPack, { rarity: 'ur', size: 'sm', title: 'Collector Foil' }), story191Element(ui.TactileCard, { rarity: 'ur', size: 'sm', title: 'Crimson Opal', edition: 'Vol. I' }));
  // The browser half wraps the scene in a component that only marks the hydration; the server renders the same tree.
  const Hydrated = ({ children }) => children;
  return { Collectibles, Hydrated };
}

// TCRN-DS-STORY-192: the promoted Stepper in a real browser, in the light and dark themes: the ink markers of
// the current, completed and upcoming steps and the line between them; one row above 720px of its own width
// and stacked at 720px or less (a 390px frame, then a 390px viewport); no landmark, a named list and hidden
// step states; axe-core's WCAG A and AA rules. The same dist-only fixture served through request
// interception as STORY-191's. TCRN_STORY192_EVIDENCE names a directory for the readings and screenshots.
const story192FixtureSource = `
import { createRoot } from "react-dom/client";
import { Stepper, tcrnComponentCss } from "./packages/ui-react/dist/approved.js";
import { tcrnTokenCss } from "./packages/ui-tokens/dist/index.js";

const { theme } = window.__fixture;
const style = document.createElement("style");
style.textContent = tcrnTokenCss + tcrnComponentCss;
document.head.append(style);
const steps = (complete) => [
  { id: "details", label: "Fill in details", description: "Basic and contact information" },
  { id: "documents", label: "Upload documents", description: "Both sides of the ID card" },
  { id: "contract", label: "Sign the contract", description: "E-signature, about 5 minutes" },
  { id: "account", label: "Open the account" }
].map((step, index) => (complete.includes(index) ? { ...step, complete: true } : step));
const cases = [["progress", "documents", [0]], ["first", "details", []], ["last", "account", [0, 1, 2]], ["revisit", "details", [1, 2]]];
createRoot(document.getElementById("root")).render(
  <div data-tcrn-root="" data-tcrn-theme={theme} style={{ minHeight: "100vh", padding: "var(--tcrn-space-4)", background: "var(--tcrn-color-bg)" }}>
    <div style={{ display: "grid", gap: "var(--tcrn-space-4)", padding: "var(--tcrn-space-4)", background: "var(--tcrn-color-panel)" }}>
      {cases.map(([name, current, complete]) => <div key={name} data-case={name}><Stepper label="Account setup" locale="en" currentId={current} steps={steps(complete)} /></div>)}
      <div data-case="frame-390" style={{ inlineSize: "100%", maxInlineSize: "390px" }}><Stepper label="Account setup" locale="en" currentId="documents" steps={steps([0])} /></div>
    </div>
  </div>
);
`;

let story192Bundle;
const story192Evidence = process.env.TCRN_STORY192_EVIDENCE;
async function story192Record(name, data) {
  if (!story192Evidence) return;
  fs.mkdirSync(story192Evidence, { recursive: true });
  fs.writeFileSync(path.join(story192Evidence, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
async function story192Shot(page, name) {
  if (!story192Evidence) return;
  await page.screenshot({ path: path.join(story192Evidence, `${name}.png`), animations: 'disabled', caret: 'hide', fullPage: true });
}
async function story192Page(browser, fixture, viewport) {
  story192Bundle ??= (await bundleStory191Fixture({
    stdin: { contents: story192FixtureSource, resolveDir: ROOT, sourcefile: 'story-192-fixture.tsx', loader: 'tsx' },
    bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic', logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"development"' },
  })).outputFiles[0].text;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>STORY-192 fixture</title><link rel="stylesheet" href="/fonts/fonts.css"></head><body style="margin:0"><div id="root"></div><script>window.__fixture=${JSON.stringify(fixture)};</script><script src="/fixture.js"></script></body></html>`;
  const fontRoot = path.join(ROOT, 'packages/ui-tokens/fonts');
  await page.route('http://story-192.test/**', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === '/fixture.js') return route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: story192Bundle });
    if (pathname.startsWith('/fonts/')) {
      const file = path.join(fontRoot, path.basename(pathname));
      return fs.existsSync(file) ? route.fulfill({ contentType: file.endsWith('.css') ? 'text/css' : 'font/woff2', body: fs.readFileSync(file) }) : route.fulfill({ status: 404, body: '' });
    }
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  });
  page.on('console', message => { if (['error', 'warning'].includes(message.type())) page.__messages = [...(page.__messages ?? []), `${message.type()}: ${message.text()}`]; });
  await page.goto('http://story-192.test/');
  await page.locator('[data-case="frame-390"] .tcrn-stepper').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const story192Reading = () => {
  const scope = document.querySelector('[data-tcrn-root]');
  const resolve = (property, value) => { const probe = document.createElement('span'); probe.style[property] = value; scope.append(probe); const read = getComputedStyle(probe)[property]; probe.remove(); return read; };
  const box = element => { const rect = element.getBoundingClientRect(); return { x: Math.round(rect.x * 10) / 10, y: Math.round(rect.y * 10) / 10, width: Math.round(rect.width * 10) / 10, height: Math.round(rect.height * 10) / 10 }; };
  const cases = Object.fromEntries([...document.querySelectorAll('[data-case]')].map(wrapper => {
    const root = wrapper.querySelector('.tcrn-stepper');
    const list = root.querySelector(':scope > ol');
    return [wrapper.getAttribute('data-case'), {
      root: { tag: root.localName, role: root.getAttribute('role'), width: Math.round(root.getBoundingClientRect().width) },
      listName: list.getAttribute('aria-label'),
      steps: [...list.children].map(step => {
        const marker = step.querySelector('.tcrn-stepper__marker'), label = step.querySelector('.tcrn-stepper__label'), hidden = label.querySelector('.tcrn-sr-only');
        const markerStyle = getComputedStyle(marker), labelStyle = getComputedStyle(label), line = getComputedStyle(step, '::after');
        return {
          state: step.getAttribute('data-step-state'), current: step.getAttribute('aria-current'), completeClass: step.classList.contains('tcrn-stepper__step--complete'),
          marker: { ...box(marker), background: markerStyle.backgroundColor, color: markerStyle.color, boxShadow: markerStyle.boxShadow, text: marker.textContent, check: Boolean(marker.querySelector('svg[data-icon-name="check"]')), hidden: marker.getAttribute('aria-hidden') },
          label: { ...box(label), color: labelStyle.color, weight: labelStyle.fontWeight, text: label.textContent },
          hiddenText: hidden ? { text: hidden.textContent, width: hidden.getBoundingClientRect().width, clip: getComputedStyle(hidden).clip } : null,
          line: line.content === 'none' ? null : { background: line.backgroundColor, width: Math.round(parseFloat(line.width) * 10) / 10, height: Math.round(parseFloat(line.height) * 10) / 10 },
        };
      }),
    }];
  }));
  return {
    viewport: window.innerWidth, documentScrollWidth: document.documentElement.scrollWidth, landmarks: document.querySelectorAll('nav, [role="navigation"]').length,
    tokens: { ink: resolve('color', 'var(--tcrn-color-ink)'), ink2: resolve('color', 'var(--tcrn-color-ink-2)'), ink3: resolve('color', 'var(--tcrn-color-ink-3)'), panel: resolve('color', 'var(--tcrn-color-panel)'), rule: resolve('backgroundColor', 'var(--tcrn-color-rule)'), wash: resolve('backgroundColor', 'var(--tcrn-color-wash)'), panelBg: resolve('backgroundColor', 'var(--tcrn-color-panel)'), line2: resolve('backgroundColor', 'var(--tcrn-color-line-2)'), ring: resolve('boxShadow', 'inset 0 0 0 1px var(--tcrn-color-line-ctl)') },
    cases,
  };
};
const story192Layout = steps => {
  const same = values => values.every(value => Math.abs(value - values[0]) <= 0.5);
  const rising = values => values.every((value, index) => index === 0 || value > values[index - 1]);
  const markers = steps.map(step => step.marker);
  if (same(markers.map(marker => marker.y)) && rising(markers.map(marker => marker.x)) && steps.every(step => step.label.y > step.marker.y)) return 'row';
  if (same(markers.map(marker => marker.x)) && rising(markers.map(marker => marker.y)) && steps.every(step => step.label.x > step.marker.x)) return 'stacked';
  return 'neither';
};

// A 1px line along the row, or down the stack.
const expectedLine = (r, name, line) => (r.viewport === 1280 && name !== 'frame-390' ? line.height === 1 && line.width > 0 : line.width === 1 && line.height > 0);

test('STORY-192 Stepper in the light and dark themes: ink markers, a row above 720px of its own width and stacked below, a named list with hidden step states, and axe (TCRN-DS-STORY-192)', async t => {
  const browser = await chromium.launch();
  const readings = {};
  try {
    for (const theme of ['light', 'dark']) for (const width of [1280, 390]) {
      const page = await story192Page(browser, { theme }, { width, height: 900 });
      try {
        const reading = await page.evaluate(story192Reading);
        await expect(page.getByRole('list', { name: 'Account setup' })).toHaveCount(5);
        reading.axe = await story191Axe(page);
        reading.messages = page.__messages ?? [];
        await story192Shot(page, `stepper-${theme}-${width}`);
        readings[`${theme}-${width}`] = reading;
        t.diagnostic(JSON.stringify({ theme, width, layouts: Object.fromEntries(Object.entries(reading.cases).map(([name, item]) => [name, story192Layout(item.steps)])), axe: reading.axe, messages: reading.messages }));
      } finally { await page.context().close(); }
    }
  } finally { await browser.close(); }
  await story192Record('stepper-themes', readings);
  for (const [key, r] of Object.entries(readings)) {
    const { tokens } = r;
    assert.equal(r.landmarks, 0, `${key}: no navigation landmark`);
    assert.ok(r.documentScrollWidth <= r.viewport, `${key}: the page does not widen`);
    for (const [name, item] of Object.entries(r.cases)) {
      assert.equal(item.root.tag, 'div', `${key}/${name}: the root is a div`);
      assert.equal(item.root.role, null);
      assert.equal(item.listName, 'Account setup', `${key}/${name}: the list carries the name`);
      const expected = r.viewport === 1280 && name !== 'frame-390' ? 'row' : 'stacked';
      assert.equal(story192Layout(item.steps), expected, `${key}/${name}: ${expected} at ${item.root.width}px`);
      for (const step of item.steps) {
        assert.equal(step.marker.hidden, 'true');
        assert.equal(step.marker.width, 20, `${key}/${name}: the marker is 20px`);
        if (step.state === 'current') {
          assert.equal(step.current, 'step');
          assert.equal(step.marker.background, tokens.rule, `${key}/${name}: the current marker is solid rule ink`);
          assert.equal(step.marker.color, tokens.panel, `${key}/${name}: its number is panel-coloured`);
          assert.equal(step.marker.boxShadow, 'none');
          assert.equal(step.label.color, tokens.ink);
          assert.equal(step.label.weight, '600');
          assert.equal(step.hiddenText, null, `${key}/${name}: aria-current says it`);
        } else if (step.state === 'complete') {
          assert.equal(step.marker.background, tokens.wash, `${key}/${name}: a completed marker is wash`);
          assert.equal(step.marker.check, true, `${key}/${name}: with a check`);
          assert.equal(step.marker.color, tokens.ink2);
          assert.equal(step.label.color, tokens.ink2);
          assert.equal(step.hiddenText?.text, ', completed');
        } else {
          assert.equal(step.marker.background, tokens.panelBg, `${key}/${name}: an upcoming marker is panel`);
          assert.equal(step.marker.boxShadow, tokens.ring, `${key}/${name}: with a thin line-ctl ring`);
          assert.equal(step.marker.color, tokens.ink3);
          assert.equal(step.label.color, tokens.ink3);
          assert.equal(step.label.weight, '500');
          assert.equal(step.hiddenText?.text, ', not started');
        }
        if (step.hiddenText) assert.ok(step.hiddenText.width <= 1, `${key}/${name}: the step state is hidden text`);
      }
      // The line after a completed step is rule ink, the others line-2; none after the last step.
      item.steps.forEach((step, index) => {
        if (index === item.steps.length - 1) assert.equal(step.line, null, `${key}/${name}: no line after the last step`);
        else {
          assert.equal(step.line.background, step.completeClass ? tokens.rule : tokens.line2, `${key}/${name}: line after step ${index + 1}`);
          assert.equal(expectedLine(r, name, step.line), true, `${key}/${name}: the line after step ${index + 1} runs ${JSON.stringify(step.line)}`);
        }
      });
    }
    // Going back: the reader is on step 1 again, steps 2 and 3 stay completed.
    assert.deepEqual(r.cases.revisit.steps.map(step => step.state), ['current', 'complete', 'complete', 'upcoming']);
    assert.deepEqual(r.cases.progress.steps.map(step => step.state), ['complete', 'current', 'upcoming', 'upcoming']);
    assert.deepEqual(r.axe, [], `${key}: axe WCAG A/AA`);
    assert.deepEqual(r.messages, [], `${key}: no console errors or warnings`);
  }
});

// TCRN-DS-EPIC-063 (TCRN-DS-STORY-196, 197, 198): the feedback components on scenes built only from the
// packages' dist output and the vendored fonts. As STORY-200's fixture, the page is served through
// request interception, so no server listens and no port is opened. TCRN_FEEDBACK_EVIDENCE names a
// directory for the readings and screenshots; node --test-name-pattern selects one story's tests.
import { createRequire } from 'node:module';
import { build as bundleFeedbackFixture } from 'esbuild';

const feedbackFixtureSource = `
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Avatar, Button, Dialog, InlineAlert, Skeleton, Text, ToastRegion, tcrnComponentCss, useToastQueue } from "./packages/ui-react/dist/approved.js";
import { tcrnTokenCss } from "./packages/ui-tokens/dist/index.js";

const { scene, theme } = window.__fixture;
const style = document.createElement("style");
style.textContent = tcrnTokenCss + tcrnComponentCss;
document.head.append(style);
const control = (window.__control = {});

// Painted with one colour token, to read the value a component should resolve in this theme.
const Probe = ({ name, color }) => <div data-probe={name} style={{ background: "var(--tcrn-color-" + color + ")", inlineSize: 8, blockSize: 8 }} />;

function SkeletonScene() {
  const [run, setRun] = useState(0);
  control.remount = () => setRun((value) => value + 1);
  return (
    <div data-tcrn-root="" data-tcrn-theme={theme} data-scene-ready="" style={{ padding: 16 }}>
      <Probe name="line-2" color="line-2" />
      <div data-panel="" style={{ display: "grid", gap: 16, padding: 16, background: "var(--tcrn-color-panel)" }}>
        <Skeleton data-case="text-1" variant="text" />
        <Skeleton data-case="text-3" variant="text" lines={3} />
        <Skeleton data-case="text-5" variant="text" lines={5} />
        <Skeleton data-case="rect" />
        <div style={{ blockSize: 120 }}><Skeleton data-case="rect-120" /></div>
        <Skeleton data-case="rect-3" lines={3} />
        {["sm", "md", "lg"].map((size) => (
          <div key={size} style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Skeleton data-case={"circle-" + size} variant="circular" size={size} />
            <Avatar data-case={"avatar-" + size} name="Lin Wei" size={size} />
          </div>
        ))}
        <div data-case="row" style={{ display: "flex", gap: 8, alignItems: "center", inlineSize: 200 }}>
          <Skeleton data-case="row-circle" variant="circular" />
          <Skeleton data-case="row-text" variant="text" lines={2} />
        </div>
        <section data-case="region" aria-busy="true" aria-label="Customers">
          <Skeleton key={run} variant="text" lines={3} label="Loading customers…" />
        </section>
      </div>
    </div>
  );
}

const LONG_TITLE = "The import finished, but 3 rows were skipped because a field had the wrong format and need fixing first";
const LONG_BODY = "Rows 12, 57 and 203 have a phone number that is not 11 digits. Request ID req_01HZX8Q7M3K5TQ9V2B6N4W8YJD-import-batch-20261205-142233; the failed rows are listed at https://example.com/imports/req_01HZX8Q7M3K5TQ9V2B6N4W8YJD/errors.csv";
const MESSAGE = "Two contracts expire this week. Renew them before Friday.";

function AlertScene() {
  const [inserted, setInserted] = useState(false);
  control.insertAlert = () => setInserted(true);
  const action = (label) => <Button size="sm">{label}</Button>;
  const two = <>{action("Download failed rows")}{action("Import again")}</>;
  return (
    <div data-tcrn-root="" data-tcrn-theme={theme} data-scene-ready="" style={{ padding: 16, display: "grid", gap: 16 }}>
      <div><Button data-case="before">Before</Button></div>
      {inserted ? <InlineAlert data-case="inserted" tone="danger" title="Save failed" actions={action("Retry")}>The network dropped.</InlineAlert> : null}
      <InlineAlert data-case="plain" tone="warning">{MESSAGE}</InlineAlert>
      <InlineAlert data-case="both" tone="warning" title="Contracts expiring" actions={action("Renew contracts")}>{MESSAGE}</InlineAlert>
      <div data-case="probe-box"><InlineAlert data-case="probe" tone="warning" title="Contracts expiring" actions={action("Renew contracts")}>{MESSAGE}</InlineAlert></div>
      <InlineAlert data-case="long" tone="warning" title={LONG_TITLE} actions={two}>{LONG_BODY}</InlineAlert>
      <div style={{ inlineSize: "min(390px, 100%)" }}><InlineAlert data-case="narrow" tone="warning" title={LONG_TITLE} actions={two}>{LONG_BODY}</InlineAlert></div>
      <InlineAlert data-case="long-plain" tone="warning">{LONG_BODY}</InlineAlert>
      {["neutral", "positive", "warning", "danger", "accent"].map((tone) => (
        <div key={tone} data-tone-set={tone} style={{ display: "grid", gap: 8 }}>
          <InlineAlert tone={tone}>{"Body " + tone + "."}</InlineAlert>
          <InlineAlert tone={tone} title={"Title " + tone}>{"Body " + tone + "."}</InlineAlert>
          <InlineAlert tone={tone} actions={action("Act " + tone)}>{"Body " + tone + "."}</InlineAlert>
          <InlineAlert tone={tone} title={"Title " + tone} actions={action("Act " + tone)}>{"Body " + tone + "."}</InlineAlert>
        </div>
      ))}
    </div>
  );
}

// A page of text under the corner, one ToastRegion and a Dialog; the test drives the queue.
function ToastScene() {
  const toasts = useToastQueue();
  const [dialog, setDialog] = useState(false);
  control.queue = toasts;
  control.openDialog = () => setDialog(true);
  return (
    <div data-tcrn-root="" data-tcrn-theme={theme} data-scene-ready="" style={{ padding: 16, display: "grid", gap: 16 }}>
      <Probe name="panel" color="panel" />
      <Probe name="ok-bg" color="ok-bg" />
      <Probe name="warn-bg" color="warn-bg" />
      <Probe name="bad-bg" color="bad-bg" />
      <div><Button data-case="before">Before</Button></div>
      {Array.from({ length: 12 }, (_, index) => <Text key={index}>{LONG_BODY} {MESSAGE}</Text>)}
      <Dialog title="Broadcast policy" open={dialog} onOpenChange={setDialog} closeLabel="Close">
        <div className="tcrn-dialog__body"><Text>Changes reach every stream at once.</Text><Button data-case="in-dialog">Apply</Button></div>
      </Dialog>
      <ToastRegion queue={toasts} label="Notifications" dismissLabel="Dismiss notification" />
    </div>
  );
}

const Scene = { skeleton: SkeletonScene, alert: AlertScene, toast: ToastScene }[scene];
createRoot(document.getElementById("root")).render(<Scene />);
`;

let feedbackScript;
const feedbackRequire = createRequire(import.meta.url);
const feedbackEvidence = process.env.TCRN_FEEDBACK_EVIDENCE;
async function feedbackRecord(name, data) {
  if (!feedbackEvidence) return;
  fs.mkdirSync(feedbackEvidence, { recursive: true });
  fs.writeFileSync(path.join(feedbackEvidence, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
async function feedbackShot(page, name) {
  if (!feedbackEvidence) return;
  fs.mkdirSync(feedbackEvidence, { recursive: true });
  // Settled frames: finite transitions run to their end and the infinite pulse is cancelled.
  await page.screenshot({ path: path.join(feedbackEvidence, `${name}.png`), fullPage: true, animations: 'disabled', caret: 'hide' });
}
async function feedbackPage(browser, fixture, { viewport = { width: 1440, height: 900 }, reducedMotion = 'no-preference', forcedColors = 'none', clock = false } = {}) {
  feedbackScript ??= (await bundleFeedbackFixture({
    stdin: { contents: feedbackFixtureSource, resolveDir: ROOT, sourcefile: 'feedback-fixture.tsx', loader: 'tsx' },
    bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic', logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
  })).outputFiles[0].text;
  const context = await browser.newContext({ viewport, reducedMotion, forcedColors });
  const page = await context.newPage();
  if (clock) await page.clock.install();
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Feedback fixture</title><link rel="stylesheet" href="/fonts/fonts.css"></head><body><div id="root"></div><script>window.__fixture=${JSON.stringify(fixture)};</script><script src="/fixture.js"></script></body></html>`;
  const fontRoot = path.join(ROOT, 'packages/ui-tokens/fonts');
  await page.route('http://feedback.test/**', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === '/fixture.js') return route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: feedbackScript });
    if (pathname.startsWith('/fonts/')) {
      const file = path.join(fontRoot, path.basename(pathname));
      return fs.existsSync(file) ? route.fulfill({ path: file, contentType: file.endsWith('.css') ? 'text/css' : 'font/woff2' }) : route.fulfill({ status: 404, body: '' });
    }
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  });
  await page.goto('http://feedback.test/');
  await page.locator('[data-scene-ready]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}
// axe-core's WCAG 2.0, 2.1 and 2.2 A and AA rules on the scene root; returns the violations.
async function feedbackAxe(page, selector = '[data-scene-ready]') {
  await page.addScriptTag({ path: feedbackRequire.resolve('axe-core/axe.min.js') });
  return page.evaluate(async selector => {
    const result = await window.axe.run(document.querySelector(selector), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
    return result.violations.map(violation => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.map(node => node.target.join(' ')) }));
  }, selector);
}

const feedbackSkeletonReading = () => {
  const box = selector => {
    const element = document.querySelector(selector), rect = element.getBoundingClientRect(), style = getComputedStyle(element);
    return {
      width: rect.width, height: rect.height, marginTop: style.marginTop, marginBottom: style.marginBottom, radius: style.borderTopLeftRadius,
      background: style.backgroundColor, animation: [style.animationName, style.animationDuration, style.animationIterationCount, style.animationDirection, style.animationTimingFunction].join(' '),
    };
  };
  const lines = selector => [...document.querySelectorAll(`${selector} > .tcrn-skeleton`)].map(element => { const rect = element.getBoundingClientRect(); return { width: rect.width, height: rect.height, background: getComputedStyle(element).backgroundColor }; });
  const keyframes = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]).find(rule => rule instanceof CSSKeyframesRule && rule.name === 'tcrn-skeleton-pulse');
  return {
    line2: getComputedStyle(document.querySelector('[data-probe="line-2"]')).backgroundColor,
    panel: document.querySelector('[data-panel]').getBoundingClientRect().width,
    text1: box('[data-case="text-1"]'), text3: box('[data-case="text-3"]'), text3Lines: lines('[data-case="text-3"]'), text5: box('[data-case="text-5"]'),
    rect: box('[data-case="rect"]'), rect120: box('[data-case="rect-120"]'), rect3: box('[data-case="rect-3"]'), rect3Lines: lines('[data-case="rect-3"]'),
    circles: Object.fromEntries(['sm', 'md', 'lg'].map(size => [size, { skeleton: box(`[data-case="circle-${size}"]`), avatar: box(`[data-case="avatar-${size}"]`) }])),
    row: { circle: box('[data-case="row-circle"]'), text: box('[data-case="row-text"]') },
    keyframes: keyframes ? [...keyframes.cssRules].map(frame => ({ key: frame.keyText, properties: [...frame.style] })) : null,
    hidden: [...document.querySelectorAll('.tcrn-skeleton, .tcrn-skeleton-group')].every(element => element.closest('[aria-hidden="true"]') !== null),
    focusable: document.querySelectorAll('[data-panel] :is(a, button, input, select, textarea, [tabindex])').length,
  };
};
// The pulse's opacity at five points of its timeline, read through the Web Animations API.
const feedbackPulseOpacity = () => {
  const element = document.querySelector('[data-case="rect"]');
  const [animation] = element.getAnimations();
  if (!animation) return null;
  animation.pause();
  return [0, 450, 900, 1350, 1800].map(time => { animation.currentTime = time; return Number(getComputedStyle(element).opacity).toFixed(3); });
};

test('STORY-196: Skeleton text lines, rectangles and circles keep their sizes in both themes, breathe in opacity only, stand still under reduced motion and give one busy label to screen readers (TCRN-DS-STORY-196)', async t => {
  const browser = await chromium.launch();
  const readings = {};
  try {
    for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
      const page = await feedbackPage(browser, { scene: 'skeleton', theme }, { viewport: { width, height: 1100 } });
      try {
        const key = `${theme}-${width}`;
        const status = page.locator('[data-case="region"] [role="status"]');
        await expect(status).toHaveText('Loading customers…');
        readings[key] = { ...await page.evaluate(feedbackSkeletonReading), pulse: await page.evaluate(feedbackPulseOpacity), aria: await page.locator('[data-case="region"]').ariaSnapshot(), axe: await feedbackAxe(page) };
        await feedbackShot(page, `skeleton-${key}`);
        t.diagnostic(JSON.stringify({ key, axe: readings[key].axe, aria: readings[key].aria, pulse: readings[key].pulse }));
      } finally { await page.context().close(); }
    }
    const still = await feedbackPage(browser, { scene: 'skeleton', theme: 'light' }, { reducedMotion: 'reduce' });
    try {
      readings.reduced = await still.evaluate(() => {
        const element = document.querySelector('[data-case="rect"]'), style = getComputedStyle(element);
        return { animationName: style.animationName, opacity: style.opacity, animations: element.getAnimations().length };
      });
      await feedbackShot(still, 'skeleton-reduced-motion-light-1440');
    } finally { await still.context().close(); }
    const forced = await feedbackPage(browser, { scene: 'skeleton', theme: 'light' }, { forcedColors: 'active' });
    try {
      readings.forced = await forced.evaluate(() => {
        const style = getComputedStyle(document.querySelector('[data-case="rect"]'));
        return { background: style.backgroundColor, adjust: style.forcedColorAdjust };
      });
      await feedbackShot(forced, 'skeleton-forced-colors-light-1440');
    } finally { await forced.context().close(); }
    // The label reaches the empty status 100 ms after a mount, on the page's own clock.
    const timed = await feedbackPage(browser, { scene: 'skeleton', theme: 'light' }, { clock: true });
    try {
      const status = timed.locator('[data-case="region"] [role="status"]');
      await expect(status).toHaveText('Loading customers…');
      await timed.clock.pauseAt(await timed.evaluate(() => Date.now() + 1000));
      await timed.evaluate(() => window.__control.remount());
      await expect(status).toHaveText('');
      await timed.clock.runFor(99);
      const at99 = await status.textContent();
      await timed.clock.runFor(1);
      readings.label = { at99, at100: await status.textContent(), statuses: await timed.locator('[role="status"]').count() };
    } finally { await timed.context().close(); }
  } finally { await browser.close(); }
  await feedbackRecord('skeleton', readings);
  for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
    const key = `${theme}-${width}`, r = readings[key];
    assert.deepEqual(r.axe, [], `${key}: axe`);
    assert.notEqual(r.line2, 'rgba(0, 0, 0, 0)', `${key}: line-2 paints`);
    // A text line is one 20px body line: a 12px bar with 4px above and below, radius check (4px).
    assert.deepEqual([r.text1.height, r.text1.marginTop, r.text1.marginBottom, r.text1.radius], [12, '4px', '4px', '4px'], `${key}: text line`);
    assert.deepEqual([r.text3.height, r.text5.height], [60, 100], `${key}: 3 and 5 lines`);
    assert.equal(r.text3Lines.length, 3);
    assert.ok(r.text3Lines.every(line => line.height === 12 && line.background === r.line2), `${key}: each line`);
    assert.ok(Math.abs(r.text3Lines[2].width - 0.6 * r.text3Lines[0].width) < 0.5, `${key}: the last line ends at 60%`);
    // A rectangle fills the panel's width, is one control high, or fills a parent that gives a height.
    assert.deepEqual([r.rect.width, r.rect.height, r.rect.radius], [r.panel - 32, 32, '8px'], `${key}: rectangle`);
    assert.equal(r.rect120.height, 120, `${key}: a parent's height`);
    assert.equal(r.rect3.height, 3 * 32 + 2 * 8, `${key}: three rectangles 8px apart`);
    assert.ok(r.rect3Lines.every(line => line.height === 32), `${key}: each rectangle`);
    for (const [size, px] of [['sm', 28], ['md', 32], ['lg', 40]]) {
      const { skeleton, avatar } = r.circles[size];
      assert.deepEqual([skeleton.width, skeleton.height, skeleton.radius], [px, px, '999px'], `${key}: circle ${size}`);
      assert.deepEqual([avatar.width, avatar.height], [px, px], `${key}: Avatar ${size}`);
    }
    assert.deepEqual([r.row.circle.width, r.row.text.width], [32, 200 - 32 - 8], `${key}: the circle keeps its size and the text bars shrink`);
    for (const shape of [r.text1, r.rect, r.rect120, r.circles.md.skeleton]) {
      assert.equal(shape.background, r.line2, `${key}: line-2 fill`);
      assert.equal(shape.animation, 'tcrn-skeleton-pulse 0.9s infinite alternate linear', `${key}: pulse`);
    }
    assert.deepEqual(r.keyframes, [{ key: '0%', properties: ['opacity'] }, { key: '100%', properties: ['opacity'] }], `${key}: opacity only`);
    assert.deepEqual(r.pulse, ['1.000', '0.750', '0.500', '0.750', '1.000'], `${key}: one breath takes 1.8s`);
    assert.equal(r.hidden, true, `${key}: every shape is aria-hidden`);
    assert.equal(r.focusable, 0, `${key}: nothing takes focus`);
    assert.match(r.aria, /^- region "Customers"(?: \[[^\]]*\])?:\n  - status: Loading customers…$/, `${key}: the region holds one status and no shapes`);
  }
  assert.notEqual(readings['light-1440'].line2, readings['dark-1440'].line2, 'line-2 follows the theme');
  assert.deepEqual(readings.reduced, { animationName: 'none', opacity: '1', animations: 0 }, 'reduced motion: no pulse, full opacity');
  assert.equal(readings.forced.adjust, 'none');
  assert.notEqual(readings.forced.background, 'rgba(0, 0, 0, 0)', 'forced colors: the shapes keep a system grey');
  assert.deepEqual(readings.label, { at99: '', at100: 'Loading customers…', statuses: 1 }, 'the label is written 100ms after mount');
});

const feedbackAlertReading = () => {
  const box = element => element ? (({ left, top, right, bottom, width, height }) => ({ left, top, right, bottom, width, height }))(element.getBoundingClientRect()) : null;
  const read = alert => {
    const style = getComputedStyle(alert);
    const content = alert.querySelector('.tcrn-inline-alert__content'), actions = alert.querySelector('.tcrn-inline-alert__actions');
    const title = alert.querySelector('.tcrn-inline-alert__title'), body = alert.querySelector('.tcrn-inline-alert__body');
    const font = element => { const s = getComputedStyle(element); return { color: s.color, weight: s.fontWeight, size: s.fontSize, line: s.lineHeight, margin: s.margin }; };
    return {
      classes: alert.className, role: alert.getAttribute('role'), titleAttribute: alert.getAttribute('title'),
      box: box(alert), padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft],
      display: style.display, alignItems: style.alignItems, flexWrap: style.flexWrap, gap: style.gap, overflowWrap: style.overflowWrap,
      background: style.backgroundColor, color: style.color,
      content: box(content), actions: box(actions), title: title ? { ...box(title), ...font(title) } : null, body: body ? { ...box(body), color: getComputedStyle(body).color } : null,
      buttons: actions ? [...actions.querySelectorAll('button')].map(box) : [],
      overflow: alert.scrollWidth > alert.clientWidth || (body ? body.scrollWidth > body.clientWidth : false),
      nestedLive: alert.querySelectorAll('[role="status"], [role="alert"], [aria-live]').length,
    };
  };
  const one = name => read(document.querySelector(`[data-case="${name}"]`));
  return {
    plain: one('plain'), both: one('both'), long: one('long'), narrow: one('narrow'), longPlain: one('long-plain'),
    tones: Object.fromEntries([...document.querySelectorAll('[data-tone-set]')].map(set => [set.getAttribute('data-tone-set'), [...set.querySelectorAll('.tcrn-inline-alert')].map(read)])),
  };
};
// The probe alert in a box exactly wide enough for 240px of content, 12px of gap and its actions, then 1px less.
const feedbackAlertThreshold = async page => {
  const actions = await page.evaluate(() => document.querySelector('[data-case="probe"] .tcrn-inline-alert__actions').getBoundingClientRect().width);
  const at = async width => page.evaluate(width => {
    const holder = document.querySelector('[data-case="probe-box"]');
    holder.style.inlineSize = `${width}px`;
    const content = document.querySelector('[data-case="probe"] .tcrn-inline-alert__content').getBoundingClientRect();
    const actions = document.querySelector('[data-case="probe"] .tcrn-inline-alert__actions').getBoundingClientRect();
    return { width, contentWidth: content.width, sameRow: actions.top < content.bottom, actionsLeft: actions.left, contentLeft: content.left };
  }, width);
  const fits = 12 + 240 + 12 + actions + 12;
  return { actionsWidth: actions, fit: await at(fits + 0.5), wrap: await at(fits - 0.5) };
};

test('STORY-197: InlineAlert keeps its old box without title or actions, puts the actions right of the content and under it below 240px, wraps long strings, and keeps one live region in five tones and both themes (TCRN-DS-STORY-197)', async t => {
  const browser = await chromium.launch();
  const readings = {};
  try {
    for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
      const page = await feedbackPage(browser, { scene: 'alert', theme }, { viewport: { width, height: 1400 } });
      try {
        const key = `${theme}-${width}`;
        readings[key] = { ...await page.evaluate(feedbackAlertReading), aria: await page.locator('[data-case="both"]').ariaSnapshot(), axe: await feedbackAxe(page) };
        if (width === 1440) readings[key].threshold = await feedbackAlertThreshold(page);
        await feedbackShot(page, `inline-alert-${key}`);
        t.diagnostic(JSON.stringify({ key, axe: readings[key].axe, aria: readings[key].aria, threshold: readings[key].threshold }));
      } finally { await page.context().close(); }
    }
    // An alert that appears does not move focus; its actions follow in the Tab order.
    const keys = await feedbackPage(browser, { scene: 'alert', theme: 'light' });
    try {
      await keys.locator('[data-case="before"]').focus();
      await keys.evaluate(() => window.__control.insertAlert());
      await keys.locator('[data-case="inserted"]').waitFor();
      const afterInsert = await keys.evaluate(() => document.activeElement?.getAttribute('data-case') ?? document.activeElement?.tagName);
      await keys.keyboard.press('Tab');
      const afterTab = await keys.evaluate(() => ({ text: document.activeElement?.textContent, inAlert: document.activeElement?.closest('[data-case]')?.getAttribute('data-case') ?? null }));
      readings.focus = { afterInsert, afterTab, insertedRole: await keys.locator('[data-case="inserted"]').getAttribute('role') };
    } finally { await keys.context().close(); }
  } finally { await browser.close(); }
  await feedbackRecord('inline-alert', readings);
  for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
    const key = `${theme}-${width}`, r = readings[key];
    assert.deepEqual(r.axe, [], `${key}: axe`);
    // Without title and actions: the 4.3.0 box, a top-aligned row with an 8px gap and 8/12 insets.
    assert.equal(r.plain.classes, 'tcrn-inline-alert tcrn-inline-alert--warning', `${key}: plain classes`);
    assert.deepEqual([r.plain.display, r.plain.alignItems, r.plain.flexWrap, r.plain.gap], ['flex', 'flex-start', 'nowrap', '8px'], `${key}: plain layout`);
    assert.deepEqual(r.plain.padding, ['8px', '12px', '8px', '12px'], `${key}: plain insets`);
    assert.equal(r.plain.content, null);
    assert.equal(r.plain.overflowWrap, 'anywhere');
    // Title and actions: one live region holding a 13/20 title at 600 in the alert's ink, 2px above the message.
    const both = r.both;
    assert.equal(both.classes, 'tcrn-inline-alert tcrn-inline-alert--warning tcrn-inline-alert--structured', `${key}: structured`);
    assert.equal(both.titleAttribute, null, `${key}: no tooltip attribute`);
    assert.equal(both.nestedLive, 0, `${key}: no live region inside`);
    assert.deepEqual([both.title.size, both.title.line, both.title.weight, both.title.margin], ['13px', '20px', '600', '0px'], `${key}: title type`);
    assert.equal(both.title.color, both.color, `${key}: title in the alert's ink`);
    assert.equal(both.body.color, both.color, `${key}: message in the alert's ink`);
    assert.equal(Math.round(both.body.top - both.title.bottom), 2, `${key}: title to message`);
    assert.equal(both.buttons[0].height, 28, `${key}: Button size sm`);
    assert.match(r.aria, /^- status:\n(?:  - .*\n)*  - paragraph: Contracts expiring\n(?:  - .*\n)*  - button "Renew contracts"$/, `${key}: title, message and action in one status`);
    if (width === 1440) {
      assert.ok(Math.abs(both.actions.left - both.content.right - 12) < 0.5, `${key}: 12px between content and actions`);
      assert.ok(Math.abs(both.box.right - 12 - both.actions.right) < 0.5, `${key}: actions at the end inset`);
      assert.ok(Math.abs((both.actions.top + both.actions.bottom) / 2 - (both.content.top + both.content.bottom) / 2) < 0.5, `${key}: actions centred on the content`);
      assert.ok(r.long.actions.top < r.long.content.bottom, `${key}: long text, actions stay on the right`);
      assert.ok(Math.abs(r.long.buttons[1].left - r.long.buttons[0].right - 8) < 0.5, `${key}: 8px between actions`);
      const { fit, wrap } = r.threshold;
      assert.ok(fit.sameRow && fit.contentWidth >= 240, `${key}: at 240px of content the actions stay on the row ${JSON.stringify(fit)}`);
      assert.ok(!wrap.sameRow && Math.abs(wrap.actionsLeft - wrap.contentLeft) < 0.5, `${key}: below 240px the actions move under the content, aligned to its start ${JSON.stringify(wrap)}`);
    }
    // In a 390px container the actions sit under the content, aligned to its start, 8px below.
    assert.ok(r.narrow.actions.top >= r.narrow.content.bottom, `${key}: narrow, actions below`);
    assert.ok(Math.abs(r.narrow.actions.top - r.narrow.content.bottom - 8) < 0.5, `${key}: narrow, 8px row gap`);
    assert.ok(Math.abs(r.narrow.actions.left - r.narrow.content.left) < 0.5, `${key}: narrow, actions at the start`);
    for (const name of ['long', 'narrow', 'longPlain']) assert.equal(r[name].overflow, false, `${key}: ${name} does not overflow`);
    for (const [tone, alerts] of Object.entries(r.tones)) {
      assert.equal(alerts.length, 4);
      for (const alert of alerts) {
        assert.equal(alert.role, tone === 'danger' ? 'alert' : 'status', `${key}: ${tone} role`);
        assert.equal(alert.background, alerts[0].background, `${key}: ${tone} fill`);
        assert.equal(alert.color, alerts[0].color, `${key}: ${tone} ink`);
        if (alert.title) assert.equal(alert.title.color, alert.color, `${key}: ${tone} title ink`);
      }
      assert.deepEqual(alerts.map(alert => alert.classes.includes('--structured')), [false, true, true, true], `${key}: ${tone} structure`);
    }
  }
  assert.deepEqual(readings.focus, { afterInsert: 'before', afterTab: { text: 'Retry', inAlert: 'inserted' }, insertedRole: 'alert' }, 'focus stays, then Tab reaches the action');
});

// TCRN-DS-STORY-195: the DetailDrawer and ActionDrawer modal panels in a real browser — a right-side
// panel over a dark (stage-bg 32%) scrim that rises from the bottom below 720px, focus entry and
// return, Escape, background inertness, and a Menu opened inside painted above the panel. As the
// STORY-200 fixture, the module is built only from the packages' dist output and served through
// request interception, so no server listens and no port is opened. TCRN_STORY195_EVIDENCE names a
// directory for the readings and screenshots.
const story195FixtureSource = `
import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ActionDrawer, Button, DetailDrawer, Input, KeyValueList, Menu, Text, tcrnComponentCss } from "./packages/ui-react/dist/approved.js";
import { tcrnTokenCss } from "./packages/ui-tokens/dist/index.js";

const { scene } = window.__fixture;
const style = document.createElement("style");
style.textContent = tcrnTokenCss + tcrnComponentCss;
document.head.append(style);
document.body.setAttribute("data-tcrn-root", "");

function DetailScene() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  return (
    <div data-page="">
      <button type="button" data-outside="">Outside</button>
      <Button ref={triggerRef} onClick={() => setOpen(true)}>View record</Button>
      <DetailDrawer open={open} onOpenChange={setOpen} triggerRef={triggerRef} title="North Star Logistics" subtitle="CUS-2026-0412" closeLabel="Close"
        actions={<Button variant="secondary" onClick={() => setOpen(false)}>Close</Button>}>
        <button ref={menuRef} type="button" data-menu-trigger="" onClick={() => setMenuOpen(true)}>Actions</button>
        <Menu label="Row actions" open={menuOpen} triggerRef={menuRef} onOpenChange={setMenuOpen} items={[{ id: "rename", label: "Rename" }, { id: "delete", label: "Delete", tone: "danger" }]} />
        <KeyValueList items={[{ key: "owner", label: "Owner", value: "Lin Wei" }, { key: "phone", label: "Phone", value: "138 0013 8000" }]} />
      </DetailDrawer>
    </div>
  );
}

function ActionScene() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  return (
    <div data-page="">
      <Button ref={triggerRef} onClick={() => setOpen(true)}>Edit customer</Button>
      <ActionDrawer open={open} onOpenChange={setOpen} triggerRef={triggerRef} title="Edit customer" closeLabel="Close"
        actions={<><Button variant="quiet" onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => setOpen(false)}>Save</Button></>}>
        <label style={{ display: "grid", gap: "var(--tcrn-space-1)" }}>Customer name<Input data-first-field="" name="name" /></label>
      </ActionDrawer>
    </div>
  );
}

const Scene = { detail: DetailScene, action: ActionScene }[scene];
createRoot(document.getElementById("root")).render(<Scene />);
`;

import { createRequire as story195CreateRequire } from 'node:module';
const story195Require = story195CreateRequire(import.meta.url);
let story195Script;
const story195Evidence = process.env.TCRN_STORY195_EVIDENCE;
async function story195Shot(page, name) {
  if (!story195Evidence) return;
  fs.mkdirSync(story195Evidence, { recursive: true });
  await page.screenshot({ path: path.join(story195Evidence, `${name}.png`), animations: 'disabled', caret: 'hide' });
}
async function story195Record(name, data) {
  if (!story195Evidence) return;
  fs.mkdirSync(story195Evidence, { recursive: true });
  fs.writeFileSync(path.join(story195Evidence, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
async function story195Page(browser, fixture, viewport = { width: 1280, height: 844 }) {
  story195Script ??= (await bundleStory200Fixture({
    stdin: { contents: story195FixtureSource, resolveDir: ROOT, sourcefile: 'story-195-fixture.tsx', loader: 'tsx' },
    bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic', logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
  })).outputFiles[0].text;
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>STORY-195 fixture</title></head><body><div id="root"></div><script>window.__fixture=${JSON.stringify(fixture)};</script><script src="/fixture.js"></script></body></html>`;
  await page.route('http://story-195.test/**', route => route.fulfill(new URL(route.request().url()).pathname === '/fixture.js'
    ? { contentType: 'text/javascript; charset=utf-8', body: story195Script }
    : { contentType: 'text/html; charset=utf-8', body: html }));
  await page.goto('http://story-195.test/');
  return page;
}

test('V195-1: DetailDrawer is a modal panel on the inline-end edge over a stage-bg scrim, enters its body, inerts the page, and returns focus on Escape (TCRN-DS-STORY-195)', async t => {
  const browser = await chromium.launch();
  try {
    const page = await story195Page(browser, { scene: 'detail' });
    try {
      await page.getByRole('button', { name: 'View record' }).click();
      await page.locator('.tcrn-drawer-backdrop .tcrn-drawer--detail').waitFor();
      const reading = await page.evaluate(() => {
        const backdrop = document.querySelector('.tcrn-drawer-backdrop');
        const panel = backdrop.querySelector('.tcrn-drawer--detail');
        const body = panel.querySelector('.tcrn-drawer__body');
        const b = panel.getBoundingClientRect();
        // A probe painted with the two candidate scrims, to compare the computed colour exactly.
        const probe = document.createElement('div');
        document.body.appendChild(probe);
        probe.style.backgroundColor = 'color-mix(in srgb, var(--tcrn-stage-bg) 32%, transparent)';
        const expectedStage = getComputedStyle(probe).backgroundColor;
        probe.style.backgroundColor = 'color-mix(in srgb, var(--tcrn-color-ink) 32%, transparent)';
        const oldInk = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return {
          portalParent: backdrop.parentElement.tagName,
          role: panel.getAttribute('role'), ariaModal: panel.getAttribute('aria-modal'),
          scrim: getComputedStyle(backdrop).backgroundColor, expectedStage, oldInk,
          rightEdge: Math.round(window.innerWidth - b.right), top: Math.round(b.top), width: Math.round(b.width), fullHeight: Math.round(b.height) === window.innerHeight,
          bodyFocused: document.activeElement === body,
          outsideInert: document.querySelector('[data-outside]').closest('[inert]') !== null,
          panelInert: panel.closest('[inert]') !== null,
          overflow: getComputedStyle(document.documentElement).overflow,
        };
      });
      t.diagnostic(JSON.stringify(reading));
      await story195Record('v195-1-detail-desktop', reading);
      await story195Shot(page, 'v195-1-detail-desktop');
      assert.equal(reading.portalParent, 'BODY', 'the backdrop is a direct child of document.body');
      assert.equal(reading.role, 'dialog');
      assert.equal(reading.ariaModal, 'true');
      assert.equal(reading.scrim, reading.expectedStage, 'the scrim is stage-bg at 32%');
      assert.notEqual(reading.scrim, reading.oldInk, 'the scrim is not the old page-ink mix');
      assert.equal(reading.rightEdge, 0, 'the panel sits on the inline-end edge');
      assert.equal(reading.top, 0, 'the panel is full height from the top');
      assert.equal(reading.width, 480, 'md width is 480');
      assert.equal(reading.fullHeight, true);
      assert.equal(reading.bodyFocused, true, 'focus enters the scrolling body');
      assert.equal(reading.outsideInert, true, 'the page behind is inert');
      assert.equal(reading.panelInert, false, 'the panel is not inert');
      assert.equal(reading.overflow, 'hidden', 'document scroll is locked');

      await page.keyboard.press('Escape');
      await page.locator('.tcrn-drawer--detail').waitFor({ state: 'detached' });
      const after = await page.evaluate(() => ({ focused: document.activeElement?.textContent, overflow: getComputedStyle(document.documentElement).overflow, inlineOverflow: document.documentElement.style.overflow }));
      assert.equal(after.focused, 'View record', 'Escape returns focus to the trigger');
      assert.notEqual(after.overflow, 'hidden', 'the scroll lock is released');
      assert.equal(after.inlineOverflow, '', 'the inline overflow lock is removed');
    } finally { await page.context().close(); }

    // Narrow: the panel becomes a full-width bottom sheet.
    const narrow = await story195Page(browser, { scene: 'detail' }, { width: 390, height: 844 });
    try {
      await narrow.getByRole('button', { name: 'View record' }).click();
      await narrow.locator('.tcrn-drawer--detail').waitFor();
      const sheet = await narrow.evaluate(() => {
        const b = document.querySelector('.tcrn-drawer--detail').getBoundingClientRect();
        return { left: Math.round(b.left), width: Math.round(b.width), bottom: Math.round(window.innerHeight - b.bottom), topAboveZero: b.top > 0 };
      });
      t.diagnostic(JSON.stringify(sheet));
      await story195Record('v195-1-detail-narrow', sheet);
      await story195Shot(narrow, 'v195-1-detail-narrow');
      assert.equal(sheet.left, 0, '390: the sheet spans from the left edge');
      assert.equal(sheet.width, 390, '390: the sheet is full width');
      assert.equal(sheet.bottom, 0, '390: the sheet sits on the bottom edge');
      assert.equal(sheet.topAboveZero, true, '390: the sheet does not fill the full height');
    } finally { await narrow.context().close(); }
  } finally { await browser.close(); }
});

test('V195-2: a Menu opened inside a drawer is portaled into the drawer backdrop above the panel, and ActionDrawer enters its first field (TCRN-DS-STORY-195)', async t => {
  const browser = await chromium.launch();
  try {
    const page = await story195Page(browser, { scene: 'detail' });
    try {
      await page.getByRole('button', { name: 'View record' }).click();
      await page.locator('.tcrn-drawer--detail').waitFor();
      const hitTest = await page.evaluate(() => {
        const btn = document.querySelector('[data-menu-trigger]');
        const panel = document.querySelector('.tcrn-drawer--detail');
        const backdrop = document.querySelector('.tcrn-drawer-backdrop');
        const r = btn.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const top = document.elementFromPoint(cx, cy);
        const cs = el => { const s = getComputedStyle(el); return { position: s.position, zIndex: s.zIndex, transform: s.transform, pointerEvents: s.pointerEvents, opacity: s.opacity, contain: s.contain }; };
        return {
          topIsTrigger: top === btn, topTag: top?.tagName, topClass: top?.className,
          stack: document.elementsFromPoint(cx, cy).slice(0, 5).map(e => `${e.tagName}.${typeof e.className === 'string' ? e.className : ''}`),
          btnRect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
          panel: cs(panel), backdrop: cs(backdrop), btn: cs(btn),
          panelParent: panel.parentElement === backdrop,
        };
      });
      t.diagnostic(`menu-trigger hit test: ${JSON.stringify(hitTest)}`);
      await story195Record('v195-2-hit-test', hitTest);
      assert.equal(hitTest.topIsTrigger, true, `a press at the menu trigger lands on it, not the backdrop (got ${hitTest.topTag}.${hitTest.topClass})`);
      // Open via the real handler without Playwright's actionability wait (the trigger is reachable per the hit test above).
      await page.locator('[data-menu-trigger]').dispatchEvent('click');
      await page.locator('.tcrn-menu[role="menu"]').waitFor();
      const menu = await page.evaluate(() => {
        const m = document.querySelector('.tcrn-menu[role="menu"]');
        const panel = document.querySelector('.tcrn-drawer--detail');
        return { parent: m.parentElement.className, boundary: m.getAttribute('data-overlay-boundary'), zMenu: getComputedStyle(m).zIndex, zPanel: getComputedStyle(panel).zIndex, inInertPage: m.closest('[inert]') !== null };
      });
      t.diagnostic(JSON.stringify(menu));
      await story195Record('v195-2-menu-in-drawer', menu);
      assert.match(menu.parent, /tcrn-drawer-backdrop/, 'the menu is portaled into the drawer backdrop');
      assert.equal(menu.boundary, 'modal-layer');
      assert.equal(Number(menu.zMenu), 202, 'the menu is at z-index 202');
      assert.equal(Number(menu.zPanel), 201, 'above the panel at 201');
      assert.equal(menu.inInertPage, false, 'the menu is not in the inert page');
    } finally { await page.context().close(); }

    const action = await story195Page(browser, { scene: 'action' });
    try {
      await action.getByRole('button', { name: 'Edit customer' }).click();
      await action.locator('.tcrn-drawer--action').waitFor();
      const r = await action.evaluate(() => ({
        firstFieldFocused: document.activeElement === document.querySelector('[data-first-field]'),
        bodyTabindex: document.querySelector('.tcrn-drawer__body').getAttribute('tabindex'),
        hasFooterSave: !!document.querySelector('.tcrn-drawer__footer'),
      }));
      await story195Record('v195-2-action', r);
      await story195Shot(action, 'v195-2-action-desktop');
      assert.equal(r.firstFieldFocused, true, 'ActionDrawer enters the first field');
      assert.equal(r.bodyTabindex, '-1', 'the action body is not a tab stop');
      assert.equal(r.hasFooterSave, true, 'the required footer renders');
    } finally { await action.context().close(); }
  } finally { await browser.close(); }
});

test('V195-3: the open drawer has no axe violations (TCRN-DS-STORY-195)', async t => {
  const browser = await chromium.launch();
  try {
    const page = await story195Page(browser, { scene: 'detail' });
    try {
      await page.getByRole('button', { name: 'View record' }).click();
      await page.locator('.tcrn-drawer--detail').waitFor();
      await page.addScriptTag({ path: story195Require.resolve('axe-core') });
      const result = await page.evaluate(async () => await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }));
      const violations = result.violations.map(v => ({ id: v.id, nodes: v.nodes.length }));
      t.diagnostic(JSON.stringify(violations));
      await story195Record('v195-3-axe', violations);
      assert.deepEqual(violations, [], 'axe reports no violations on the open drawer');
    } finally { await page.context().close(); }
  } finally { await browser.close(); }
});

const TOAST = {
  A: 'Customer details saved.', B: '12 records synced.', C: '10% of the quota is left; renew before the end of the month.',
  D: 'The November statement is ready.', E: 'Export failed: the network dropped. Try again.',
};
const feedbackToastState = () => {
  const region = document.querySelector('[data-tcrn-toast-region]');
  const texts = selector => [...document.querySelectorAll(selector)].map(item => item.querySelector('.tcrn-toast__message').textContent);
  const active = document.activeElement;
  return {
    shown: texts('[data-toast-id]:not([data-toast-leaving])'), leaving: texts('[data-toast-leaving="true"]'),
    polite: document.querySelector('[data-toast-announcer="polite"]').textContent, assertive: document.querySelector('[data-toast-announcer="assertive"]').textContent,
    label: region.getAttribute('aria-label'),
    focus: active?.closest('[data-toast-id]')?.querySelector('.tcrn-toast__message').textContent ?? active?.getAttribute('data-case') ?? active?.tagName ?? null,
  };
};

test('STORY-198: ToastRegion plays the design draft\'s timeline: three shown and D waiting, danger at once, a hover pause, D in A\'s place, F8, Shift+Tab, Enter and Escape moving focus on and back, one announcement each (TCRN-DS-STORY-198)', async t => {
  const browser = await chromium.launch();
  const frames = {};
  try {
    const page = await feedbackPage(browser, { scene: 'toast', theme: 'light' }, { viewport: { width: 1440, height: 900 }, clock: true });
    try {
      await page.locator('[data-tcrn-toast-region]').waitFor({ state: 'attached' });
      await page.locator('[data-case="before"]').focus();
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      // Two MessageChannel hops (not faked by the clock): React's commit and its passive effects, which
      // schedule the announcements, have run before the clock moves on.
      const settle = () => page.evaluate(() => new Promise(resolve => {
        const first = new MessageChannel();
        first.port1.onmessage = () => { const second = new MessageChannel(); second.port1.onmessage = () => resolve(); second.port2.postMessage(null); };
        first.port2.postMessage(null);
      }));
      const show = async options => { await page.evaluate(options => window.__control.queue.show(options), options); await settle(); };
      const at = async (name, ms = 0) => { if (ms) { await page.clock.runFor(ms); await settle(); } frames[name] = await page.evaluate(feedbackToastState); return frames[name]; };
      const press = async key => { await page.keyboard.press(key); await settle(); };
      await show({ tone: 'positive', message: TOAST.A });
      await at('0.0 A shown');
      await at('0.1 A announced', 100);
      await at('1.1 announcement cleared', 1000);
      await page.clock.runFor(400);
      await show({ tone: 'neutral', message: TOAST.B });
      await page.clock.runFor(1500);
      await show({ tone: 'warning', message: TOAST.C });
      await page.clock.runFor(500);
      await show({ tone: 'neutral', message: TOAST.D });
      await at('3.5 D waits');
      await page.clock.runFor(500);
      await show({ id: 'export', tone: 'danger', message: TOAST.E });
      await at('4.1 E at once, announced assertively', 100);
      await feedbackShot(page, 'toast-sequence-3-light-1440');
      await page.clock.runFor(400);
      // 4.5 s: the pointer rests on A until 7.0 s; every timer pauses.
      const a = await page.locator('[data-toast-id]', { hasText: TOAST.A }).locator('.tcrn-toast__message').boundingBox();
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await settle();
      await at('7.0 hover held every toast', 2500);
      await feedbackShot(page, 'toast-sequence-4-hover-light-1440');
      await page.mouse.move(8, 8);
      await settle();
      await at('8.499 A still shown', 1499);
      await at('8.5 A closes, D appears', 1);
      await at('8.6 D announced', 100);
      await page.clock.runFor(140);
      await at('8.74 A removed');
      await feedbackShot(page, 'toast-sequence-5-light-1440');
      await at('9.999 B still shown', 1259);
      await at('10.0 B closes (6 s of shown time)', 1);
      await page.clock.runFor(1000);
      // 11.0 s: F8 from the Before button, then Shift+Tab, Enter and Escape.
      await press('F8');
      await at('11.0 F8');
      await feedbackShot(page, 'toast-sequence-6-f8-light-1440');
      frames.aria = await page.locator('[data-tcrn-toast-region]').ariaSnapshot();
      await press('Shift+Tab');
      await at('11.0 Shift+Tab');
      await press('Enter');
      await at('11.2 Enter closes E', 200);
      await feedbackShot(page, 'toast-sequence-7-enter-light-1440');
      await at('21.2 focus in the region holds the timers', 10000);
      await press('Escape');
      await at('21.2 Escape closes D');
      await press('Escape');
      await at('21.2 Escape closes C');
      await at('21.44 all removed', 240);
      // A hidden page pauses the timers; an update of an id is announced again.
      await show({ id: 'sync', message: 'Syncing 1 of 3' });
      await page.clock.runFor(2000);
      await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
      await at('hidden 60 s', 60000);
      await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
      await show({ id: 'sync', message: 'Syncing 2 of 3' });
      await at('updated in place, announced again', 100);
      await at('5.999 s after the update', 5899);
      await at('6.0 s after the update', 1);
    } finally { await page.context().close(); }
  } finally { await browser.close(); }
  await feedbackRecord('toast-sequence', frames);
  t.diagnostic(JSON.stringify(frames));
  const f = name => frames[name];
  assert.deepEqual(f('0.0 A shown'), { shown: [TOAST.A], leaving: [], polite: '', assertive: '', label: 'Notifications (F8)', focus: 'before' });
  assert.equal(f('0.1 A announced').polite, TOAST.A, 'written 100 ms after A is shown');
  assert.equal(f('1.1 announcement cleared').polite, '', 'cleared a second later');
  assert.deepEqual(f('3.5 D waits').shown, [TOAST.A, TOAST.B, TOAST.C], 'D waits behind three');
  assert.deepEqual(f('4.1 E at once, announced assertively').shown, [TOAST.A, TOAST.B, TOAST.C, TOAST.E], 'danger is not counted');
  assert.equal(f('4.1 E at once, announced assertively').assertive, TOAST.E);
  assert.deepEqual(f('7.0 hover held every toast').shown, [TOAST.A, TOAST.B, TOAST.C, TOAST.E], 'A did not close at 6.0 s');
  assert.deepEqual(f('8.499 A still shown').shown, [TOAST.A, TOAST.B, TOAST.C, TOAST.E], '1.5 s of A were left at 4.5 s');
  assert.deepEqual(f('8.5 A closes, D appears'), { ...f('8.5 A closes, D appears'), shown: [TOAST.B, TOAST.C, TOAST.E, TOAST.D], leaving: [TOAST.A] });
  assert.equal(f('8.6 D announced').polite, TOAST.D, 'D is announced when it is shown');
  assert.deepEqual(f('8.74 A removed').leaving, []);
  assert.deepEqual(f('9.999 B still shown').shown, [TOAST.B, TOAST.C, TOAST.E, TOAST.D]);
  assert.deepEqual(f('10.0 B closes (6 s of shown time)').leaving, [TOAST.B]);
  assert.equal(f('11.0 F8').focus, TOAST.D, 'F8: the newest toast');
  assert.match(frames.aria, /^- region "Notifications \(F8\)":\n  - list:\n/, 'the named region holds the list');
  assert.match(frames.aria, /button "Dismiss notification"/);
  assert.equal(f('11.0 Shift+Tab').focus, TOAST.E, 'Shift+Tab: the toast before');
  assert.deepEqual([f('11.2 Enter closes E').leaving, f('11.2 Enter closes E').focus], [[TOAST.E], TOAST.D], 'Enter closes E and focus moves to D');
  assert.deepEqual(f('21.2 focus in the region holds the timers').shown, [TOAST.C, TOAST.D], 'C (warning) and D wait while focus is in the region');
  assert.equal(f('21.2 Escape closes D').focus, TOAST.C, 'Escape closes D; focus moves to the one before');
  assert.equal(f('21.2 Escape closes C').focus, 'before', 'with none left, back to where it was before F8');
  assert.deepEqual([f('21.44 all removed').shown, f('21.44 all removed').leaving, f('21.44 all removed').label], [[], [], null], 'an empty region is no named landmark');
  assert.deepEqual(f('hidden 60 s').shown, ['Syncing 1 of 3'], 'a hidden page pauses');
  assert.deepEqual([f('updated in place, announced again').shown, f('updated in place, announced again').polite], [['Syncing 2 of 3'], 'Syncing 2 of 3']);
  assert.deepEqual(f('5.999 s after the update').shown, ['Syncing 2 of 3'], 'the update restarted its 6 s');
  assert.deepEqual(f('6.0 s after the update').leaving, ['Syncing 2 of 3']);
});

const feedbackToastGeometry = () => {
  const region = document.querySelector('[data-tcrn-toast-region]');
  const box = element => (({ left, top, right, bottom, width, height }) => ({ left, top, right, bottom, width, height }))(element.getBoundingClientRect());
  const probe = name => getComputedStyle(document.querySelector(`[data-probe="${name}"]`)).backgroundColor;
  const items = [...region.querySelectorAll('[data-toast-id]')].map(item => {
    const toast = item.querySelector('.tcrn-toast'), style = getComputedStyle(toast), button = toast.querySelector('.tcrn-toast__dismiss'), message = toast.querySelector('.tcrn-toast__message');
    return {
      tone: toast.getAttribute('data-toast-tone'), box: box(toast), background: style.backgroundColor, image: style.backgroundImage, color: style.color,
      role: toast.getAttribute('role'), live: toast.getAttribute('aria-live'), button: box(button), buttonName: button.getAttribute('aria-label'),
      describedBy: button.getAttribute('aria-describedby') === message.id && message.id !== '', message: box(message),
      transition: getComputedStyle(item).transitionDuration,
    };
  });
  const style = getComputedStyle(region);
  return {
    // The fixed region's containing block: the viewport without a scrollbar.
    viewport: { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight }, region: box(region), parent: region.parentElement.tagName, zIndex: style.zIndex, position: style.position,
    background: style.backgroundColor, pointerEvents: style.pointerEvents, theme: region.getAttribute('data-tcrn-theme'), root: region.getAttribute('data-tcrn-root'),
    probes: { panel: probe('panel'), positive: probe('ok-bg'), warning: probe('warn-bg'), danger: probe('bad-bg') }, items,
  };
};

test('STORY-198: ToastRegion stacks solid toasts in the bottom-end corner at 1440 and 390 in both themes, above an open Dialog, fades only without reduced motion, and passes axe (TCRN-DS-STORY-198)', async t => {
  const browser = await chromium.launch();
  const readings = {};
  const showAll = page => page.evaluate(({ C, D, E }) => {
    const queue = window.__control.queue;
    queue.show({ tone: 'neutral', message: D });
    queue.show({ tone: 'positive', message: 'Contract saved.' });
    queue.show({ tone: 'warning', message: C });
    queue.show({ id: 'export', tone: 'danger', message: E });
  }, TOAST);
  try {
    for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
      const page = await feedbackPage(browser, { scene: 'toast', theme }, { viewport: { width, height: 900 } });
      try {
        const key = `${theme}-${width}`;
        await showAll(page);
        await page.locator('[data-toast-id]').nth(3).waitFor();
        await page.waitForTimeout(300);
        readings[key] = { ...await page.evaluate(feedbackToastGeometry), axe: await feedbackAxe(page, '[data-tcrn-toast-region]') };
        await feedbackShot(page, `toast-region-${key}`);
        if (width === 390) {
          // The three places are taken: clear them, then show a long warning beside a danger toast.
          await page.evaluate(() => window.__control.queue.clear());
          await page.waitForTimeout(400);
          await page.evaluate(({ message, E }) => {
            window.__control.queue.show({ tone: 'warning', message });
            window.__control.queue.show({ id: 'export', tone: 'danger', message: E });
          }, { message: '3 customers are missing billing details for the November statement, so the other 125 statements were generated first; once the details are complete, regenerate theirs on the Statements page.', E: TOAST.E });
          await page.locator('[data-toast-id]').nth(1).waitFor();
          await page.waitForTimeout(300);
          readings[`${key}-long`] = await page.evaluate(feedbackToastGeometry);
          await feedbackShot(page, `toast-region-long-${key}`);
        }
        t.diagnostic(JSON.stringify({ key, axe: readings[key].axe, region: readings[key].region }));
      } finally { await page.context().close(); }
    }
    // Above an open Dialog: the toast is the element at its own centre and its dismiss button works.
    const modal = await feedbackPage(browser, { scene: 'toast', theme: 'light' });
    try {
      await modal.locator('[data-case="before"]').focus();
      await modal.evaluate(() => window.__control.openDialog());
      await modal.locator('[role="dialog"]').waitFor();
      await showAll(modal);
      await modal.locator('[data-toast-id]').nth(3).waitFor();
      await modal.waitForTimeout(300);
      readings.dialog = await modal.evaluate(() => {
        const toast = document.querySelector('[data-toast-id] .tcrn-toast'), rect = toast.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        const backdrop = document.querySelector('.tcrn-dialog-backdrop');
        return { hitInToast: toast.contains(hit), backdropZ: getComputedStyle(backdrop).zIndex, regionZ: getComputedStyle(document.querySelector('[data-tcrn-toast-region]')).zIndex, dialogOpen: !!document.querySelector('[role="dialog"]') };
      });
      await feedbackShot(modal, 'toast-region-over-dialog-light-1440');
      await modal.keyboard.press('F8');
      readings.dialogF8 = await modal.evaluate(() => document.activeElement?.closest('[data-toast-id]')?.querySelector('.tcrn-toast__message').textContent ?? null);
      await modal.keyboard.press('Shift+Tab');
      readings.dialogShiftTab = await modal.evaluate(() => document.activeElement?.closest('[data-toast-id]')?.querySelector('.tcrn-toast__message').textContent ?? null);
      await modal.keyboard.press('Escape');
      await modal.waitForTimeout(300);
      readings.dialogEscape = await modal.evaluate(() => ({ dialogOpen: !!document.querySelector('[role="dialog"]'), toasts: document.querySelectorAll('[data-toast-id]').length, focusInRegion: !!document.activeElement?.closest('[data-tcrn-toast-region]') }));
      const first = modal.locator('[data-toast-id]').first().locator('.tcrn-toast__dismiss');
      await first.click();
      await modal.waitForTimeout(300);
      readings.dialogClick = await modal.evaluate(() => ({ toasts: document.querySelectorAll('[data-toast-id]').length, dialogOpen: !!document.querySelector('[role="dialog"]') }));
    } finally { await modal.context().close(); }
    const still = await feedbackPage(browser, { scene: 'toast', theme: 'light' }, { reducedMotion: 'reduce' });
    try {
      await showAll(still);
      await still.locator('[data-toast-id]').nth(3).waitFor();
      readings.reduced = await still.evaluate(() => [...document.querySelectorAll('.tcrn-toast-region__item')].map(item => getComputedStyle(item).transitionDuration));
    } finally { await still.context().close(); }
  } finally { await browser.close(); }
  await feedbackRecord('toast-region', readings);
  for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
    const key = `${theme}-${width}`, r = readings[key];
    assert.deepEqual(r.axe, [], `${key}: axe`);
    assert.deepEqual([r.parent, r.position, r.zIndex, r.pointerEvents, r.background], ['BODY', 'fixed', '202', 'none', 'rgba(0, 0, 0, 0)'], `${key}: a fixed layer in body above the dialog layers, painting nothing`);
    assert.deepEqual([r.root, r.theme], ['', theme], `${key}: the region takes its place's root and theme`);
    assert.equal(r.region.width, Math.min(440, r.viewport.width - 32), `${key}: 440 or the viewport less two insets`);
    assert.ok(Math.abs(r.viewport.width - 16 - r.region.right) < 0.5 && Math.abs(r.viewport.height - 16 - r.region.bottom) < 0.5, `${key}: 16px from the bottom-end corner`);
    assert.deepEqual(r.items.map(item => item.tone), ['neutral', 'positive', 'warning', 'danger'], `${key}: oldest first`);
    assert.ok(Math.abs(r.items[3].box.bottom - r.region.bottom) < 0.5, `${key}: the newest sits nearest the corner`);
    for (let index = 0; index < r.items.length; index++) {
      const item = r.items[index];
      assert.equal(item.box.width, r.region.width, `${key}: ${item.tone} takes the region's width`);
      if (index) assert.ok(Math.abs(item.box.top - r.items[index - 1].box.bottom - 8) < 0.5, `${key}: 8px apart`);
      assert.equal(item.background, r.probes.panel, `${key}: ${item.tone} lies on the opaque panel`);
      assert.match(r.probes.panel, /^rgb\(/, `${key}: the panel is opaque`);
      if (item.tone !== 'neutral') assert.equal(item.image, `linear-gradient(${r.probes[item.tone]}, ${r.probes[item.tone]})`, `${key}: ${item.tone} fill over the panel`);
      assert.deepEqual([item.role, item.live], [null, null], `${key}: no live region of its own`);
      assert.equal(item.buttonName, 'Dismiss notification');
      assert.equal(item.describedBy, true, `${key}: the message describes the dismiss button`);
      assert.deepEqual([item.button.width, item.button.height], [28, 28]);
      assert.ok(Math.abs(item.box.right - 12 - item.button.right) < 0.5, `${key}: the dismiss button at the end`);
      assert.match(item.transition, /^0\.12s/, `${key}: a 120 ms fade`);
    }
  }
  const long = readings['light-390-long'].items.find(item => item.tone === 'warning' && item.message.height > 40);
  assert.ok(long, 'the long message wraps');
  assert.ok(Math.abs(long.box.right - 12 - long.button.right) < 0.5, 'its dismiss button stays at the end');
  assert.deepEqual(readings.dialog, { hitInToast: true, backdropZ: '200', regionZ: '202', dialogOpen: true }, 'above an open Dialog');
  assert.equal(readings.dialogF8, 'Export failed: the network dropped. Try again.', 'F8 reaches the newest toast with a Dialog open');
  assert.equal(readings.dialogShiftTab, TOAST.C, 'Tab stays among the toasts with a Dialog open');
  assert.deepEqual(readings.dialogEscape, { dialogOpen: true, toasts: 3, focusInRegion: true }, 'Escape closes the toast, not the Dialog');
  assert.deepEqual(readings.dialogClick, { toasts: 2, dialogOpen: true }, 'a toast is dismissed by pointer while the Dialog is open');
  assert.ok(readings.reduced.every(duration => duration === '0s'), `reduced motion: no fade ${JSON.stringify(readings.reduced)}`);
});
