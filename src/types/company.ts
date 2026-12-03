// 网站支持的语言代码，限制调用方只能使用这三种语言。
export type Language = "ja" | "zh" | "en";
// 泛型多语言结构：每种语言都有一个 T 类型的值（例如字符串或字符串数组）。
export type Localized<T> = Record<Language, T>;

/** 公司 JSON/API 数据的静态类型定义，仅用于编译阶段检查。 */
export interface CompanyData {
  // 公司名称按语言拆分为多行，便于页面排版。
  nameLines: Localized<string[]>;
  // 固定两个品牌单词，供移动端 Logo 排版。
  brandParts: [string, string];
  // 代表人姓名，各语言分别保存。
  representative: Localized<string>;
  // 成立年月，未知具体日期时不保存日。
  established: { year: number; month: number };
  // 资本金：日元整数金额与 ISO 货币代码。
  capital: { amount: number; currency: "JPY" };
  // 公司地址及地图配置。
  address: {
    // 日本邮政编码。
    postalCode: string;
    // 各语言地址的分行文字。
    lines: Localized<string[]>;
    // Google Maps 嵌入地址。
    mapEmbedUrl: string;
  };
  // 共通联系电话。
  phone: string;
  // 共通业务邮箱。
  email: string;
  // 营业时间及各语言星期显示。
  businessHours: {
    // 开始时间，24 小时制 HH:mm。
    start: string;
    // 结束时间，24 小时制 HH:mm。
    end: string;
    // 营业日的多语言表示。
    days: Localized<string>;
  };
  // 银行及分行名称。
  bankName: Localized<string>;
  // 业务名称按稳定的语义键管理，避免依赖数组顺序。
  services: Record<"system" | "dx" | "international" | "recycling", Localized<string>>;
  // 合作公司名称及官网。
  partner: { name: Localized<string>; website: string };
  // 招聘联系人姓名及邮箱。
  recruitmentContact: { person: Localized<string>; email: string };
  // 版权起始年份。
  copyrightStartYear: number;
  // 公司概要字段标题集合，所有列出的键都必须有三语。
  labels: Record<
    "eyebrow" | "companyName" | "location" | "established" | "representative" |
    "capital" | "phone" | "email" | "services" | "partner",
    Localized<string>
  >;
}
