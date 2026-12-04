/** 首页业务卡片的数据模型；可选字段仅用于有对应内容的业务。 */
export interface Project {
  // 稳定业务标识，用于匹配图片焦点及测试，不随语言或排序变化。
  key: "system" | "dx" | "international" | "recycling";
  title: string;
  // 辅助英文标题，不等同于当前语言的主标题。
  englishTitle?: string;
  description: string;
  // 可选短标语与项目列表。
  lead?: string;
  items?: string[];
  // 首页业务摘要使用的图片地址；详情页链接由公共页脚管理。
  image: string;
  // 当前语言的图片替代说明，供屏幕阅读器及图片加载失败时使用。
  imageAlt: string;
}

/** 系统开发服务条目：标题及多段正文。 */
export interface SystemDevelopmentService {
  title: string;
  content: string[];
}

/** 系统开发详情页数据：业务名称、公司理念和服务列表。 */
export interface SystemDevelopmentData {
  title: string;
  vision: string[];
  services: SystemDevelopmentService[];
}

/** DX 服务条目，使用单段说明布局。 */
export interface ItDxSupportService {
  title: string;
  description: string;
}

/** DX 详情页数据：辅助标题、首屏摘要、服务列表及咨询正文。 */
export interface ItDxSupportData {
  title: string;
  englishTitle: string;
  lead: string;
  introduction: string;
  services: ItDxSupportService[];
  closing: string;
}

// 国际贸易业务资料：按业务含义定义字段，而不是为每个显示位置复制数据。
export interface InternationalTradeData {
  title: string;
  lead: string;
  // 采购代理说明：顶部介绍与进出口业务卡片共同使用。
  sourcingDescription: string;
  // 咨询服务说明：咨询卡片与结尾区域共同使用。
  consultingParagraphs: string[];
  closingTitle: string;
}

/** 回收服务条目：标题和多个说明段落。 */
export interface RecyclingSection {
  title: string;
  paragraphs: string[];
}

/** 回收详情页数据：首屏多段介绍、服务列表与结尾文案。 */
export interface RecyclingBusinessData {
  title: string;
  leadLines: string[];
  mainTitle: string;
  sections: RecyclingSection[];
  closingTitle: string;
  closingParagraphs: string[];
}

/** 招聘条件表的一行：字段名与一条或多条说明。 */
export interface RecruitmentDetailRow {
  label: string;
  values: string[];
}

/** 招聘页面展示模型，由招聘 JSON 与公司联系方式组合得到。 */
export interface RecruitmentPageData {
  title: string;
  noticeTitle: string;
  noticeLines: string[];
  rows: RecruitmentDetailRow[];
  inquiryLabel: string;
}
