/** 构建与开发服务器共用的部署配置，不包含任何密钥或私有凭据。 */
export const deploymentConfig = {
  // 相对构建路径：同一份静态产物可部署在域名根目录或任意子目录，无需重新构建。
  basePath: "./",
  // 本地开发端口与现有 VS Code 启动配置保持一致。
  devPort: 8888,
} as const;
