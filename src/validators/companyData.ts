import type { CompanyData } from "../types/company.ts";

// 必须存在的三种语言；as const 保留字面量类型。
const languages = ["ja", "zh", "en"] as const;
// 校验函数接收未知值并返回是否合格。
type Check = (value: unknown) => boolean;

/** 要求输入为非空普通对象，随后允许按字段名读取未知值。 */
function record(value: unknown, path: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Invalid company data: " + path + " (expected object)");
  }
  return value as Record<string, unknown>;
}

/** 执行字段校验，失败时将字段路径写入异常，便于定位数据问题。 */
function requireField(value: unknown, path: string, check: Check): void {
  if (!check(value)) throw new Error("Invalid company data: " + path);
}

// 字符串必须包含非空白字符。
const nonEmpty: Check = (value) => typeof value === "string" && value.trim().length > 0;
// 非空数组，且每项都是非空字符串。
const lines: Check = (value) => Array.isArray(value) && value.length > 0 && value.every(nonEmpty);
// 安全整数及上下限检查；避免小数和超出 JS 精度的金额。
const integer = (min: number, max: number): Check =>
  (value) => typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
// 将正则表达式包装成通用字符串验证函数。
const pattern = (regex: RegExp): Check => (value) => typeof value === "string" && regex.test(value);
// 基本邮箱格式检查，不验证邮箱是否真实存在。
const email = pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
// HH:mm，限制小时 00–23、分钟 00–59。
const time = pattern(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
// 外部网址仅允许 HTTPS 且不能包含用户名、密码。
const httpsUrl: Check = (value) => {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};

/** 检查各语言字段均存在并符合指定规则，默认要求非空字符串。 */
function localized(value: unknown, path: string, check: Check = nonEmpty): void {
  const entry = record(value, path);
  for (const language of languages) requireField(entry[language], path + "." + language, check);
}

/** 验证来自 JSON 或未来 API 的未知数据；全部通过后才转换为 CompanyData。 */
export function parseCompanyData(value: unknown): CompanyData {
  const c = record(value, "company");
  // 公司名称、品牌及代表人。
  localized(c.nameLines, "nameLines", lines);
  requireField(c.brandParts, "brandParts", (v) => Array.isArray(v) && v.length === 2 && v.every(nonEmpty));
  localized(c.representative, "representative");
  // 成立年月：年与月必须为合理范围内的整数。
  const established = record(c.established, "established");
  requireField(established.year, "established.year", integer(1, 9999));
  requireField(established.month, "established.month", integer(1, 12));
  // 资本金：非负安全整数，且货币为日元。
  const capital = record(c.capital, "capital");
  requireField(capital.amount, "capital.amount", integer(0, Number.MAX_SAFE_INTEGER));
  requireField(capital.currency, "capital.currency", (v) => v === "JPY");
  // 地址、邮编及地图嵌入 URL。
  const address = record(c.address, "address");
  requireField(address.postalCode, "address.postalCode", pattern(/^\d{3}-\d{4}$/));
  localized(address.lines, "address.lines", lines);
  // 限制地图为 Google 官方 HTTPS embed 路径，避免任意 iframe 地址。
  requireField(address.mapEmbedUrl, "address.mapEmbedUrl", (v) =>
    httpsUrl(v) && typeof v === "string" && new URL(v).origin === "https://www.google.com" &&
    new URL(v).pathname === "/maps/embed");
  // 电话与邮箱的基础格式检查。
  requireField(c.phone, "phone", pattern(/^\+?[\d() -]+$/));
  requireField(c.email, "email", email);
  // 营业时间及营业日三语字段。
  const hours = record(c.businessHours, "businessHours");
  requireField(hours.start, "businessHours.start", time);
  requireField(hours.end, "businessHours.end", time);
  localized(hours.days, "businessHours.days");
  // 银行名称和非空业务项目列表。
  localized(c.bankName, "bankName");
  const services = record(c.services, "services");
  for (const key of ["system", "dx", "international", "recycling"]) {
    localized(services[key], "services." + key);
  }
  // 合作公司及招聘联系方式。
  const partner = record(c.partner, "partner");
  localized(partner.name, "partner.name");
  requireField(partner.website, "partner.website", httpsUrl);
  const recruitmentContact = record(c.recruitmentContact, "recruitmentContact");
  localized(recruitmentContact.person, "recruitmentContact.person");
  requireField(recruitmentContact.email, "recruitmentContact.email", email);
  // 版权年份和所有必需的字段标题。
  requireField(c.copyrightStartYear, "copyrightStartYear", integer(1, 9999));
  const labels = record(c.labels, "labels");
  for (const key of ["eyebrow", "companyName", "location", "established", "representative", "capital", "phone", "email", "services", "partner"]) {
    localized(labels[key], "labels." + key);
  }
  // 已完成运行时校验，告知 TypeScript 数据具有 CompanyData 结构。
  return value as CompanyData;
}
