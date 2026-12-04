import { initializeLanguage, getDocumentLanguage } from "./i18n/language.ts";
import { siteConfig } from "./config/site.ts";
import bootstrapText from "./data/bootstrap.json";
import "./style.css";
import { initializeContent } from "./data/content.ts";
import { initializeCompanyData } from "./data/company.ts";
import { renderSiteError } from "./components/siteError.ts";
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
    // 数据初始化完成后再启动路由。
    startRouter(app);
  } catch (error) {
    // 数据或首次渲染失败统一显示后备界面，错误详情只留在控制台。
    console.error("Website initialization failed", error);
    renderSiteError(app, "failure");
  }
}

// 主入口启动异步流程；错误已经在 start() 内部处理。
void start();
