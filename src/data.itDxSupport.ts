import { getCompanyOverview } from "./data/companyView.ts";
import type { ItDxSupportData } from "./types/siteData";
import { getContent } from "./data/content.ts";

// 保留现有页面使用的数据接口；显示时才从已加载的三语 JSON 取值。
export const itDxSupportData: ItDxSupportData = {
  // 公司概要、首页与详情页共用同一个业务名称。
  get title() { return getCompanyOverview().serviceNames.dx; },
  // 英文小标题用于首屏与首页业务卡片。
  get englishTitle() { return getContent<ItDxSupportData>("itDxSupport").englishTitle; },
  // 首屏短标语。
  get lead() { return getContent<ItDxSupportData>("itDxSupport").lead; },
  // 首屏详细业务介绍。
  get introduction() { return getContent<ItDxSupportData>("itDxSupport").introduction; },
  // 六项 DX 服务名称及说明，首页与详情页共享名称。
  get services() { return getContent<ItDxSupportData>("itDxSupport").services; },
  // 结尾咨询文案，联系按钮使用公共标签。
  get closing() { return getContent<ItDxSupportData>("itDxSupport").closing; },
};
