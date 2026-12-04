import test from "node:test";
import assert from "node:assert/strict";
import { ROUTES, routeId, routeHash, routeHref, findRoute, resolvePage, findHomeAnchor } from "../src/router/routes.ts";
import { HEADER_ROUTES, FOOTER_GROUPS } from "../src/router/navigation.ts";

// 确保旧地址兼容、路由唯一，首页锚点解析到同一页面。
test("all existing hash routes are unique and backward compatible", () => {
  const expected = {
  "hero": "hero",
  "services": "works",
  "vision": "about",
  "message": "message",
  "company": "company",
  "recruit": "recruit",
  "contact": "contact",
  "systemDevelopment": "system-development",
  "itDxSupport": "it-dx-support",
  "internationalTrade": "international-trade",
  "recyclingBusiness": "recycling-business",
  "recruitment": "recruitment",
  "privacyPolicy": "privacy-policy"
};
  assert.deepEqual(Object.fromEntries(Object.keys(ROUTES).map(key => [key, routeId(key)])), expected);
  assert.equal(new Set(Object.keys(ROUTES).map(routeHash)).size, 13);
  for (const key of Object.keys(ROUTES)) {
    assert.equal(findRoute(routeHash(key)), key);
    assert.equal(resolvePage(routeHash(key)), ROUTES[key].page);
    assert.equal(routeHref(key, "/new-website/"), "/new-website/#" + expected[key]);
  }
  for (const hash of ["", "#", "#unknown", "#SYSTEM-DEVELOPMENT"]) assert.equal(resolvePage(hash), "home");
});

// 保留已有导航顺序与页脚分组。
test("navigation configuration retains existing link order", () => {
  assert.deepEqual(HEADER_ROUTES, ["hero", "services", "company", "recruit", "contact"]);
  assert.deepEqual(FOOTER_GROUPS.map(group => group.routes), [
    ["systemDevelopment", "internationalTrade", "itDxSupport", "recyclingBusiness"],
    ["message", "company"], ["recruitment"], ["contact"], ["privacyPolicy"]
  ]);
  for (const key of [...HEADER_ROUTES, ...FOOTER_GROUPS.flatMap(group => group.routes)]) assert.ok(ROUTES[key]);
});

// 其他页面与外部链接不由首页的平滑滚动处理。
test("anchor navigation handles only same-document home destinations", () => {
  const url = "https://example.invalid/new-website/#hero";
  assert.equal(findHomeAnchor("#company", url), "company");
  assert.equal(findHomeAnchor("/new-website/#works", url), "services");
  assert.equal(findHomeAnchor("#recruitment", url), undefined);
  assert.equal(findHomeAnchor("https://other.invalid/new-website/#contact", url), undefined);
  assert.equal(findHomeAnchor("/other/#contact", url), undefined);
  assert.equal(findHomeAnchor("?x=1#contact", url), undefined);
  assert.equal(findHomeAnchor("#unknown", url), undefined);
});
