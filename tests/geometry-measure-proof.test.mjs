import assert from "node:assert/strict";
import test from "node:test";
import { readApprovedSource,cssRule } from "../scripts/lib/approved-site-source.mjs";
test("V6 actual published geometry distinguishes control and glyph size",()=>{const s=readApprovedSource(),b=s.board("01-tokens");assert.equal(cssRule(b.css,".gp")["--h-sm"],"28px");assert.equal(cssRule(b.css,".gp")["--h-md"],"32px");assert.equal(cssRule(b.css,".gp")["--h-lg"],"40px");assert.equal(cssRule(s.board("07b-shell-lower").css,".ts-tgl").width,"20px");assert.match(s.board("07a-shell-upper").html,/<svg[^>]*width="16"[^>]*data-icon="chevron-down"/);assert.equal(cssRule(s.board("06-inputs").css,".tg>input").width,"34px");});

import { geometryIssues } from '../scripts/lib/published-docs-browser.mjs';
test('small SearchInput and actual Switch knob/travel each have an effective negative reading',()=>{
 const controls=[{kind:'control',size:'sm',className:'tcrn-input tcrn-search-input__control tcrn-input--sm',height:28,transform:'none'}];assert.deepEqual(geometryIssues(controls),[]);assert.ok(geometryIssues([{...controls[0],height:32}]).length);
 for(const small of [false,true])for(const checked of [false,true]){const row={kind:'switch',small,checked,width:small?28:34,height:small?16:20,knobWidth:small?12:16,knobHeight:small?12:16,travel:checked?(small?12:14):0};assert.deepEqual(geometryIssues([row]),[]);for(const change of [{knobWidth:16,knobHeight:16},{travel:14}])if(Object.entries(change).some(([k,v])=>row[k]!==v))assert.ok(geometryIssues([{...row,...change}]).length);}
});

test('all labelled IconButton sizes, NumberInput12ch and actual header context reject effective cascade regressions',()=>{
 for(const [size,height,pad]of [['sm',28,10],['md',32,12],['lg',40,16]]){
  const row={kind:'control',className:`tcrn-button tcrn-icon-button--labelled tcrn-button--${size}`,size,height,width:60+14+6+2*pad,transform:'none',iconButton:true,labelled:true,paddingLeft:pad,paddingRight:pad,labelWidth:60,iconWidth:14,gap:6};
  assert.deepEqual(geometryIssues([row]),[]);
  assert.ok(geometryIssues([{...row,width:height}]).some(i=>i.includes('Labelled IconButton')));
  assert.ok(geometryIssues([{...row,paddingLeft:0}]).length);
 }
 const number={kind:'control',className:'tcrn-input tcrn-number-input',size:'md',height:32,number:true,minimum:90,twelveCh:90,squeezedWidth:90,fontSize:13,fontVariantNumeric:'tabular-nums'};
 assert.deepEqual(geometryIssues([number]),[]);
 for(const change of [{minimum:0},{minimum:undefined},{squeezedWidth:1}])assert.ok(geometryIssues([{...number,...change}]).some(i=>i.includes('12ch')));
 const header={kind:'page-header',fontSize:26,lineHeight:28.6};assert.deepEqual(geometryIssues([header]),[]);assert.ok(geometryIssues([{...header,lineHeight:30}]).some(i=>i.includes('PageHeader')));
});

test('ButtonGroup geometry measures actions independently of its decorative separators at every boundary/size',()=>{
 for(const [size,height]of [['sm',28],['md',32],['lg',40]])for(const count of [2,4,5]){
  const row={kind:'button-group',size,actionCount:count,separators:count-1,heights:Array(count).fill(height)};
  assert.deepEqual(geometryIssues([row]),[]);
  for(const change of [{actionCount:2*count-1},{separators:count},{heights:[...row.heights.slice(1),32===height?28:32]}])assert.ok(geometryIssues([{...row,...change}]).length);
 }
});

import { collectGeometryReadings,readShellDocumentationText,shellDocumentationTextIssues } from '../scripts/lib/published-docs-browser.mjs';
import { withPublishedBrowser,openPublishedBoard,publishedSearchOccurrences,publishedSearchLocator,publishedSearchGeometry,configureProofPage } from '../scripts/lib/published-browser-proof.mjs';
import { readApiFacts } from '../scripts/lib/published-api-browser.mjs';
import { readShellSpecimenContent,shellSpecimenContentIssues } from '../scripts/lib/published-shell-gates.mjs';

