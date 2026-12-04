import { getCurrentLanguage } from "../i18n/language.ts";
import { getCompanyData } from "./company.ts";
import type { CompanyData, Language } from "../types/company.ts";

/**
 * 将日元资本金转换为指定语言的显示文字。
 * 仅转换数字格式及货币单位的写法，不进行汇率换算。
 * 例如 10000000：日语 1000万円、中文 1000万日元、英文 JPY 10,000,000。
 */
export function formatCapital(data: CompanyData["capital"], language: Language): string {
  // 原始金额以日元为单位，所有语言共用这一数值。
  const amount = data.amount;

  // 英文使用 ISO 货币代码和千位分隔符。
  if (language === "en") return "JPY " + amount.toLocaleString("en-US");

  // 日文及中文：能被 10000 整除时，使用“万”为单位。
  if (amount % 10000 === 0) return String(amount / 10000) + (language === "ja" ? "万円" : "万日元");

  // 不能整除时，保留完整金额，不舍入或丢失金额精度。
  return amount.toLocaleString(language === "ja" ? "ja-JP" : "zh-CN") + (language === "ja" ? "円" : "日元");
}

/**
 * 将成立年月转换为指定语言的显示文字。
 * 原始数据只包含年、月，不包含未知的具体成立日期。
 */
export function formatEstablished(data: CompanyData["established"], language: Language): string {
  // 中文、日文采用相同的年月显示格式。
  if (language !== "en") return data.year + "年" + data.month + "月";

  // 英文采用月份名称 + 年份。JS 的月份从 0 开始，因此 month 减 1。
  // 日期中的 1 仅用于构造格式化对象，不代表公司实际成立日。
  // 使用 UTC，避免用户所在时区影响年月显示。
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(data.year, data.month - 1, 1)));
}

/**
 * 将原始公司数据转换为页面所需的显示数据（ViewModel）。
 * 未显式指定语言时使用全站当前语言，也允许指定语言用于预览或测试。
 * 不修改原始数据，不执行网络请求，也不直接操作 DOM。
 */
export function getCompanyOverview(language: Language = getCurrentLanguage()) {
  // 获取启动时已经加载的公司原始数据。
  const c = getCompanyData();

  // 根据目标语言选取公司名称和地址。
  const nameLines = c.nameLines[language];
  const addressLines = c.address.lines[language];

  // 日语地址的邮政编码放在前面并加上〒，其他语言放在地址末尾。
  const location = language === "ja"
    ? "〒" + c.address.postalCode + " " + addressLines.join("\n")
    : addressLines.join("\n") + "\n" + c.address.postalCode;

  // 将各字段的三语标题转换为当前语言的标题集合。
  const labels = Object.fromEntries(
    Object.entries(c.labels).map(([key, value]) => [key, value[language]])
  ) as Record<keyof CompanyData["labels"], string>;

  // 去除营业开始时间的前导零，保留原有页面的 9:00 显示方式。
  const start = c.businessHours.start.replace(/^0/, "");
  // 业务名称统一取自公司资料；显示顺序独立于 JSON 字段排列。
  const serviceNames = {
    system: c.services.system[language],
    dx: c.services.dx[language],
    international: c.services.international[language],
    recycling: c.services.recycling[language],
  };

  // 返回页面可直接使用的数据；输出到 HTML 时仍由页面进行安全转义。
  return {
    // 公司名称及品牌的不同显示形式，适配标题、页脚、Logo 等位置。
    nameLines,
    name: nameLines.join(language === "ja" ? "" : " "),
    spacedName: nameLines.join(" "),
    englishName: c.nameLines.en.join(" "),
    brandParts: c.brandParts,
    brand: c.brandParts.join(" "),

    // 根据语言选取或格式化公司概要。
    location,
    ceo: c.representative[language],
    established: formatEstablished(c.established, language),
    capital: formatCapital(c.capital, language),
    phone: c.phone,
    email: c.email,
    bankName: c.bankName[language],
    serviceNames,
    services: Object.values(serviceNames),

    // 合作公司、营业时间及地图。
    partnerCompany: c.partner.name[language],
    partnerWebsite: c.partner.website,
    hours: c.businessHours.days[language] + " " + start + "－" + c.businessHours.end,
    mapEmbedUrl: c.address.mapEmbedUrl,

    // 招聘联系人、版权年份及当前语言的字段标题。
    recruitmentPerson: c.recruitmentContact.person[language],
    recruitmentEmail: c.recruitmentContact.email,
    copyrightStartYear: c.copyrightStartYear,
    labels,
  };
}
