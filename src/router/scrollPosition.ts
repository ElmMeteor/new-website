/** 语言切换后文字长度可能变化，记录所在区域及区域内位置，而不是仅记录绝对 scrollY。 */
export interface ScrollPosition {
  index: number;
  offset: number;
  absolute: number;
}

function sections(root: HTMLElement): HTMLElement[] {
  // 公共模板将各页面 section 与 footer 直接挂载至 app；顺序在各语言中保持一致。
  return Array.from(root.querySelectorAll<HTMLElement>(":scope > section, :scope > footer"));
}

export function captureScrollPosition(root: HTMLElement): ScrollPosition {
  const absolute = window.scrollY;
  if (absolute <= 0) return { index: -1, offset: 0, absolute: 0 };
  const headerHeight = root.querySelector<HTMLElement>("#header")?.getBoundingClientRect().height ?? 0;
  const list = sections(root);
  const index = list.findIndex(section => section.getBoundingClientRect().bottom > headerHeight);
  return {
    index,
    offset: index < 0 ? 0 : headerHeight - list[index].getBoundingClientRect().top,
    absolute,
  };
}

/** 恢复原区域附近的位置。目标区域变短时限制偏移，避免跳到完全不同的区域。 */
export function restoreScrollPosition(root: HTMLElement, position: ScrollPosition): void {
  const target = sections(root)[position.index];
  const headerHeight = root.querySelector<HTMLElement>("#header")?.getBoundingClientRect().height ?? 0;
  let top = position.absolute;
  if (target) {
    const rect = target.getBoundingClientRect();
    top = window.scrollY + rect.top + Math.min(position.offset, Math.max(0, rect.height - 1)) - headerHeight;
  }
  // 语言切换不需要平滑动画；instant 避免 CSS 全局 smooth 造成二次滚动。
  window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "instant" });
}
