import { defineConfig } from "vite";
import { deploymentConfig } from "./src/config/deployment.ts";

// Vite 构建及本地服务器共享部署配置，避免散落重复的路径和端口。
export default defineConfig({
  base: deploymentConfig.basePath,
  server: { port: deploymentConfig.devPort },
});
