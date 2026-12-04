import type { RecyclingBusinessData } from "./types/siteData";
import { getLocalizedContent } from "./data/content.ts";

// 保留现有页面使用的数据接口；显示时才从已加载的三语 JSON 取值。
export const recyclingBusinessData: RecyclingBusinessData = {
  // 回收业务名称，首页和详情页共享。
  get title() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").title; },
  // 第一项为首屏标语，其余项组合成详细简介。
  get leadLines() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").leadLines; },
  // 回收服务列表的主标题。
  get mainTitle() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").mainTitle; },
  // 回收项目及对应说明段落。
  get sections() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").sections; },
  // 结尾咨询区域标题。
  get closingTitle() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").closingTitle; },
  // 结尾说明段落。
  get closingParagraphs() { return getLocalizedContent<RecyclingBusinessData>("recyclingBusiness").closingParagraphs; },
};
