import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initializeContent, getLocalizedContent } from "../src/data/content.ts";
import { contentFiles, validateContentFile } from "../src/validators/contentData.ts";
import { readJson } from "../src/data/readJson.ts";
import { internationalTradeData } from "../src/data.internationalTrade.ts";

const files = contentFiles;
const readContent = (file) => JSON.parse(readFileSync(new URL("../public/data/" + file + ".json", import.meta.url), "utf8"));

// 跨全部公开数据文件检查重复三语字符串，防止相同资料被分散维护。
test("public content has no duplicated multilingual strings across files", () => {
  const seen = new Map();
  for (const file of [...files, "company"]) {
    const raw = readContent(file);
    if (file !== "company") validateContentFile(file, raw);
    function walk(value, path) {
      if (value === null || typeof value !== "object") return;
      if (typeof value.ja === "string" && typeof value.zh === "string" && typeof value.en === "string") {
        const key = JSON.stringify([value.ja, value.zh, value.en]);
        assert.ok(!seen.has(key), path + " duplicates " + seen.get(key));
        seen.set(key, path);
        return;
      }
      for (const [key, child] of Object.entries(value)) walk(child, path + "." + key);
    }
    walk(raw, file);
  }
});

// 模拟网站启动时加载 JSON，验证国际贸易资料可以被多个显示区域共用。
test("international trade uses single sourcing and consulting content in all languages", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    const file = new URL(url).pathname.split("/").at(-1).replace(/\.json$/, "");
    return new Response(JSON.stringify(readContent(file)), {status: 200});
  });
  await initializeContent("https://example.invalid/");
  const raw = readContent("internationalTrade");
  for (const language of ["ja", "zh", "en"]) {
    const view = getLocalizedContent("internationalTrade", language);
    assert.deepEqual(Object.keys(view), ["title", "lead", "sourcingDescription", "consultingParagraphs", "closingTitle", "presentation"]);
    assert.equal(view.lead, raw.lead[language]);
    assert.equal(view.sourcingDescription, raw.sourcingDescription[language]);
    assert.deepEqual(view.consultingParagraphs, raw.consultingParagraphs.map((p) => p[language]));
    assert.equal(view.consultingParagraphs.length, 3);
  }
  assert.equal(internationalTradeData.sourcingDescription, raw.sourcingDescription.ja);
  assert.deepEqual(internationalTradeData.consultingParagraphs, raw.consultingParagraphs.map((p) => p.ja));
});

/** 遍历实际数据中的必填字段，逐一删除后确认启动契约报告完整路径。 */
test("every required business field is checked, including nested fields and translations", () => {
  for (const file of files) {
    const raw = readContent(file);
    assert.doesNotThrow(() => validateContentFile(file, raw));
    function walk(value, keys) {
      if (value === null || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach((entry, index) => walk(entry, [...keys, index]));
        return;
      }
      for (const key of Object.keys(value)) {
        const path = [...keys, key];
        // 隐私条款的列表和联系方式标识属于明确允许的可选字段。
        if (!(file === "privacyPolicy" && ["items", "showContact"].includes(key))) {
          const bad = structuredClone(raw);
          const parent = keys.reduce((node, k) => node[k], bad);
          delete parent[key];
          assert.throws(() => validateContentFile(file, bad), error =>
            error.message.includes([file, ...path].join(".")), [file, ...path].join("."));
        }
        walk(value[key], path);
      }
    }
    walk(raw, []);
  }
});

