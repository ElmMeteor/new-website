import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

// 只测试本地构建产物。第三方字体、地图和邮件接口全部隔离，不产生真实外部访问。
// 由通用浏览器测试脚本传入预览地址；直接执行时默认测试根目录。
const base = process.env.SITE_TEST_URL ?? "http://127.0.0.1:4173/";
const origin = new URL(base).origin;
const read = name => JSON.parse(readFileSync(new URL("../public/data/" + name + ".json", import.meta.url), "utf8"));
const common = read("common");
const company = read("company");
const home = read("home");
const contact = read("contact");
const recruitment = read("recruitment");
// 图片名与实际用途对应；业务和招聘的首页/详情页必须共用描述。
const updatedImages = {
  "hero": ["hero-ai-technology.jpg", home.hero.imageAlt],
  "system-development": ["service-system-analytics.jpg", common.systemImageAlt],
  "it-dx-support": ["service-dx-partnership.jpg", common.dxImageAlt],
  "recruitment": ["recruit-office-building.jpg", common.recruitImageAlt],
};
const routes = {
  "system-development": read("system").title,
  "it-dx-support": company.services.dx,
  "international-trade": read("internationalTrade").title,
  "recycling-business": read("recyclingBusiness").title,
  "recruitment": common.recruit,
  "privacy-policy": common.privacy,
};
const anchors = ["hero","works","about","message","company","recruit","contact"];
// 使用本机文件系统路径，兼容 Windows 和 Linux；各部署路径的截图分别保存。
const screenshots = process.env.SITE_TEST_SCREENSHOT_DIR ? resolve(process.env.SITE_TEST_SCREENSHOT_DIR) : fileURLToPath(new URL("../test-results/screenshots/", import.meta.url));
mkdirSync(screenshots, {recursive:true});

for(let i=0;i<60;i++){
  try { if((await fetch(base)).ok) break; } catch {}
  if(i===59) throw Error("Preview server unavailable");
  await new Promise(resolve=>setTimeout(resolve,500));
}

const browser = await chromium.launch({headless:true});

