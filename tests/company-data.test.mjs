// 使用 Node.js 内置测试和断言模块，不依赖第三方测试框架。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCompanyData } from "../src/validators/companyData.ts";
import { initializeCompanyData } from "../src/data/company.ts";
import { getCompanyOverview, formatCapital, formatEstablished } from "../src/data/companyView.ts";
import { escapeHtml } from "../src/utils/escapeHtml.ts";
import { LocalCompanyRepository } from "../src/repositories/localCompanyRepository.ts";

// 读取真实项目 JSON，作为测试输入。
const raw = JSON.parse(readFileSync(new URL("../public/data/company.json", import.meta.url), "utf8"));
// 正式资料只验证结构及显示一致性；维护时不需要修改测试预期值。
test("valid company data is reflected in Japanese display", async () => {
  const company = parseCompanyData(raw);
  await initializeCompanyData({ getCompany: async () => company });
  const view = getCompanyOverview();
  assert.equal(view.name, company.nameLines.join(""));
  assert.equal(view.englishName, company.englishName);
  assert.equal(view.capital, formatCapital(company.capital));
  assert.equal(view.established, formatEstablished(company.established));
  assert.equal(view.hours, company.businessHours.days + " " + company.businessHours.start.replace(/^0/, "") + "－" + company.businessHours.end);
  assert.equal(view.location, "〒" + company.address.postalCode + " " + company.address.lines.join("\n"));
  assert.equal(view.phone, company.phone);
  assert.equal(view.email, company.email);
  assert.equal(view.ceo, company.representative);
  assert.equal(view.partnerCompany, company.partner.name);
  assert.equal(view.recruitmentPerson, company.recruitmentContact.person);
  assert.deepEqual(view.services, ["system", "dx", "international", "recycling"].map(key => company.services[key]));
  assert.equal(view.serviceNames.dx, company.services.dx);
  assert.deepEqual(view.labels, company.labels);
});

// 使用独立的模拟数据验证日语格式，不依赖公司的实际金额及成立年月。
test("Japanese amount and date formatting use independent fixtures", () => {
  assert.equal(formatCapital({amount: 12000000, currency: "JPY"}), "1200万円");
  assert.equal(formatCapital({amount: 12345, currency: "JPY"}), "12,345円");
  assert.equal(formatCapital({amount: 0, currency: "JPY"}), "0万円");
  assert.equal(formatEstablished({year: 2008, month: 2}), "2008年2月");
});
// 测试二：确认缺失名称、负金额和恶意地图 URL 会被拒绝。
test("reject invalid values, missing fields and unsafe map URLs", () => {
  // 克隆测试数据，避免修改其他测试共享的原始对象。
  const bad = structuredClone(raw); delete bad.nameLines;
  assert.throws(() => parseCompanyData(bad), /nameLines/);
  const missingService = structuredClone(raw); delete missingService.services.dx;
  assert.throws(() => parseCompanyData(missingService), /expected object|services.dx/);
  assert.throws(() => parseCompanyData({...raw, capital: {amount: -1, currency: "JPY"}}), /capital.amount/);
  assert.throws(() => parseCompanyData({...raw, address: {...raw.address, mapEmbedUrl: "javascript:alert(1)"}}), /mapEmbedUrl/);
});
// 测试三：模拟 HTTP 成功及失败，不访问真实网络。
test("repository loads and validates a response, handles non-OK response", async (t) => {
  const repo = new LocalCompanyRepository("https://example.invalid/data/company.json");
  // mock 替换 fetch，返回受控的响应；测试结束后由测试框架恢复。
  const mock = t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify(raw), {status: 200}));
  assert.deepEqual(await repo.getCompany(), raw);
  // 模拟 404，确认 Repository 拒绝该请求并报告状态码。
  mock.mock.mockImplementation(async () => new Response("", {status: 404}));
  await assert.rejects(repo.getCompany(), /404/);
});
// 测试四：检查 HTML 特殊字符全部转换为实体，防止标签或属性注入。
test("external HTML text and attribute values are escaped", () => {
  assert.equal(escapeHtml('<img src="x" onerror=\'a&b\'>'), "&lt;img src=&quot;x&quot; onerror=&#39;a&amp;b&#39;&gt;");
});

// 将来替换成 API Repository 时，即使实现忘记验证，数据入口仍然拒绝非法公司资料。
test("company initialization validates every repository and retains previous valid data", async () => {
  await initializeCompanyData({getCompany: async () => structuredClone(raw)});
  const before = getCompanyOverview();
  const invalid = structuredClone(raw);
  delete invalid.address;
  await assert.rejects(initializeCompanyData({getCompany: async () => invalid}), /address/);
  assert.deepEqual(getCompanyOverview(), before);
  const missing = structuredClone(raw);
  delete missing.services.dx;
  assert.throws(() => parseCompanyData(missing), /services\.dx/);
});
