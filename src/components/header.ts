import { renderLanguageSelector } from "./languageSelector.ts";
import { getHeaderLinks, getNavigationLink } from "../router/navigation.ts";
import { commonText } from "../data/common.ts";
import { getCompanyOverview } from "../data/companyView.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
// 导航只依赖公共 Logo 资源，不再通过旧数据汇总入口间接导入首页。
import { assets } from "../config/assets.ts";
import { CONTENT_INSET_CLASS } from "../utils/page.ts";
import { isMobileViewport } from "../utils/scroll.ts";

/** 生成公共导航栏。isHomePage 决定是否启用首页锚点及首页 Logo 显示规则。 */
export function renderHeader(isHomePage = false): string {
  // PC 与移动菜单从同一导航配置生成，地址和翻译不再分别维护。
  const navItems = getHeaderLinks();
  const homeLink = getNavigationLink("hero");
  const contactLink = getNavigationLink("contact");
  const brand = escapeHtml(getCompanyOverview().brand);
  // 移动端只显示文字品牌，避免生成与首屏重复的 Logo 图片。
  const renderLogoImage = !isMobileViewport();
  // 品牌名称已经完成 HTML 转义，可安全写入文本和 alt 属性。
  const logoContent = `
    ${renderLogoImage ? `<img src="${assets.logo}" alt="${brand}" class="header-logo-img">` : ""}
    <span class="header-logo-text">${brand}</span>`;
  const logo = `<a href="${homeLink.href}" class="header-logo flex items-center gap-2"${
    isHomePage ? ` data-home-anchor="${homeLink.id}"` : ""
  }>${logoContent}</a>`;
  // 桌面端将联系按钮单独渲染，其余导航项保持配置顺序。
  const desktopItems = navItems
    .filter(item => item.key !== "contact")
    .map((item) =>
      `<a href="${item.href}" class="header-nav-link"${
        isHomePage ? ` data-home-anchor="${item.id}"` : ""
      }>${escapeHtml(item.label)}</a>`,
    )
    .join("");
  // 移动端完整显示所有导航项目，首页链接附带锚点标记。
  const mobileItems = navItems
    .map((item) =>
      `<a href="${item.href}" class="mobile-nav-link"${
        isHomePage ? ` data-home-anchor="${item.id}"` : ""
      }>${escapeHtml(item.label)}</a>`,
    )
    .join("");

  // 仅生成 HTML；菜单事件在公共页面挂载完成后统一初始化。
  return `
<header id="header" class="fixed top-0 w-full z-50 ${isHomePage ? "is-home" : "is-subpage"}">
  <div class="header-inner max-w-7xl mx-auto flex items-center ${CONTENT_INSET_CLASS}">
    ${logo}
    <button
      id="headerMenuButton"
      class="header-menu-btn ml-auto lg:hidden"
      type="button"
      aria-label="${escapeHtml(commonText("menuOpen"))}"
      aria-expanded="false"
      aria-controls="mobileNav"
    >
      <span></span>
      <span></span>
      <span></span>
    </button>
    <nav class="hidden lg:flex items-center gap-4 ml-auto">
      ${desktopItems}
      <a href="${contactLink.href}" class="btn-primary header-contact-btn text-xs px-5 py-2"${isHomePage ? ` data-home-anchor="${contactLink.id}"` : ""}>${escapeHtml(contactLink.label)}</a>
    </nav>
    ${renderLanguageSelector()}
  </div>
  <nav id="mobileNav" class="mobile-nav lg:hidden" aria-label="${escapeHtml(commonText("mobileNav"))}">
    <div class="mobile-nav-panel">
      ${mobileItems}
    </div>
  </nav>
</header>
  `;
}
