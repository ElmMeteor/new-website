import type { InternationalTradeData } from "./types/siteData";
import { getLocalizedContent } from "./data/content.ts";

// 国际贸易页面共用同一份业务资料；相同含义的段落只在 JSON 中定义一次。
// 国际贸易页顶部区域与进出口业务介绍共用 sourcingDescription；咨询卡片与结尾共用 consultingParagraphs。
export const internationalTradeData: InternationalTradeData = {
  // 业务名称用于详情页标题及页脚。
  get title() { return getLocalizedContent<InternationalTradeData>("internationalTrade").title; },
  // 首屏简短的进出口业务概述。
  get lead() { return getLocalizedContent<InternationalTradeData>("internationalTrade").lead; },
  // 采购代理说明，多个区域共享同一个字段。
  get sourcingDescription() { return getLocalizedContent<InternationalTradeData>("internationalTrade").sourcingDescription; },
  // 咨询业务多段说明，同时用于咨询卡片及结尾。
  get consultingParagraphs() { return getLocalizedContent<InternationalTradeData>("internationalTrade").consultingParagraphs; },
  // 结尾区域的专用主标题。
  get closingTitle() { return getLocalizedContent<InternationalTradeData>("internationalTrade").closingTitle; },
};
