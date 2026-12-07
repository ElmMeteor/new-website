/** 公司 JSON/API 数据的静态类型定义，仅用于编译阶段检查。 */
export interface CompanyData {
  // 公司名称拆分为多行，便于页面排版。
  nameLines: string[];
  // 日语页面展示的正式英文名称，不参与语言切换。
  englishName: string;
  // 固定两个品牌单词，供移动端 Logo 排版。
  brandParts: [string, string];
  // 代表人姓名，使用日语。
  representative: string;
  // 成立年月，未知具体日期时不保存日。
  established: { year: number; month: number };
  // 资本金：日元整数金额与 ISO 货币代码。
  capital: { amount: number; currency: "JPY" };
  // 公司地址及地图配置。
  address: {
    // 日本邮政编码。
    postalCode: string;
    // 地址的分行文字。
    lines: string[];
    // Google Maps 嵌入地址。
    mapEmbedUrl: string;
  };
  // 共通联系电话。
  phone: string;
  // 共通业务邮箱。
  email: string;
  // 营业时间及星期显示。
  businessHours: {
    // 开始时间，24 小时制 HH:mm。
    start: string;
    // 结束时间，24 小时制 HH:mm。
    end: string;
    // 营业日的显示文字。
    days: string;
  };
  // 银行及分行名称。
  bankName: string;
  // 业务名称按稳定的语义键管理，避免依赖数组顺序。
  services: Record<"system" | "dx" | "international" | "recycling", string>;
  // 合作公司名称及官网。
  partner: { name: string; website: string };
  // 招聘联系人姓名及邮箱。
  recruitmentContact: { person: string; email: string };
  // 版权起始年份。
  copyrightStartYear: number;
  // 公司概要字段标题集合，所有列出的键均为必填。
  labels: Record<
    "eyebrow" | "companyName" | "location" | "established" | "representative" |
    "capital" | "phone" | "email" | "services" | "partner",
    string
  >;
}
