import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCompanyData } from "../src/validators/companyData.ts";
import { initializeCompanyData } from "../src/data/company.ts";
import { getCompanyOverview, formatCapital } from "../src/data/companyView.ts";
import { escapeHtml } from "../src/utils/escapeHtml.ts";
import { LocalCompanyRepository } from "../src/repositories/localCompanyRepository.ts";

const raw = JSON.parse(readFileSync(new URL("../public/data/company.json", import.meta.url), "utf8"));
test("validate approved company data and preserve Japanese display", async () => {
  const company = parseCompanyData(raw);
  await initializeCompanyData({ getCompany: async () => company });
  const ja = getCompanyOverview();
  assert.equal(ja.name, "株式会社弘毅インターナショナル");
  assert.equal(ja.capital, "1000万円");
  assert.equal(ja.established, "2010年5月");
  assert.equal(ja.hours, "Mon-Fri 9:00－18:00");
  assert.equal(ja.location, "〒812-0012 福岡市博多区博多駅中央街8番1号\nJRJP博多ビル 3F");
  assert.equal(ja.phone, "092-686-8911");
  assert.equal(getCompanyOverview("zh").capital, "1000万日元");
  assert.equal(getCompanyOverview("en").capital, "JPY 10,000,000");
  assert.equal(getCompanyOverview("en").established, "May 2010");
  assert.equal(getCompanyOverview("en").ceo, "Weng Yilin");
  assert.equal(getCompanyOverview("en").partnerCompany, "Kae Shoji Co., Ltd.");
  assert.equal(getCompanyOverview("zh").recruitmentPerson, "林");
  assert.equal(getCompanyOverview("en").recruitmentPerson, "Hayashi");
  assert.equal(ja.ceo, "翁　儀林");
  assert.equal(ja.partnerCompany, "株式会社華栄商事");
  assert.equal(ja.recruitmentPerson, "はやし");
  assert.equal(formatCapital({amount: 12345, currency: "JPY"}, "ja"), "12,345円");
});
test("reject invalid values, missing translations and unsafe map URLs", () => {
  const bad = structuredClone(raw); delete bad.nameLines.en;
  assert.throws(() => parseCompanyData(bad), /nameLines.en/);
  assert.throws(() => parseCompanyData({...raw, capital: {amount: -1, currency: "JPY"}}), /capital.amount/);
  assert.throws(() => parseCompanyData({...raw, address: {...raw.address, mapEmbedUrl: "javascript:alert(1)"}}), /mapEmbedUrl/);
});
test("repository loads and validates a response, handles non-OK response", async (t) => {
  const repo = new LocalCompanyRepository("https://example.invalid/data/company.json");
  const mock = t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify(raw), {status: 200}));
  assert.deepEqual(await repo.getCompany(), raw);
  mock.mock.mockImplementation(async () => new Response("", {status: 404}));
  await assert.rejects(repo.getCompany(), /404/);
});
test("external HTML text and attribute values are escaped", () => {
  assert.equal(escapeHtml('<img src="x" onerror=\'a&b\'>'), "&lt;img src=&quot;x&quot; onerror=&#39;a&amp;b&#39;&gt;");
});
