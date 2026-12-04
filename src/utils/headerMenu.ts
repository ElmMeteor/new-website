import { siteConfig } from "../config/site.ts";

/** 绑定移动端菜单开关、外部点击和页面跳转事件，并返回对称的清理函数。 */
export function initHeaderMobileMenu(): () => void {
  // 从已挂载的公共导航中取得菜单所需节点。
  const header = document.getElementById("header");
  const menuButton = document.getElementById(
    "headerMenuButton",
  ) as HTMLButtonElement | null;
  const mobileNav = document.getElementById("mobileNav");

  // 缺少必要节点时不注册任何事件，返回空清理函数供统一调用。
  if (!header || !menuButton || !mobileNav) {
    return () => {};
  }

  // CSS 类控制菜单可见性，aria-expanded 同步无障碍展开状态。
  const closeMenu = () => {
    header.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
  };

  // 根据当前状态决定下一状态，避免另外维护可能失步的布尔变量。
  const toggleMenu = () => {
    const willOpen = !header.classList.contains("menu-open");
    header.classList.toggle("menu-open", willOpen);
    menuButton.setAttribute("aria-expanded", willOpen ? "true" : "false");
  };

  // 阻止点击继续冒泡给文档监听器，再切换菜单。
  const handleButtonClick = (event: MouseEvent) => {
    event.stopPropagation();
    toggleMenu();
  };

  // 点击导航栏外部时关闭菜单。
  const handleDocumentClick = (event: MouseEvent) => {
    const target = event.target as Node | null;
    if (target && !header.contains(target)) {
      closeMenu();
    }
  };

  // 菜单内点击任意链接后自动收起。
  const handleNavClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("a")) {
      closeMenu();
    }
  };

  // 进入桌面断点时清除移动菜单状态。
  const handleResize = () => {
    if (window.matchMedia(`(min-width: ${siteConfig.desktopMenuBreakpoint}px)`).matches) {
      closeMenu();
    }
  };

  // 注册本次页面的事件；hashchange 时也关闭菜单。
  menuButton.addEventListener("click", handleButtonClick);
  mobileNav.addEventListener("click", handleNavClick);
  document.addEventListener("click", handleDocumentClick);
  window.addEventListener("resize", handleResize);
  window.addEventListener("hashchange", closeMenu);

  // 页面退出时解除全部监听，防止反复进入页面导致重复触发。
  return () => {
    menuButton.removeEventListener("click", handleButtonClick);
    mobileNav.removeEventListener("click", handleNavClick);
    document.removeEventListener("click", handleDocumentClick);
    window.removeEventListener("resize", handleResize);
    window.removeEventListener("hashchange", closeMenu);
  };
}
