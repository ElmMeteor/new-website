import type { RecyclingBusinessData } from "./types/siteData";
import { getLocalizedContent } from "./data/content.ts";

// 保留现有页面使用的数据接口；显示时才从已加载的三语 JSON 取值。
export const recyclingBusinessData: RecyclingBusinessData = {
  get title() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").title; },
  get leadLines() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").leadLines; },
  get mainTitle() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").mainTitle; },
  get sections() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").sections; },
  get closingTitle() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").closingTitle; },
  get closingParagraphs() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").closingParagraphs; },
};
