import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

// 检查首页仍按批准的顺序组装，且各区域由独立模块提供。
test("home page composes independent sections in the approved order", () => {
  const entry = read("src/pages/home.ts");
  const sections = [
    ["hero", "renderHeroSection", "hero"],
    ["services", "renderWorksSection", "services"],
    ["vision", "renderAboutSection", "vision"],
    ["message", "renderMessageSection", "message"],
    ["company", "renderCompanyOverviewSection", "company"],
    ["recruit", "renderRecruitSection", "recruit"],
    ["contact", "renderContactSection", "contact"],
  ];
  let last = entry.indexOf("return mountPage(app, [");
  assert.ok(last >= 0);
  for (const [file, fn, id] of sections) {
    const source = read("src/pages/home/" + file + ".ts");
    assert.ok(source.includes("export function " + fn + "("));
    assert.ok(source.includes('id="${routeId("' + id + '")}"'));
    const index = entry.indexOf(fn + "(),", last);
    assert.ok(index > last, fn + " is missing or out of order");
    last = index;
  }
  assert.ok(entry.indexOf("isHome: true", last) > last);
});

// 检查 CSS 入口引用的模块真实存在，且没有重复导入。
test("stylesheet entry references distinct existing style modules", () => {
  const entry = read("src/style.css");
  const imports = [...entry.matchAll(/@import "\.\/(styles\/[^"]+)";/g)].map(match => match[1]);
  assert.ok(imports.length > 1);
  assert.equal(new Set(imports).size, imports.length);
  assert.equal(imports[0], "styles/base.css");
  for (const path of imports) assert.ok(existsSync(new URL("../src/" + path, import.meta.url)), path);
});