test('shell documentation labels use their painted outer carrier in both themes and reject the old specimen scope',async t=>{
 for(const entry of ['static','manager'])await withPublishedBrowser(async({browser,base,source})=>{
  for(const locale of ['zh-CN','en','ja','ko','fr'])for(const theme of ['light','dark'])for(const board of ['07a-shell-upper','07b-shell-lower']){
   const page=await browser.newPage({viewport:{width:1440,height:1000}});
   try{
    await configureProofPage(page,theme);
    await openPublishedBoard(page,{base,entry,locale,board,originalSpecimens:true});
    const collect=()=>readShellDocumentationText(page);
    const contentIssues=async()=>{
     const result=shellSpecimenContentIssues(await readShellSpecimenContent(page),{source,board});
     return [...result.outer,...result.specimens];
    };
    const normal=await collect();
    assert.deepEqual(shellDocumentationTextIssues(normal),[],`${entry}/${locale}/${board}/${theme}`);
    assert.deepEqual(await contentIssues(),[],`${entry}/${locale}/${board}/${theme}: explicit specimen paint and geometry`);
    assert.ok(normal.every(row=>row.chain.length>1&&row.paintedBackground&&row.ratio>=4.5));
    const inverse=theme==='light'?'dark':'light';
    const selectors=[`[data-doc-shell-theme="${inverse}"]`];
    if(board==='07a-shell-upper')selectors.push(`[data-intro-theme="${inverse}"]`);
    for(const selector of selectors){
     const section=page.locator(selector),original=await section.getAttribute('data-tcrn-theme');
     try{
      await section.evaluate(async(element,theme)=>{
       element.setAttribute('data-tcrn-theme',theme);
       getComputedStyle(element).color;
       await Promise.all(element.getAnimations({subtree:true}).map(animation=>animation.finished.catch(()=>{})));
      },inverse);
      const changed=await collect(),failures=shellDocumentationTextIssues(changed);
      assert.ok(failures.some(issue=>issue.includes('text contrast')),`${entry}/${locale}/${board}/${theme}: actual wrong theme on transparent documentation section must fail`);
      assert.ok(changed.some(row=>row.ratio<4.5&&normal.some(before=>before.text===row.text&&before.paintedBackground===row.paintedBackground)), 'the actual carrier stays painted by the outer document');
      assert.deepEqual(await contentIssues(),[],'a wrong documentation scope does not recolor the explicitly themed specimens');
      t.diagnostic(JSON.stringify({entry,locale,board,theme,mutation:selector,failures}));
     }finally{
      await section.evaluate((element,value)=>value===null?element.removeAttribute('data-tcrn-theme'):element.setAttribute('data-tcrn-theme',value),original);
      await section.evaluate(async element=>{
       getComputedStyle(element).color;
       await Promise.all(element.getAnimations({subtree:true}).map(animation=>animation.finished.catch(()=>{})));
      });
     }
     assert.deepEqual(shellDocumentationTextIssues(await collect()),[],'restore the real theme boundary');
    }
    const specimen=page.locator(`[data-doc-shell-theme="${inverse}"] [data-formal-shell-scene="band"] > .tcrn-product-shell`);
    const owner=await specimen.evaluateHandle(element=>element.closest('[data-tcrn-theme]'));
    const original=await owner.getAttribute('data-tcrn-theme');
    try{
     await owner.evaluate(element=>element.removeAttribute('data-tcrn-theme'));
     const failures=await contentIssues();
     assert.ok(failures.some(issue=>issue.includes('product content local panel theme')),'removing the real local owner must expose the wrong painted specimen carrier');
     assert.deepEqual(shellDocumentationTextIssues(await collect()),[],'the outer documentation keeps its own readable theme');
     t.diagnostic(JSON.stringify({entry,locale,board,theme,specimenMutation:'local-theme-owner-removal',failures}));
    }finally{
     try{await owner.evaluate((element,value)=>value===null?element.removeAttribute('data-tcrn-theme'):element.setAttribute('data-tcrn-theme',value),original);}
     finally{await owner.dispose();}
    }
    assert.deepEqual(await contentIssues(),[],'restore the real specimen owner');
   }finally{await page.close();}
  }
 },{entry});
});

