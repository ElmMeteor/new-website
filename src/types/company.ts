export type Language = "ja" | "zh" | "en";
export type Localized<T> = Record<Language, T>;

export interface CompanyData {
  nameLines: Localized<string[]>;
  brandParts: [string, string];
  representative: Localized<string>;
  established: { year: number; month: number };
  capital: { amount: number; currency: "JPY" };
  address: {
    postalCode: string;
    lines: Localized<string[]>;
    mapEmbedUrl: string;
  };
  phone: string;
  email: string;
  businessHours: {
    start: string;
    end: string;
    days: Localized<string>;
  };
  bankName: Localized<string>;
  services: Localized<string>[];
  partner: { name: Localized<string>; website: string };
  recruitmentContact: { person: Localized<string>; email: string };
  copyrightStartYear: number;
  labels: Record<
    "eyebrow" | "companyName" | "location" | "established" | "representative" |
    "capital" | "phone" | "email" | "services" | "partner",
    Localized<string>
  >;
}
