import type { InternationalTradeData } from "./types/siteData";
import { getLocalizedContent } from "./data/content.ts";

// 国际贸易页面共用同一份业务资料；相同含义的段落只在 JSON 中定义一次。
// 国际贸易页顶部区域与进出口业务介绍共用 sourcingDescription；咨询卡片与结尾共用 consultingParagraphs。
export const internationalTradeData: InternationalTradeData = {
  get title() { return getLocalizedContent<InternationalTradeData>("internationalTrade").title; },
  get lead() { return getLocalizedContent<InternationalTradeData>("internationalTrade").lead; },
  get sourcingDescription() { return getLocalizedContent<InternationalTradeData>("internationalTrade").sourcingDescription; },
  get consultingParagraphs() { return getLocalizedContent<InternationalTradeData>("internationalTrade").consultingParagraphs; },
  get closingTitle() { return getLocalizedContent<InternationalTradeData>("internationalTrade").closingTitle; },
};
