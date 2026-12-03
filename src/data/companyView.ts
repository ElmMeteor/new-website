import { getCompanyData } from "./company.ts";
import type { CompanyData, Language } from "../types/company.ts";

export function formatCapital(data: CompanyData["capital"], language: Language): string {
  const amount = data.amount;
  if (language === "en") return "JPY " + amount.toLocaleString("en-US");
  if (amount % 10000 === 0) return String(amount / 10000) + (language === "ja" ? "万円" : "万日元");
  return amount.toLocaleString(language === "ja" ? "ja-JP" : "zh-CN") + (language === "ja" ? "円" : "日元");
}

export function formatEstablished(data: CompanyData["established"], language: Language): string {
  if (language !== "en") return data.year + "年" + data.month + "月";
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(data.year, data.month - 1, 1)));
}

export function getCompanyOverview(language: Language = "ja") {
  const c = getCompanyData();
  const nameLines = c.nameLines[language];
  const addressLines = c.address.lines[language];
  const location = language === "ja"
    ? "〒" + c.address.postalCode + " " + addressLines.join("\n")
    : addressLines.join("\n") + "\n" + c.address.postalCode;
  const labels = Object.fromEntries(
    Object.entries(c.labels).map(([key, value]) => [key, value[language]])
  ) as Record<keyof CompanyData["labels"], string>;
  const start = c.businessHours.start.replace(/^0/, "");
  return {
    nameLines,
    name: nameLines.join(language === "ja" ? "" : " "),
    spacedName: nameLines.join(" "),
    englishName: c.nameLines.en.join(" "),
    brandParts: c.brandParts,
    brand: c.brandParts.join(" "),
    location,
    ceo: c.representative[language],
    established: formatEstablished(c.established, language),
    capital: formatCapital(c.capital, language),
    phone: c.phone,
    email: c.email,
    bankName: c.bankName[language],
    services: c.services.map((service) => service[language]),
    partnerCompany: c.partner.name[language],
    partnerWebsite: c.partner.website,
    hours: c.businessHours.days[language] + " " + start + "－" + c.businessHours.end,
    mapEmbedUrl: c.address.mapEmbedUrl,
    recruitmentPerson: c.recruitmentContact.person[language],
    recruitmentEmail: c.recruitmentContact.email,
    copyrightStartYear: c.copyrightStartYear,
    labels,
  };
}
