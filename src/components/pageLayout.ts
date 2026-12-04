import { renderHeader } from "./header.ts";
import { renderFooter } from "./footer.ts";
import { initHeaderMobileMenu } from "../utils/headerMenu.ts";
import { createStandardPageScrollEffect } from "../utils/page.ts";

type Cleanup = () => void;
type Initialize = () => Cleanup;

/**
 * 公共页面装配器。调用方传入已生成的区域 HTML，不需要重复页头、页脚和菜单初始化。
 * 此处仅接受内部渲染器生成的 HTML，外部文案必须由对应组件先转义。
 */
export function mountPage(
  app: HTMLDivElement,
  sections: readonly string[],
  options: { isHome?: boolean; initializeScroll?: Initialize; initializeExtras?: readonly Initialize[] } = {},
): Cleanup {
  // 保持原有区域顺序；不添加新的 DOM 容器，避免改变既有 CSS 选择器。
  app.innerHTML = `\n    ${renderHeader(options.isHome ?? false)}\n    ${sections.join("\n    ")}\n    ${renderFooter()}\n  `;

  // DOM 挂载后再绑定滚动、菜单及页面专用事件。
  const cleanups: Cleanup[] = [];
  const cleanup = () => {
    // 每个回调最多执行一次，清理时逆序解除本次页面注册的事件。
    for (const dispose of cleanups.splice(0).reverse()) {
      try {
        dispose();
      } catch (error) {
        // 一个模块清理失败不能阻止其他模块解除监听或取消请求。
        console.error("Page cleanup failed", error);
      }
    }
  };
  try {
    cleanups.push((options.initializeScroll ?? createStandardPageScrollEffect)());
    cleanups.push(initHeaderMobileMenu());
    for (const initialize of options.initializeExtras ?? []) cleanups.push(initialize());
  } catch (error) {
    // 初始化中途失败时，释放已经成功注册的事件再向上报告。
    cleanup();
    throw error;
  }
  return cleanup;
}

/** 子页面的标准模板：共享导航、页脚、滚动动画和菜单生命周期。 */
export function mountSubpage(app: HTMLDivElement, sections: readonly string[]): Cleanup {
  return mountPage(app, sections);
}
