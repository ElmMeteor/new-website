import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolveSiteBase, publicUrl } from "../src/config/site.ts";
import { routeHref } from "../src/router/routes.ts";

const read = name => JSON.parse(readFileSync(new URL("../" + name, import.meta.url), "utf8"));

// 同一相对构建在任意域名、目录和 hash 页面中均能推导正确的资源根路径。
test("portable build resolves site resources and links from the actual entry document", () => {
  for (const [url, expected] of [
    ["https://example.invalid/#hero", "/"],
    ["https://example.invalid/index.html#contact", "/"],
    ["https://example.invalid/handover/demo/#recruitment", "/handover/demo/"],
    ["https://example.invalid/handover/demo/index.html?source=test#hero", "/handover/demo/"],
    ["https://another.invalid/任意目录/#hero", "/%E4%BB%BB%E6%84%8F%E7%9B%AE%E5%BD%95/"],
  ]) {
    const base = resolveSiteBase("./", url);
    assert.equal(base, expected);
    assert.equal(publicUrl("data/company.json", base), expected + "data/company.json");
    assert.equal(routeHref("systemDevelopment", base), expected + "#system-development");
  }
  assert.equal(resolveSiteBase("./"), "/");
  assert.equal(resolveSiteBase("/custom"), "/custom/");
});

// 网站开发依赖及标准构建命令中不再包含特定代码托管平台的发布工具。
test("package and lockfile are independent of GitHub Pages deployment", () => {
  const pkg = read("package.json");
  const lock = read("package-lock.json");
  assert.ok(!("homepage" in pkg));
  assert.ok(!("deploy" in pkg.scripts));
  assert.ok(!("predeploy" in pkg.scripts));
  assert.ok(!("gh-pages" in pkg.devDependencies));
  assert.ok(!Object.keys(lock.packages).some(path => path.split("/").includes("gh-pages")));
  assert.deepEqual(lock.packages[""].devDependencies, pkg.devDependencies);
  for (const command of ["dev", "test", "build", "preview", "test:browser", "handover"]) {
    assert.ok(pkg.scripts[command]);
  }
});