test('NumberInput samples the real tabular font and preserves the API boundary under squeeze',async t=>{
 for(const entry of ['static','manager'])await withPublishedBrowser(async({browser,base,source})=>{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  try{
   await openPublishedBoard(page,{base,entry,locale:'zh-CN',board:'06-inputs'});
   const controls=page.locator('[data-approved-board] input.tcrn-number-input');
   const collect=async()=>(await collectGeometryReadings(page)).filter(row=>row.number);
   const readApi=async()=>(await readApiFacts(page,{source,locale:'zh-CN'})).NumberInput;
   const expectMinimum=async(phase,expectedDelta,expectedApi)=>{
    const readings=await collect();
    const {twelveCh,minimum,squeezedWidth,fontSize,fontVariantNumeric}=readings[0];
    const geometry=geometryIssues(readings,{source}),api=await readApi();
    t.diagnostic(`${entry}/${phase} ${JSON.stringify({twelveCh,minimum,squeezedWidth,fontSize,fontVariantNumeric,geometry:geometry.length===0,api:api.twelveChMinimum})}`);
    assert.deepEqual(geometry,[]);
    assert.deepEqual(api.minimumObservation,{twelveCh,minimum,squeezedWidth,fontSize,fontVariantNumeric});
    assert.equal(squeezedWidth-twelveCh,expectedDelta);
    assert.equal(api.twelveChMinimum,expectedApi,`${entry}/${phase} NumberInput API minimum`);
    return readings;
   };
   const original=await expectMinimum('normal',0,true);
   assert.equal(original.length,4);
   assert.ok(original.every(row=>row.fontSize===13&&row.fontVariantNumeric==='tabular-nums'&&row.squeezedWidth===row.twelveCh));

   const control=controls.first(),style=await control.getAttribute('style');
   const restoreStyle=()=>control.evaluate((el,value)=>value===null?el.removeAttribute('style'):el.setAttribute('style',value),style);
   try{
    await control.evaluate(el=>el.style.minInlineSize='11ch');
    const changed=await collect();
    assert.equal(changed[0].twelveCh,original[0].twelveCh);
    assert.ok(changed[0].squeezedWidth<changed[0].twelveCh-.5);
    assert.equal(geometryIssues(changed,{source}).filter(issue=>issue.includes('12ch')).length,1);
    assert.equal((await readApi()).twelveChMinimum,false);
    await control.evaluate(el=>{el.style.minInlineSize='12ch';el.style.fontVariantNumeric='normal';});
    assert.equal(geometryIssues(await collect(),{source}).filter(issue=>issue.includes('12ch')).length,1);
   }finally{
    await restoreStyle();
   }
   try{
    await control.evaluate((el,padding)=>el.style.setProperty('padding-inline',`${padding}px 0`,'important'),original[0].twelveCh+.5);
    const [boundary]=await expectMinimum('boundary',.5,false);
    assert.equal(boundary.twelveCh,original[0].twelveCh);
    assert.equal(boundary.minimum,original[0].minimum);
   }finally{
    await restoreStyle();
   }
   await expectMinimum('restored',0,true);
   assert.equal(await control.getAttribute('style'),style);
  }finally{await page.close();}
 },{entry});
});

