import type { InternationalTradeData } from "./types/siteData";
import { getLocalizedContent } from "./data/content.ts";

// 保留现有页面使用的数据接口；显示时才从已加载的三语 JSON 取值。
export const internationalTradeData: InternationalTradeData = {
  get title() { return getLocalizedContent<InternationalTradeData>("internationalTrade").title; },
  get leadLines() { return getLocalizedContent<InternationalTradeData>("internationalTrade").leadLines; },
  get wholesaleParagraphs() { return getLocalizedContent<InternationalTradeData>("internationalTrade").wholesaleParagraphs; },
  get oemParagraphs() { return getLocalizedContent<InternationalTradeData>("internationalTrade").oemParagraphs; },
  get closingTitle() { return getLocalizedContent<InternationalTradeData>("internationalTrade").closingTitle; },
  get closingParagraphs() { return getLocalizedContent<InternationalTradeData>("internationalTrade").closingParagraphs; },
};
