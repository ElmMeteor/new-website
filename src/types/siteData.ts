/** 首页业务卡片的数据模型；可选字段仅用于有对应内容的业务。 */
export interface Project {
  title: string;
  // 辅助英文标题，不等同于当前语言的主标题。
  englishTitle?: string;
  description: string;
  // 可选短标语与项目列表。
  lead?: string;
  items?: string[];
  // 图片路径以及原有布局、导航配置。
  image: string;
  reverse?: boolean;
  link?: string;
}

/** 原有导航数据类型，统一路由后留待冗余检查。 */
export interface NavItem {
  name: string;
  href: string;
}

/** 原有联系数据类型，现已通过公司资料和文案模块组合。 */
export interface Contact {
  title: string;
  info: string;
  phone: string;
  address: string;
  hours: string;
}

/** 系统开发服务条目：标题、多段正文及原有强调配置。 */
export interface SystemDevelopmentService {
  title: string;
  content: string[];
  highlightLast: boolean;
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
  categories?: string[];
  rows: RecruitmentDetailRow[];
  inquiryLabel: string;
}
