import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initializeContent, getLocalizedContent, validateLocalizedContent } from "../src/data/content.ts";
import { internationalTradeData } from "../src/data.internationalTrade.ts";

const files = ["system", "internationalTrade", "itDxSupport", "recyclingBusiness", "common", "home", "contact", "recruitment", "privacyPolicy"];
const readContent = (file) => JSON.parse(readFileSync(new URL("../public/data/" + file + ".json", import.meta.url), "utf8"));

// 检查已迁移的各业务文件：同一文件内相同三语文本只定义一次。
// 不把不同业务文件中含义独立的文案机械合并。
test("business content has no duplicated multilingual entries within a file", () => {
  for (const file of files) {
    const raw = readContent(file);
    validateLocalizedContent(raw, file);
    const seen = new Map();
    function walk(value, path) {
      if (value === null || typeof value !== "object") return;
      if ("ja" in value && "zh" in value && "en" in value) {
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
