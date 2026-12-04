import bootstrapText from "./data/bootstrap.json";
import "./style.css";
import { initializeContent } from "./data/content.ts";
import { initializeCompanyData } from "./data/company.ts";
import { getCompanyOverview } from "./data/companyView.ts";
import { companyRepository } from "./repositories/index.ts";
import { startRouter } from "./router/index.ts";

const app = document.querySelector<HTMLDivElement>("#app")!;

// Load the current company snapshot before rendering any route.
async function start(): Promise<void> {
  // 加载失败时也需要显示提示，因此启动文案随程序打包，不依赖远程 JSON。
  app.textContent = bootstrapText.loading.ja;
  try {
    await Promise.all([
      initializeCompanyData(companyRepository),
      initializeContent(import.meta.env.BASE_URL),
    ]);
    document.title = getCompanyOverview().spacedName;
    // 数据初始化完成后再启动路由。
    startRouter(app);
  } catch (error) {
    console.error("Company initialization failed", error);
    const message = document.createElement("p");
    message.setAttribute("role", "alert");
    message.textContent = bootstrapText.failure.ja;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = bootstrapText.retry.ja;
    retry.addEventListener("click", () => window.location.reload());
    app.replaceChildren(message, retry);
  }
}

void start();
