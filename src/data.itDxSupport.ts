import { getCompanyOverview } from "./data/companyView.ts";
import type { ItDxSupportData } from "./types/siteData";
import { getLocalizedContent } from "./data/content.ts";

// 保留现有页面使用的数据接口；显示时才从已加载的三语 JSON 取值。
export const itDxSupportData: ItDxSupportData = {
  // 公司概要、首页与详情页共用同一个业务名称。
  get title() { return getCompanyOverview().serviceNames.dx; },
  get englishTitle() { return getLocalizedContent<ItDxSupportData>("itDxSupport").englishTitle; },
  get lead() { return getLocalizedContent<ItDxSupportData>("itDxSupport").lead; },
  get introduction() { return getLocalizedContent<ItDxSupportData>("itDxSupport").introduction; },
  get services() { return getLocalizedContent<ItDxSupportData>("itDxSupport").services; },
  get closing() { return getLocalizedContent<ItDxSupportData>("itDxSupport").closing; },
};
