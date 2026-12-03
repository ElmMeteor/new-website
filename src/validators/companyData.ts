import type { CompanyData } from "../types/company.ts";

const languages = ["ja", "zh", "en"] as const;
type Check = (value: unknown) => boolean;

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Invalid company data: expected object");
  }
  return value as Record<string, unknown>;
}

function requireField(value: unknown, path: string, check: Check): void {
  if (!check(value)) throw new Error("Invalid company data: " + path);
}

const nonEmpty: Check = (value) => typeof value === "string" && value.trim().length > 0;
const lines: Check = (value) => Array.isArray(value) && value.length > 0 && value.every(nonEmpty);
const integer = (min: number, max: number): Check =>
  (value) => typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
const pattern = (regex: RegExp): Check => (value) => typeof value === "string" && regex.test(value);
const email = pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
const time = pattern(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const httpsUrl: Check = (value) => {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};

function localized(value: unknown, path: string, check: Check = nonEmpty): void {
  const entry = record(value);
  for (const language of languages) requireField(entry[language], path + "." + language, check);
}

/** Validate both the current JSON and future API responses at the data boundary. */
export function parseCompanyData(value: unknown): CompanyData {
  const c = record(value);
  localized(c.nameLines, "nameLines", lines);
  requireField(c.brandParts, "brandParts", (v) => Array.isArray(v) && v.length === 2 && v.every(nonEmpty));
  localized(c.representative, "representative");
  const established = record(c.established);
  requireField(established.year, "established.year", integer(1, 9999));
  requireField(established.month, "established.month", integer(1, 12));
  const capital = record(c.capital);
  requireField(capital.amount, "capital.amount", integer(0, Number.MAX_SAFE_INTEGER));
  requireField(capital.currency, "capital.currency", (v) => v === "JPY");
  const address = record(c.address);
  requireField(address.postalCode, "address.postalCode", pattern(/^\d{3}-\d{4}$/));
  localized(address.lines, "address.lines", lines);
  requireField(address.mapEmbedUrl, "address.mapEmbedUrl", (v) =>
    httpsUrl(v) && typeof v === "string" && new URL(v).origin === "https://www.google.com" &&
    new URL(v).pathname === "/maps/embed");
  requireField(c.phone, "phone", pattern(/^\+?[\d() -]+$/));
  requireField(c.email, "email", email);
  const hours = record(c.businessHours);
  requireField(hours.start, "businessHours.start", time);
  requireField(hours.end, "businessHours.end", time);
  localized(hours.days, "businessHours.days");
  localized(c.bankName, "bankName");
  if (!Array.isArray(c.services) || !c.services.length) throw new Error("Invalid company data: services");
  c.services.forEach((service, i) => localized(service, "services." + i));
  const partner = record(c.partner);
  localized(partner.name, "partner.name");
  requireField(partner.website, "partner.website", httpsUrl);
  const recruitmentContact = record(c.recruitmentContact);
  localized(recruitmentContact.person, "recruitmentContact.person");
  requireField(recruitmentContact.email, "recruitmentContact.email", email);
  requireField(c.copyrightStartYear, "copyrightStartYear", integer(1, 9999));
  const labels = record(c.labels);
  for (const key of ["eyebrow", "companyName", "location", "established", "representative", "capital", "phone", "email", "services", "partner"]) {
    localized(labels[key], "labels." + key);
  }
  return value as CompanyData;
}
