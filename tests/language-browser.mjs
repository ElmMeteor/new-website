import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

// 在构建后的本地预览中测试真实 DOM；禁止向外部网站发送请求。
// 由通用浏览器测试脚本传入预览地址；直接执行时默认测试根目录。
const base = process.env.SITE_TEST_URL ?? "http://127.0.0.1:4173/";
const read = file => JSON.parse(readFileSync(new URL("../public/data/" + file + ".json",import.meta.url),"utf8"));
const common = read("common");
const company = read("company");
const titles = {
  "system-development":read("system").title,
  "it-dx-support":company.services.dx,
  "international-trade":read("internationalTrade").title,
  "recycling-business":read("recyclingBusiness").title,
  "recruitment":common.recruit,
  "privacy-policy":common.privacy,
};
for(let i=0;i<60;i++){
  try { if((await fetch(base)).ok) break; } catch {}
  if(i===59) throw Error("Preview server unavailable");
  await new Promise(resolve=>setTimeout(resolve,500));
}

const browser=await chromium.launch({headless:true});
try {
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
    const context=await browser.newContext({viewport});
    const page=await context.newPage();
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    await page.route("**/*",route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
    const selector=page.locator("#site-language");
    async function language(lang){
      await selector.selectOption(lang);
      await page.waitForFunction(expected=>document.documentElement.lang===expected,lang==="zh"?"zh-CN":lang);
      assert.equal(await selector.inputValue(),lang);
      const bounds=await selector.boundingBox();
      assert.ok(bounds && bounds.x>=0 && bounds.x+bounds.width<=viewport.width+1,"language selector outside viewport");
    }
    await page.goto(base+"#contact");
    await selector.waitFor();
    assert.equal(await selector.inputValue(),"ja");
    await page.locator("#contact-company").fill("Example Draft");
    await page.locator("#contact-message").fill("Draft text");
    await page.locator("#privacy-consent").check();
    const originalHash=await page.evaluate(()=>location.hash);
    await language("zh");
    assert.equal(await page.locator("#contact-company").inputValue(),"Example Draft");
    assert.equal(await page.locator("#contact-message").inputValue(),"Draft text");
    assert.equal(await page.locator("#privacy-consent").isChecked(),true);
    assert.equal(await page.locator('#contact-form button[type="submit"]').isDisabled(),true);
    assert.equal(await page.evaluate(()=>location.hash),originalHash);
    await language("en");
    assert.equal(await page.locator("#contact-company").inputValue(),"Example Draft");
    assert.equal(await page.locator('#contact-form button[type="submit"]').isDisabled(),true);
    await page.reload();
    await selector.waitFor();
    assert.equal(await selector.inputValue(),"en");
    assert.equal(await page.locator("#contact-company").inputValue(),"");
    assert.equal(await page.evaluate(()=>localStorage.getItem("koki-website-language")),"en");

    // 每种语言打开所有六个子页面，确认实际首屏标题、当前语言和 URL 一致。
    for(const lang of ["ja","zh","en"]){
      await language(lang);
      for(const [hash,title] of Object.entries(titles)){
        await page.goto(base+"#"+hash);
        await page.waitForFunction(expected=>document.querySelector("h1")?.textContent?.trim()===expected,title[lang]);
        assert.equal(await selector.inputValue(),lang);
        assert.equal(await page.evaluate(()=>location.hash),"#"+hash);
        const box=await page.locator("h1").boundingBox();
        assert.ok(box && box.x>=-1 && box.x+box.width<=viewport.width+1,"title box outside viewport: "+hash);
      }
      await page.goto(base+"#hero");
      await page.locator(".koki-hero-title").waitFor();
      assert.equal(await selector.inputValue(),lang);
    }
    assert.deepEqual(errors,[]);
    // 模拟公开 JSON 请求失败，确认三语启动错误提示独立于外部资料。
    await page.route("**/data/company.json",route=>route.fulfill({status:503,body:"Unavailable"}));
    await page.reload();
    await page.getByRole("alert").waitFor();
    assert.match(await page.getByRole("alert").textContent(),/Unable to load/);
    await page.unroute("**/data/company.json");
    await page.getByRole("button",{name:"Reload",exact:true}).click();
    await selector.waitFor();
    assert.equal(await selector.inputValue(),"en");
    await context.close();
    console.log("Browser language smoke passed:",viewport.width,viewport.height);
  }
} finally { await browser.close(); }