// 类型、数组下限、未知字段、未知语言及模板参数均应在启动时被拒绝。
test("reject malformed content shapes and placeholder contracts", () => {
  const cases = [
    ["system", d => { d.services = {}; }, "system.services"],
    ["system", d => { d.vision = []; }, "system.vision"],
    ["home", d => { d.recruit.tags = []; }, "home.recruit.tags"],
    ["home", d => { d.hero.slogan.en = "No company parameter"; }, "home.hero.slogan.en"],
    ["home", d => { d.hero.secondLine.zh = "{future} {future}"; }, "home.hero.secondLine.zh"],
    ["home", d => { d.vision.paragraphs = d.vision.paragraphs.map(() => ({ja:"文",zh:"文",en:"Text"})); }, "home.vision.paragraphs"],
    ["common", d => { d.copyright.ja = "{year} {wrong}"; }, "common.copyright.ja"],
    ["contact", d => { d.consent.en = "{privacy"; }, "contact.consent.en"],
    ["contact", d => { d.info.en = "  "; }, "contact.info.en"],
    ["contact", d => { d.info.fr = "Unexpected"; }, "contact.info.fr"],
    ["recruitment", d => { d.rows[0].values = [42]; }, "recruitment.rows.0.values.0"],
    ["privacyPolicy", d => { d.sections[0].showContact = "true"; }, "privacyPolicy.sections.0.showContact"],
    ["itDxSupport", d => { d.servcies = []; }, "itDxSupport.servcies"],
  ];
  for (const [file, mutate, path] of cases) {
    const bad = readContent(file);
    mutate(bad);
    assert.throws(() => validateContentFile(file, bad), error => error.message.includes(path), path);
  }
  // 翻译允许改变参数语序；合法增加业务条目不会被硬编码的数量限制。
  const common = readContent("common");
  common.copyright.en = "{company} {year}";
  assert.doesNotThrow(() => validateContentFile("common", common));
  const system = readContent("system");
  system.services.push(structuredClone(system.services[0]));
  assert.doesNotThrow(() => validateContentFile("system", system));
});

// 同一读取函数区分网络、HTTP 和解析错误；错误日志保留文件名但不复制原始响应。
test("shared JSON reader reports failure source and preserves causes", async () => {
  const url = "https://example.invalid/data/home.json";
  const cause = new Error("offline");
  await assert.rejects(readJson(url, "home.json", async () => { throw cause; }),
    error => error.message.includes("home.json (network)") && error.cause === cause);
  await assert.rejects(readJson(url, "home.json", async () => new Response("", {status: 503})), /home\.json \(HTTP 503\)/);
  await assert.rejects(readJson(url, "home.json", async () => new Response("{broken")), /Invalid JSON: home\.json/);
  assert.deepEqual(await readJson(url, "home.json", async (_url, options) => {
    assert.equal(options.cache, "no-cache");
    return new Response('{"ok":true}');
  }), {ok:true});
});

// 一份文件出错时不能以部分新数据覆盖此前完整缓存；修复后可以重新初始化。
test("content initialization rejects incomplete data and commits only complete snapshots", async t => {
  let broken = false;
  const mock = t.mock.method(globalThis, "fetch", async url => {
    const file = new URL(url).pathname.split("/").at(-1).replace(/\.json$/, "");
    const value = readContent(file);
    if (broken && file === "system") delete value.presentation;
    if (broken && file === "home") value.hero.firstLine.en = "Changed";
    return new Response(JSON.stringify(value));
  });
  await initializeContent("https://example.invalid/");
  const oldHome = getLocalizedContent("home", "en");
  broken = true;
  await assert.rejects(initializeContent("https://example.invalid/"), /system\.presentation/);
  assert.deepEqual(getLocalizedContent("home", "en"), oldHome);
  broken = false;
  await initializeContent("https://example.invalid/");
  assert.deepEqual(getLocalizedContent("home", "en"), oldHome);
  assert.equal(mock.mock.calls.length, files.length * 3);
});

// 后备错误文案随应用打包，必须独立于公开资料并拥有全部三语。
test("bundled startup and error messages contain all three languages", () => {
  const fallback = JSON.parse(readFileSync(new URL("../src/data/bootstrap.json", import.meta.url), "utf8"));
  for (const key of ["loading", "failure", "retry", "pageFailure"]) {
    for (const language of ["ja", "zh", "en"]) {
      assert.equal(typeof fallback[key]?.[language], "string");
      assert.ok(fallback[key][language].trim());
    }
  }
});
