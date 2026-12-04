// 使用 Node.js 内置测试和断言模块，不依赖第三方测试框架。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCompanyData } from "../src/validators/companyData.ts";
import { initializeCompanyData } from "../src/data/company.ts";
import { getCompanyOverview, formatCapital } from "../src/data/companyView.ts";
import { escapeHtml } from "../src/utils/escapeHtml.ts";
import { LocalCompanyRepository } from "../src/repositories/localCompanyRepository.ts";

// 读取真实项目 JSON，作为测试输入。
const raw = JSON.parse(readFileSync(new URL("../public/data/company.json", import.meta.url), "utf8"));
// 测试一：验证批准的公司信息与多语言显示是否正确。
test("validate approved company data and preserve Japanese display", async () => {
  const company = parseCompanyData(raw);
  // 注入模拟 Repository，测试时不需要启动 HTTP 服务。
  await initializeCompanyData({ getCompany: async () => company });
  // 默认语言必须仍然是日语，并保持原正式页面的显示内容。
  const ja = getCompanyOverview();
  assert.equal(ja.name, "株式会社弘毅インターナショナル");
  assert.equal(ja.capital, "1000万円");
  assert.equal(ja.established, "2010年5月");
  assert.equal(ja.hours, "Mon-Fri 9:00－18:00");
  assert.equal(ja.location, "〒812-0012 福岡市博多区博多駅中央街8番1号\nJRJP博多ビル 3F");
  assert.equal(ja.phone, "092-686-8911");
  assert.deepEqual(ja.services, ["システム開発", "IT・DX支援", "国際ビジネス", "リサイクル業"]);
  assert.equal(ja.serviceNames.dx, "IT・DX支援");
  // 检查三语金额、成立年月及姓名转换。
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
  // 金额不能整除一万时，必须保留完整日元数值。
  assert.equal(formatCapital({amount: 12345, currency: "JPY"}, "ja"), "12,345円");
});
// 测试二：确认缺失语言、负金额和恶意地图 URL 会被拒绝。
test("reject invalid values, missing translations and unsafe map URLs", () => {
  // 克隆测试数据，避免修改其他测试共享的原始对象。
  const bad = structuredClone(raw); delete bad.nameLines.en;
  assert.throws(() => parseCompanyData(bad), /nameLines.en/);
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
  const before = getCompanyOverview("ja");
  const invalid = structuredClone(raw);
  delete invalid.address;
  await assert.rejects(initializeCompanyData({getCompany: async () => invalid}), /address/);
  assert.deepEqual(getCompanyOverview("ja"), before);
  const missing = structuredClone(raw);
  delete missing.services.dx;
  assert.throws(() => parseCompanyData(missing), /services\.dx/);
});
