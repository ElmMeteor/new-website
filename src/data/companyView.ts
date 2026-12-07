import { getCompanyData } from "./company.ts";
import type { CompanyData } from "../types/company.ts";

/** 将日元资本金转换为日语显示文字，不进行汇率换算。 */
export function formatCapital(data: CompanyData["capital"]): string {
  const amount = data.amount;
  return amount % 10000 === 0 ? String(amount / 10000) + "万円" : amount.toLocaleString("ja-JP") + "円";
}

/** 将成立年月转换为日语显示文字。 */
export function formatEstablished(data: CompanyData["established"]): string {
  return data.year + "年" + data.month + "月";
}

/**
 * 将原始公司数据转换为页面所需的显示数据（ViewModel）。
 * 统一使用日语。
 * 不修改原始数据，不执行网络请求，也不直接操作 DOM。
 */
export function getCompanyOverview() {
  // 获取启动时已经加载的公司原始数据。
  const c = getCompanyData();

  // 读取公司名称和地址。
  const nameLines = c.nameLines;
  const addressLines = c.address.lines;

  // 邮政编码放在前面并加上〒。
  const location = "〒" + c.address.postalCode + " " + addressLines.join("\n");

  // 读取字段标题。
  const labels = c.labels;

  // 去除营业开始时间的前导零，保留原有页面的 9:00 显示方式。
  const start = c.businessHours.start.replace(/^0/, "");
  // 业务名称统一取自公司资料；显示顺序独立于 JSON 字段排列。
  const serviceNames = {
    system: c.services.system,
    dx: c.services.dx,
    international: c.services.international,
    recycling: c.services.recycling,
  };

  // 返回页面可直接使用的数据；输出到 HTML 时仍由页面进行安全转义。
  return {
    // 公司名称及品牌的不同显示形式，适配标题、页脚、Logo 等位置。
    nameLines,
    name: nameLines.join(""),
    spacedName: nameLines.join(" "),
    englishName: c.englishName,
    brandParts: c.brandParts,
    brand: c.brandParts.join(" "),

    // 读取或格式化公司概要。
    location,
    ceo: c.representative,
    established: formatEstablished(c.established),
    capital: formatCapital(c.capital),
    phone: c.phone,
    email: c.email,
    bankName: c.bankName,
    serviceNames,
    services: Object.values(serviceNames),

    // 合作公司、营业时间及地图。
    partnerCompany: c.partner.name,
    partnerWebsite: c.partner.website,
    hours: c.businessHours.days + " " + start + "－" + c.businessHours.end,
    mapEmbedUrl: c.address.mapEmbedUrl,

    // 招聘联系人、版权年份及字段标题。
    recruitmentPerson: c.recruitmentContact.person,
    recruitmentEmail: c.recruitmentContact.email,
    copyrightStartYear: c.copyrightStartYear,
    labels,
  };
}