test('the real geometry collector keeps menu/drop/Sheet context and valid context reaches later native checks',async()=>{
 for(const entry of ['static','manager'])await withPublishedBrowser(async({browser,base,source})=>{
  for(const locale of ['zh-CN','en','ja','ko','fr'])for(const board of ['07a-shell-upper','07b-shell-lower']){
   const page=await browser.newPage({viewport:{width:1440,height:1000}});
   try{
    await openPublishedBoard(page,{base,entry,locale,board,originalSpecimens:true});
    for(const role of publishedSearchOccurrences(source).filter(row=>row.board===board)){
     const carrier=publishedSearchLocator(page,role),control=carrier.locator('input'),owner=carrier.locator('..');
     const collect=async()=>{
      const readings=await collectGeometryReadings(page),rows=readings.filter(row=>row.shellSearch&&row.searchContext?.scene===role.scene&&row.searchContext?.theme===role.theme);
      assert.equal(rows.length,1,`${entry}/${locale}/${role.key}: actual native control`);return rows;
     };
     const baseline=await collect(),expected=publishedSearchGeometry(source,board,role.context);
     assert.equal(baseline[0].searchContext.kind,role.context);
     assert.equal(baseline[0].height,expected.height);
     assert.deepEqual(geometryIssues(baseline,{source}),[]);
     const originalStyle=await control.getAttribute('style');
     try{
      await control.evaluate((element,height)=>element.style.height=`${height+4}px`,expected.height);
      assert.ok(geometryIssues(await collect(),{source}).some(issue=>issue.includes(`Control variant ${role.context} height`)),'wrong actual contextual height reaches the production oracle');
     }finally{await control.evaluate((element,value)=>value===null?element.removeAttribute('style'):element.setAttribute('style',value),originalStyle);}
     const ownerHandle=await owner.elementHandle(),ownerClass=await ownerHandle.getAttribute('class');
     try{
      await ownerHandle.evaluate(element=>element.classList.remove('tcrn-shell-menu__search','tcrn-shell-dropdown__search'));
      const lost=await collect();assert.equal(lost[0].searchContext.kind,'unknown');
      assert.ok(geometryIssues(lost,{source}).some(issue=>issue.includes('Shell search context missing/unknown')),'real ancestry/context loss is not exempted');
     }finally{
      try{await ownerHandle.evaluate((element,value)=>element.setAttribute('class',value),ownerClass);}
      finally{await ownerHandle.dispose();}
     }
     try{
      await control.evaluate(element=>element.setAttribute('role','textbox'));
      const changed=await collect(),failures=geometryIssues(changed,{source});
      assert.equal(changed[0].searchContext.kind,role.context);
      assert.ok(!failures.some(issue=>issue.includes('Control variant')),'correct contextual height remains accepted');
      assert.ok(failures.includes('Shell search native semantics after context'),'valid context must reach the later native predicate');
     }finally{await control.evaluate(element=>element.setAttribute('role','combobox'));}
     assert.deepEqual(geometryIssues(await collect(),{source}),[],'real native control and ancestry restored');
    }
    // A genuine ordinary form field on the same shell page keeps its own size.
    const form=page.locator('[data-approved-board]').first();
    try{
     await form.evaluate(element=>element.insertAdjacentHTML('beforeend','<input data-geometry-ordinary="" class="tcrn-input tcrn-input--sm" style="height:28px">'));
     const ordinary=(await collectGeometryReadings(page)).find(row=>row.className==='tcrn-input tcrn-input--sm');
     assert.equal(ordinary.shellSearch,false);assert.equal(ordinary.size,'sm');assert.deepEqual(geometryIssues([ordinary],{source}),[]);
     await page.locator('[data-geometry-ordinary]').evaluate(element=>element.style.height='32px');
     const wrong=(await collectGeometryReadings(page)).find(row=>row.className==='tcrn-input tcrn-input--sm');
     assert.ok(geometryIssues([wrong],{source}).some(issue=>issue.includes('Control variant sm height')));
    }finally{await page.locator('[data-geometry-ordinary]').evaluateAll(elements=>elements.forEach(element=>element.remove()));}
   }finally{await page.close();}
  }
 },{entry});
});

function judgeFloatingOverlayGeometry(reading) {
  const issues = [];
  if (Math.abs(reading.openFlowTop - reading.closedFlowTop) !== 0) {
    issues.push(`${reading.kind} open shifted following document-flow content by ${reading.openFlowTop - reading.closedFlowTop}px`);
  }
  if (Math.abs(reading.reclosedFlowTop - reading.closedFlowTop) !== 0) {
    issues.push(`${reading.kind} close shifted following document-flow content by ${reading.reclosedFlowTop - reading.closedFlowTop}px`);
  }
  if (reading.layerParentTag !== "BODY" || reading.layerPosition !== "fixed") {
    issues.push(`${reading.kind} did not portal to fixed document.body boundary (${reading.layerParentTag}/${reading.layerPosition})`);
  }
  const rightDelta = Math.abs(reading.layerRect.right - reading.triggerRect.right);
  if (!(rightDelta < 1)) {
    issues.push(`${reading.kind} bottom-end right-edge delta ${rightDelta.toFixed(2)}px >= 1px`);
  }
  return issues;
}

