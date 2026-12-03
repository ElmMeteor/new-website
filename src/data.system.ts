import type { SystemDevelopmentData } from "./types/siteData";
import { getLocalizedContent } from "./data/content.ts";

// 保留现有页面使用的数据接口；显示时才从已加载的三语 JSON 取值。
export const systemDevelopment: SystemDevelopmentData = {
  get title() { return getLocalizedContent<SystemDevelopmentData>("system").title; },
  get vision() { return getLocalizedContent<SystemDevelopmentData>("system").vision; },
  get services() { return getLocalizedContent<SystemDevelopmentData>("system").services; },
};
