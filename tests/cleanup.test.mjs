import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root=fileURLToPath(new URL("../",import.meta.url));
function files(dir) {
  return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(join(dir,entry.name)):[join(dir,entry.name)]);
}

// 静态资源仅保留现有网站引用的文件；不将 Git 历史或文档作为运行时引用。
test("public image inventory matches current source references",()=>{
  const source=[...files(join(root,"src")),join(root,"index.html"),...files(join(root,"public/data"))]
    .filter(p=>/\.(ts|css|html|json)$/.test(p)).map(p=>readFileSync(p,"utf8")).join("\n");
  const assetDir=join(root,"public/assets");
  const names = readdirSync(assetDir);
  for(const name of names) {
    assert.ok(source.includes("assets/"+name),"unused image "+name);
    // JPEG 必须含真正的 JPEG 文件标记；只更改扩展名不能替代格式转换。
    if (name.endsWith(".jpg")) {
      const bytes = readFileSync(join(assetDir,name));
      assert.deepEqual([...bytes.subarray(0,3)],[0xff,0xd8,0xff],"invalid JPEG "+name);
    }
  }
  // 本次重命名使用原图的 Git blob，不留下第二份旧文件。
  for(const old of ["hero-it-team.jpg","recruit-team.jpg","service-system.jpg","service-dx.jpg"]) {
    assert.ok(!names.includes(old),"obsolete image "+old);
  }
  assert.ok(!existsSync(join(root,"src/data.ts")),"obsolete data barrel");
  for(const match of source.matchAll(/assets\/([\w.-]+\.(?:jpg|png|webp|svg))/g)) {
    assert.ok(existsSync(join(assetDir,match[1])),"missing image "+match[1]);
  }
});

// 确认被移除的旧选择器不会出现在任何现有模板或事件选择器中。
test("removed legacy styles have no runtime template references",()=>{
  const source=files(join(root,"src")).filter(p=>p.endsWith(".ts")).map(p=>readFileSync(p,"utf8")).join("\n");
  for(const name of ["about-title","about-quote-card-container","about-text","recycling-hero-pattern","recycling-sections-list","recycling-section-item","koki-recruitment-intro","koki-entry-panel","koki-recruitment-categories","recruitment-page-banner","recruitment-table-section","privacy-policy-banner","home-about-visual-reveal","home-serif-text","koki-recruitment-categories"]){
    assert.ok(!source.includes(name),"still referenced: "+name);
  }
  assert.ok(!source.includes('highlightLast'));
});
