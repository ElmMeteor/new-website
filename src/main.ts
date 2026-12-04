import { initializeLanguage, getDocumentLanguage } from "./i18n/language.ts";
import { siteConfig } from "./config/site.ts";
import bootstrapText from "./data/bootstrap.json";
import "./style.css";
import { initializeContent } from "./data/content.ts";
import { initializeCompanyData } from "./data/company.ts";
import { getCompanyOverview } from "./data/companyView.ts";
import { companyRepository } from "./repositories/index.ts";
import { startRouter } from "./router/index.ts";

// index.html 提供唯一挂载容器，所有页面通过路由器在此切换。
const app = document.querySelector<HTMLDivElement>("#app")!;

/** 加载并验证全部资料，然后启动页面渲染；任何初始化错误均在此统一提示。 */
async function start(): Promise<void> {
  // 加载失败时也需要显示提示，因此启动文案随程序打包，不依赖远程 JSON。
  const language = initializeLanguage();
  document.documentElement.lang = getDocumentLanguage(language);
  app.textContent = bootstrapText.loading[language];
  try {
    // 公司资料与业务文案并行读取；两者均成功后才能生成页面。
    await Promise.all([
      initializeCompanyData(companyRepository),
      initializeContent(siteConfig.baseUrl),
    ]);
    // 浏览器标题使用公司资料，静态 HTML 的标题仅作为后备。
    document.title = getCompanyOverview().spacedName;
    // 数据初始化完成后再启动路由。
    startRouter(app);
    // 初始化失败时使用随程序打包的提示，外部 JSON 无法访问也能显示。
  } catch (error) {
    console.error("Company initialization failed", error);
    const message = document.createElement("p");
    // 提供无障碍错误提示，使用 textContent 避免 HTML 注入。
    message.setAttribute("role", "alert");
    message.textContent = bootstrapText.failure[language];
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = bootstrapText.retry[language];
    // 重新加载整个页面，重新执行完整初始化。
    retry.addEventListener("click", () => window.location.reload());
    app.replaceChildren(message, retry);
  }
}

// 主入口启动异步流程；错误已经在 start() 内部处理。
void start();
