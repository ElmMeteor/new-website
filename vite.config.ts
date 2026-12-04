import { defineConfig } from "vite";
import { deploymentConfig } from "./src/config/deployment.ts";

// 默认使用可迁移的相对构建路径；Vite 开发服务器自动使用根路径。
// 如目标环境明确要求绝对路径，也可以通过 Vite 的 --base 参数覆盖。
export default defineConfig({
  base: deploymentConfig.basePath,
  server: { port: deploymentConfig.devPort },
});