/** 为每种视口创建独立浏览器环境。外部访问默认禁止，表单测试再单独模拟指定 URL。 */
async function contextFor(viewport){
  const context=await browser.newContext({viewport,reducedMotion:"reduce"});
  await context.route("**/*",route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  return context;
}

/** 等待新页面挂载；仅用 URL 判断不足以确认旧 DOM 已被替换。 */
async function waitPage(page,hash,title){
  await page.waitForFunction(({hash,title})=>location.hash==="#"+hash &&
    !!document.getElementById(hash) &&
    (title===undefined || document.querySelector("h1")?.textContent?.trim()===title),{hash,title});
}

/** 检查页面内图片已经成功解码，且手机端未生成桌面图片节点。 */
async function checkImages(page,mobile){
  if(mobile){
    assert.equal(await page.locator("#app img").count(),0,"mobile should omit desktop images");
  }else{
    assert.ok(await page.locator("#app img").count()>0,"desktop image missing");
    await page.waitForFunction(()=>Array.from(document.querySelectorAll("#app img")).every(img=>img.complete&&img.naturalWidth>0));
  }
}

/** 截图前逐段滚动，使懒显示区域触发原有淡入逻辑；截图仅供人工视觉检查。 */
async function screenshot(page,name){
  await page.evaluate(async()=>{
    const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    for(let y=0;y<document.documentElement.scrollHeight;y+=Math.max(200,innerHeight*0.65)){
      scrollTo({top:y,behavior:"instant"});
      await frame();
    }
    scrollTo({top:0,behavior:"instant"});
    await frame();
  });
  await page.screenshot({path:join(screenshots,name+".png"),fullPage:true,animations:"disabled"});
}

/** 验证真实浏览器中的表单行为。拦截 POST，在本地生成成功、HTTP 错误和网络失败。 */
async function testForm(page,lang){
  let calls=0,mode="failure",release;
  const gate=new Promise(resolve=>{release=resolve;});
  const endpoint="https://formspree.io/f/xqegyzrb";
  await page.route(endpoint,async route=>{
    calls++;
    const request=route.request();
    assert.equal(request.method(),"POST");
    const body=request.postData()??"";
    assert.ok(body.includes("Regression Test"));
    assert.match(body,/name="_language"\r?\n\r?\n/);
    assert.ok(body.includes("\r\n"+lang+"\r\n")||body.includes("\n"+lang+"\n"));
    if(mode==="network"){await route.abort();return;}
    if(mode==="success")await gate;
    await route.fulfill({status:mode==="success"?200:422,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:mode==="success"?'{}':'{"error":"Mock rejection"}'});
  });
  const form=page.locator("#contact-form");
  const button=form.locator('button[type="submit"]');
  const status=page.locator("#form-status");
  try{
    await page.locator("#contact-company").fill("Regression Test");
    await page.locator("#name").fill("Test User");
    await page.locator("#email").fill("test@example.invalid");
    await page.locator("#phone").fill("invalid");
    await page.locator("#contact-message").fill("Mock only");
    await page.locator("#privacy-consent").check();
    await button.click();
    await page.waitForFunction(expected=>document.querySelector("#form-status")?.textContent===expected,contact.invalidPhone[lang]);
    assert.equal(calls,0);
    await page.locator("#phone").fill("092-000-0000");
    await button.click();
    await page.waitForFunction(()=>document.querySelector("#form-status")?.textContent==="Mock rejection");
    assert.equal(await page.locator("#contact-company").inputValue(),"Regression Test");
    assert.equal(await button.isEnabled(),true);

    mode="network";
    await button.click();
    await page.waitForFunction(expected=>document.querySelector("#form-status")?.textContent===expected,contact.networkError[lang]);
    assert.equal(await page.locator("#contact-message").inputValue(),"Mock only");

    mode="success";
    await button.click();
    await page.waitForFunction(()=>document.querySelector("#contact-form")?.getAttribute("aria-busy")==="true");
    assert.equal(await button.isDisabled(),true);
    // 直接触发第二次 submit 也必须被 pending 拦截，不仅依靠禁用按钮。
    await form.evaluate(node=>node.dispatchEvent(new Event("submit",{cancelable:true,bubbles:true})));
    const other=lang==="en"?"zh":"en";
    await page.locator("#site-language").selectOption(other);
    assert.equal(await page.locator("#site-language").inputValue(),lang);
    assert.equal(await page.locator("#site-language-notice").textContent(),common.languageBusy[lang]);
    release();
    await page.waitForFunction(expected=>document.querySelector("#form-status")?.textContent===expected,contact.success[lang]);
    assert.equal(await page.locator("#contact-company").inputValue(),"");
    assert.equal(await button.isEnabled(),true);
    assert.equal(calls,3,"exactly three mocked HTTP requests");
  }finally{
    release();
    await page.unroute(endpoint);
  }
}

/** 主回归矩阵：两种代表性屏幕、三种语言、七个页面，共 42 个页面组合。 */
try{
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
    for(const lang of ["ja","zh","en"]){
      const context=await contextFor(viewport);
      const page=await context.newPage();
      const errors=[],localFailures=[];
      page.on("pageerror",error=>errors.push(error.message));
      page.on("response",response=>{
        if(new URL(response.url()).origin===origin&&response.status()>=400)localFailures.push(response.url());
      });
      const mobile=viewport.width<=768;
      const name=viewport.width+"-"+lang;
      try{
        await page.goto(base+"#hero");
        await page.locator("#site-language").selectOption(lang);
        await page.waitForFunction(expected=>document.documentElement.lang===expected,lang==="zh"?"zh-CN":lang);
        await waitPage(page,"hero");
        assert.deepEqual(await page.locator("#app > section").evaluateAll(nodes=>nodes.map(node=>node.id)),anchors);
        assert.equal(await page.locator("#works .koki-service-card").count(),4);
        assert.equal(await page.locator("#company .koki-company-list dd").nth(4).textContent(),lang==="en"?"JPY 10,000,000":lang==="zh"?"1000万日元":"1000万円");
        assert.equal(await page.locator("#company .koki-company-list dd").nth(5).textContent(),company.phone);
        assert.equal(await page.locator("#company .koki-company-list dd").nth(6).textContent(),company.email);
        assert.equal(await page.locator("#hero h1").textContent().then(s=>s.trim().replace(/\s+/g," ")),(home.hero.firstLine[lang]+home.hero.secondLine[lang]).replaceAll("{future}",home.future[lang]));
        await checkImages(page,mobile);
        if (!mobile) {
          // 首页和详情页必须引用同一张图片及同一语种描述。
          for (const [selector,key] of [["#hero .hero-bg","hero"],['[data-business="system"] img',"system-development"],['[data-business="dx"] img',"it-dx-support"],["#recruit img","recruitment"]]) {
            const [name,alt] = updatedImages[key];
            const img = page.locator(selector);
            assert.ok((await img.getAttribute("src")).endsWith("/"+name));
            assert.equal(await img.getAttribute("alt"),alt[lang]);
          }
          assert.equal(await page.locator("#recruit img").evaluate(img=>getComputedStyle(img).objectFit),"contain");
        }
        if(mobile)assert.equal(await page.locator(".koki-mobile-wordmark").isVisible(),true);
        // 访问首页导航，确保手机菜单展开/收起及锚点跳转真实可用。
        if(mobile){
          const toggle=page.locator("#headerMenuButton");
          await toggle.click();
          assert.equal(await toggle.getAttribute("aria-expanded"),"true");
          await page.locator('#mobileNav a[href$="#company"]').click();
          assert.equal(await toggle.getAttribute("aria-expanded"),"false");
        }else{
          await page.locator('#header .header-nav-link[href$="#company"]').click();
        }
        await waitPage(page,"company");
        await page.waitForFunction(()=>Math.abs(document.querySelector("#company").getBoundingClientRect().top-document.querySelector("#header").getBoundingClientRect().height)<80);
        await screenshot(page,name+"-home");

        // 用页脚实际链接进入每个子页面，验证路由、主标题、图片、导航与页脚。
        for(const [hash,title] of Object.entries(routes)){
          await page.locator('footer a[href$="#'+hash+'"]').click();
          await waitPage(page,hash,title[lang]);
          assert.equal(await page.locator("#site-language").inputValue(),lang);
          assert.equal(await page.locator("#header").count(),1);
          assert.equal(await page.locator("footer").count(),1);
          await checkImages(page,mobile);
          if (!mobile && updatedImages[hash]) {
            const [name,alt] = updatedImages[hash];
            const img = page.locator(".dx-hero-image img");
            assert.ok((await img.getAttribute("src")).endsWith("/"+name));
            assert.equal(await img.getAttribute("alt"),alt[lang]);
            if(hash==="recruitment") assert.equal(await img.evaluate(el=>getComputedStyle(el).objectFit),"contain");
          }
          if(hash==="privacy-policy" && !mobile) {
            assert.ok((await page.locator(".dx-hero-image img").getAttribute("src")).endsWith("/vision-technology.jpg"));
          }
          if(hash==="recruitment") {
            const expected = recruitment.rows.find(row=>row.label.ja==="業務内容").values[0][lang];
            assert.ok((await page.locator(".unified-recruitment-table").textContent()).includes(expected));
          }
          await screenshot(page,name+"-"+hash);
        }

        // 浏览器历史必须能跨页面返回和前进。
        await page.goBack();
        await waitPage(page,"recruitment",routes.recruitment[lang]);
        await page.goForward();
        await waitPage(page,"privacy-policy",routes["privacy-policy"][lang]);
        await page.locator('footer a[href$="#contact"]').click();
        await waitPage(page,"contact");
        await testForm(page,lang);
        // 未知 hash 回到首页，语言偏好不改变。
        await page.evaluate(()=>{location.hash="#unknown-regression";});
        await page.locator("#hero").waitFor();
        assert.equal(await page.locator("#site-language").inputValue(),lang);
        assert.deepEqual(errors,[]);
        assert.deepEqual(localFailures,[]);
        console.log("Site regression passed:",viewport.width,lang,"7 pages, navigation, mocked form");
      }finally{await context.close();}
    }
  }
  // 缺失子页资料也必须在首次启动时拒绝，不允许先显示看似正常的首页。
  const invalidCases = [
    ["system", d => { delete d.presentation; }, "system.presentation"],
    ["home", d => { d.hero.slogan.en = "Missing reference"; }, "home.hero.slogan.en"],
    ["contact", d => { delete d.submit.zh; }, "contact.submit.zh"],
  ];
  for (const [file, mutate, field] of invalidCases) {
    const context = await contextFor({width:1280,height:800});
    try {
      const page = await context.newPage();
      const errors = [];
      page.on("console", message => {
        if (message.type() === "error") errors.push(message.text());
      });
      const pattern = "**/data/" + file + ".json";
      await page.route(pattern, route => {
        const data = read(file);
        mutate(data);
        return route.fulfill({contentType:"application/json",body:JSON.stringify(data)});
      });
      await page.goto(base+"#hero");
      await page.getByRole("alert").waitFor();
      assert.match(await page.getByRole("alert").textContent(), /読み込めません/);
      assert.equal(await page.locator("#header").count(), 0);
      assert.ok(errors.some(message => message.includes(field)), "missing error path: " + field);
      await page.unroute(pattern);
      await page.getByRole("button",{name:"再読み込み",exact:true}).click();
      await waitPage(page,"hero");
      console.log("Invalid data startup rejection and retry passed:",field);
    } finally { await context.close(); }
  }

  // 单独模拟真正的运行时渲染异常，继续验证路由错误与浏览器历史恢复。
  const context=await contextFor({width:1280,height:800});
  try{
    const page=await context.newPage();
    await page.goto(base+"#hero");
    await page.locator("#site-language").waitFor();
    // 仅在测试中让下一次系统开发页面的 DOM 写入失败，其他页面仍使用真实 DOM。
    await page.evaluate(()=>{
      const app=document.querySelector("#app");
      const descriptor=Object.getOwnPropertyDescriptor(Element.prototype,"innerHTML");
      Object.defineProperty(app,"innerHTML",{
        configurable:true,
        get(){return descriptor.get.call(this);},
        set(value){
          if(value.includes('id="system-development"')){
            delete this.innerHTML;
            throw new Error("Simulated runtime rendering failure");
          }
          descriptor.set.call(this,value);
        },
      });
    });
    await page.locator('footer a[href$="#system-development"]').click();
    await page.getByRole("alert").waitFor();
    assert.match(await page.getByRole("alert").textContent(),/ページを表示できません/);
    await page.goBack();
    await waitPage(page,"hero");
    assert.equal(await page.locator("#site-language").inputValue(),"ja");
    console.log("Runtime route failure and history recovery passed");
  }finally{await context.close();}
}finally{await browser.close();}
