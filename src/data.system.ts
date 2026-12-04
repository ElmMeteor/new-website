import type { SystemDevelopmentData } from "./types/siteData";
import { getLocalizedContent } from "./data/content.ts";

// 保留现有页面使用的数据接口；显示时才从已加载的三语 JSON 取值。
export const systemDevelopment: SystemDevelopmentData = {
  // 业务名称：供详情页、首页与导航引用。
  get title() { return getLocalizedContent<SystemDevelopmentData>("system").title; },
  // 第一段作为首屏简介，其余段落用于开发体制说明。
  get vision() { return getLocalizedContent<SystemDevelopmentData>("system").vision; },
  // 服务项目数组由公共卡片组件渲染。
  get services() { return getLocalizedContent<SystemDevelopmentData>("system").services; },
};