test("Batch 3 Menu and Popover open/close cause 0px document-flow shift and <1px bottom-end right-edge delta with red-first mutations", async () => {
  await withPublishedBrowser(async ({ browser, base }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    try {
      await page.goto(`${base}/iframe.html?id=adopted-support-batch-3-components-and-voxward-shell--layout-and-overlays&viewMode=story`);
      await page.locator('[data-batch3-overlay-pane="light"]').waitFor({ state: "visible" });
      await page.evaluate(() => document.fonts.ready);

      for (const theme of ["light", "dark", "halloween"]) {
        const flow = page.locator(`[data-batch3-following-flow="${theme}"]`);
        await flow.scrollIntoViewIfNeeded();
        for (const [kind, layerSelector] of [["menu", ".tcrn-menu[data-overlay-scope='menu']"], ["popover", ".tcrn-popover[data-overlay-scope='popover']"]]) {
          const trigger = page.locator(`[data-batch3-${kind}-trigger="${theme}"]`);
          const closedFlowTop = await flow.evaluate((el) => el.getBoundingClientRect().top);
          // A locator read after click can miss a first-frame jump corrected by ResizeObserver.
          await trigger.evaluate((button, selector) => {
            button.addEventListener("click", () => {
              window.firstOverlayDelta = new Promise((resolve) => {
                const measure = () => {
                  const layer = document.querySelector(selector);
                  if (!layer?.getClientRects().length || getComputedStyle(layer).visibility !== "visible") {
                    requestAnimationFrame(measure);
                    return;
                  }
                  resolve(Math.abs(layer.getBoundingClientRect().right - button.getBoundingClientRect().right));
                };
                requestAnimationFrame(measure);
              });
            }, { once: true });
          }, layerSelector);
          await trigger.click();
          const layer = page.locator(layerSelector).first();
          await layer.waitFor({ state: "visible" });

          const readOpenState = async () => {
            const openFlowTop = await flow.evaluate((el) => el.getBoundingClientRect().top);
            const triggerRect = await trigger.evaluate((el) => {
              const r = el.getBoundingClientRect();
              return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
            });
            const layerFacts = await layer.evaluate((el) => {
              const r = el.getBoundingClientRect();
              const s = getComputedStyle(el);
              return {
                layerParentTag: el.parentElement?.tagName ?? "NONE",
                layerPosition: s.position,
                layerRect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height },
              };
            });
            return { kind: `${theme}/${kind}`, closedFlowTop, openFlowTop, reclosedFlowTop: closedFlowTop, triggerRect, ...layerFacts };
          };

          const firstDelta = await page.evaluate(() => window.firstOverlayDelta);
          assert.ok(firstDelta < 1, `${theme}/${kind} first visible frame right-edge delta ${firstDelta}px`);
          const cleanOpen = await readOpenState();
          assert.deepEqual(judgeFloatingOverlayGeometry(cleanOpen), [], `${theme}/${kind} clean open`);

          // Red-first mutation 1: misaligned bottom-end horizontal placement fails red.
          const savedLeft = await layer.evaluate((el) => el.style.left);
          try {
            await layer.evaluate((el) => {
              el.style.left = `${(Number.parseFloat(el.style.left) || 0) + 14}px`;
            });
            const misalignedIssues = judgeFloatingOverlayGeometry(await readOpenState());
            assert.ok(misalignedIssues.some((msg) => msg.includes("bottom-end right-edge delta")), `${theme}/${kind} misaligned mutation must fail red`);
          } finally {
            await layer.evaluate((el, left) => { el.style.left = left; }, savedLeft);
          }

          // Red-first mutation 2: inline document-flow insertion shifts following content and fails red.
          try {
            await layer.evaluate((el, t) => {
              const targetFlow = document.querySelector(`[data-batch3-following-flow="${t}"]`);
              targetFlow.parentElement.insertBefore(el, targetFlow);
              el.style.position = "static";
            }, theme);
            const inlineState = await readOpenState();
            assert.notEqual(inlineState.openFlowTop, closedFlowTop, `${theme}/${kind} inline mutation shifts following flow`);
            const inlineIssues = judgeFloatingOverlayGeometry(inlineState);
            assert.ok(inlineIssues.some((msg) => msg.includes("shifted following document-flow")), `${theme}/${kind} inline mutation must fail red`);
          } finally {
            await layer.evaluate((el) => {
              document.body.appendChild(el);
              el.style.removeProperty("position");
            });
          }

          await page.keyboard.press("Escape");
          await layer.waitFor({ state: "detached" });
          const reclosedFlowTop = await flow.evaluate((el) => el.getBoundingClientRect().top);
          assert.deepEqual(
            judgeFloatingOverlayGeometry({ ...cleanOpen, reclosedFlowTop }),
            [],
            `${theme}/${kind} restored 0px flow shift after close`
          );
        }
      }
    } finally {
      await page.close();
    }
  }, { entry: "manager" });
});
