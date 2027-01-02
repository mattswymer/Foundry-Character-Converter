import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root=fileURLToPath(new URL("../",import.meta.url));
const creature=(name)=>[
  name,
  "Medium humanoid, neutral",
  "Armor Class 12",
  "Hit Points 10 (2d8 + 2)",
  "Speed 30 ft.",
  "Saving Throws Dex +2",
  "STR 10 (+0) DEX 10 (+0) CON 10 (+0) INT 10 (+0) WIS 10 (+0) CHA 10 (+0)",
  "Challenge 1 (200 XP)",
  "Actions",
  "Strike. The creature makes one attack."
].join("\n");

test("paste imports from start, dialog, and page; editor paste remains an edit and Undo restores Library",async t=>{
  const requested=[];
  const server=createServer(async(req,res)=>{
    const name=(req.url||"/").split("?")[0].replace(/^\/+/,"")||"index.html";
    requested.push(name);
    if(!["index.html","core.js","enrichers.js","spell-uuids.js","spell-data.js","monster-feature-data.js","item-data.js","active-effects.js"].includes(name)){res.writeHead(404);res.end();return;}
    try{
      const data=await readFile(join(root,name));
      res.writeHead(200,{"content-type":name.endsWith(".html")?"text/html":"text/javascript"});
      res.end(data);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const address=server.address();
  const browser=await chromium.launch({headless:true});
  t.after(async()=>{await browser.close();server.close();});
  const context=await browser.newContext();
  await context.grantPermissions(["clipboard-read","clipboard-write"],{origin:"http://127.0.0.1:"+address.port});
  const page=await context.newPage();
  await page.goto("http://127.0.0.1:"+address.port,{waitUntil:"domcontentloaded"});
  assert.ok(!requested.some(name=>["spell-uuids.js","spell-data.js","monster-feature-data.js","item-data.js","active-effects.js"].includes(name)));

  await page.locator("#raw").focus();
  await page.evaluate(text=>navigator.clipboard.writeText(text),creature("Start Paste"));
  await page.keyboard.press("Control+V");
  await page.waitForFunction(()=>document.querySelector("#sheet h1")?.textContent==="Start Paste");
  assert.equal(await page.locator("#sheet h1").textContent(),"Start Paste");
  await page.locator("#undo").click();
  await page.waitForFunction(()=>!document.querySelector("#start").hidden);

  await page.locator("#blank").click();
  await page.locator("#pasteOpen").click();
  await page.locator("#pasteRaw").focus();
  await page.evaluate(text=>navigator.clipboard.writeText(text),creature("Dialog Paste"));
  await page.keyboard.press("Control+V");
  await page.waitForFunction(()=>document.querySelector("#sheet h1")?.textContent==="Dialog Paste");
  assert.equal(await page.locator("#paste").evaluate(el=>el.open),false);
  await page.locator("#ed").selectOption("24");
  await page.waitForFunction(()=>document.querySelector('[data-p="saves"]')!==null);
  assert.equal(await page.locator('[data-p="saves"]').textContent(),"Dex +2");
  await page.locator("#ed").selectOption("14");

  await page.evaluate(text=>{
    const data=new DataTransfer();data.setData("text/plain",text);
    document.body.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}));
  },creature("Page Paste"));
  await page.waitForFunction(()=>document.querySelector("#sheet h1")?.textContent==="Page Paste");
  assert.equal(await page.locator("#sheet h1").textContent(),"Page Paste");

  await page.locator("#undo").click();
  await page.waitForFunction(()=>document.querySelector("#sheet h1")?.textContent==="Dialog Paste");

  const name=page.locator('[data-p="name"]');
  const pastedIntoEditor=await page.evaluate(()=>{
    const target=document.querySelector('[data-p="name"]'),data=new DataTransfer();
    data.setData("text/plain","Should Not Import");
    target.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}));
    return document.querySelector("#sheet h1").textContent;
  });
  assert.equal(pastedIntoEditor,"Dialog Paste");
  await name.fill("Edited Name");
  const beforeBlur=await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem("creature-lib")||"{}")).find(item=>item.name==="Dialog Paste")?.name);
  assert.equal(beforeBlur,"Dialog Paste");
  await name.evaluate(el=>el.blur());
  await page.waitForFunction(()=>document.querySelector("#sheet h1")?.textContent==="Edited Name");
  assert.equal(await page.locator("#sheet h1").textContent(),"Edited Name");
  const afterBlur=await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem("creature-lib")||"{}")).find(item=>item.name==="Edited Name")?.name);
  assert.equal(afterBlur,"Edited Name");
  await page.locator("#undo").click();
  await page.waitForFunction(()=>document.querySelector("#sheet h1")?.textContent==="Dialog Paste");
  const library=await page.evaluate(()=>JSON.parse(localStorage.getItem("creature-lib")||"{}"));
  assert.ok(Object.values(library).some(item=>item.name==="Dialog Paste"));

  await page.evaluate(text=>{
    const data=new DataTransfer();data.setData("text/plain",text);
    document.body.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}));
  },[
    "Legendary Beast","Medium dragon, chaotic evil","Armor Class 16","Hit Points 90 (12d8 + 36)","Speed 40 ft.","Challenge 5 (1800 XP)","Odd orphaned paragraph that needs review.",
    "Legendary Actions","Tail Swipe. The beast makes a tail attack."
  ].join("\n"));
  await page.waitForFunction(()=>document.querySelector("#sheet h1")?.textContent==="Legendary Beast");
  assert.equal(await page.locator(".review-label").textContent(),"Review import");
  const intro=page.locator('[data-p="legendaryIntro"]');
  assert.match(await intro.textContent(),/can take 3 legendary actions/i);
  await intro.fill("The beast can take two legendary actions.");
  await intro.evaluate(el=>el.blur());
  assert.equal(await intro.textContent(),"The beast can take two legendary actions.");

  await page.setViewportSize({width:375,height:667});
  await page.locator('[popovertarget="out"]').click();
  await page.waitForFunction(()=>document.querySelector("#out")?.matches(":popover-open")&&document.querySelector("#out").style.left!=="");
  const exportBounds=await page.locator("#out").boundingBox();
  assert.ok(exportBounds);
  assert.ok(exportBounds.x>=0);
  assert.ok(exportBounds.x+exportBounds.width<=375);

  const [firstExport]=await Promise.all([page.waitForEvent("download"),page.locator('[data-dl="foundry"]').click()]);
  assert.match(firstExport.suggestedFilename(),/\\.json$/);
  for(const name of ["spell-uuids.js","spell-data.js","monster-feature-data.js","item-data.js","active-effects.js"])assert.ok(requested.includes(name),name+" should load only when Foundry export is requested");

  await page.evaluate(text=>{
    const data=new DataTransfer();data.setData("text/plain",text);
    document.body.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}));
  },[
    "Unmatched Spell Test","Medium humanoid, neutral","Armor Class 12","Hit Points 10 (2d8 + 2)","Speed 30 ft.",
    "STR 10 (+0) DEX 10 (+0) CON 10 (+0) INT 14 (+2) WIS 10 (+0) CHA 10 (+0)","Challenge 1 (200 XP)",
    "Traits","Spellcasting. The mage is a 1st-level spellcaster. Its spellcasting ability is Intelligence.",
    "1/day: Unlisted Spell"
  ].join("\\n"));
  await page.waitForFunction(()=>document.querySelector("#sheet h1")?.textContent==="Unmatched Spell Test");
  await page.locator('[popovertarget="out"]').click();
  const [secondExport]=await Promise.all([page.waitForEvent("download"),page.locator('[data-dl="foundry"]').click()]);
  assert.match(secondExport.suggestedFilename(),/\\.json$/);
  await page.waitForFunction(()=>document.querySelector("#msg")?.textContent.includes("Unlisted Spell"));

});
