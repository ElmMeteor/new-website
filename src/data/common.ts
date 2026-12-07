import { getContent } from "./content.ts";

// 公共文本的可用键，确保页面只能引用约定的标签。
import type { CommonText } from "../validators/contentData.ts";
export type { CommonText } from "../validators/contentData.ts";

// 公共导航、按钮、标签及跨页面共用图片的描述只在 common.json 中定义一次。
export function commonText(key: CommonText): string {
  // 读取已加载的公共文案。
  return getContent<Record<CommonText, string>>("common")[key];
}

/** 按占位符名称插入业务数据，支持模板语序；不生成 HTML。 */
export function interpolateText(template: string, values: Record<string, string | number>): string {
  // 正则匹配 {company} 等占位符，逐个插入值；未提供参数时抛异常。
  return template.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_, key: string) => {
    // 只接受调用方显式提供的自有属性，避免使用对象原型上的值。
    if (!Object.hasOwn(values, key)) throw new Error("Missing text parameter: " + key);
    return String(values[key]);
  });
}
