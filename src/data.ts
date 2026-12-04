// 数据模块统一导出入口，兼容现有页面的导入路径。
export * from "./data.home";
export * from "./data.system";
export * from "./data.itDxSupport";
export * from "./data.internationalTrade";
export * from "./data.recyclingBusiness";
export * from "./data.recruitmentPage";
export type {
  Contact,
  NavItem,
  Project,
  SystemDevelopmentData,
  SystemDevelopmentService,
  InternationalTradeData,
  ItDxSupportData,
  ItDxSupportService,
  RecyclingBusinessData,
  RecyclingSection,
  RecruitmentDetailRow,
  RecruitmentPageData,
} from "./types/siteData";
