/** 构建与开发服务器共用的部署配置，不包含任何密钥或私有凭据。 */
export const deploymentConfig = {
  // GitHub Pages 项目站点位于仓库名对应的子目录。
  basePath: "/new-website/",
  // 本地开发端口与现有 VS Code 启动配置保持一致。
  devPort: 8888,
} as const;
