# 当前开发期间的可选 GitHub 辅助配置

此目录不属于网站交付本体。工作流仅负责远程验证，不发布网站。npm run handover 会自动排除此目录。即使不使用 GitHub，也可运行 README 中的全部开发、测试、构建及交付命令。

若当前维护者以后需要更新原 GitHub Pages 预览站点，先经授权确认源码版本，再执行 npm run build。使用该平台允许的方式将 dist 的内容发布到原 gh-pages 发布源（保留 .nojekyll），无需网站工程安装 gh-pages 包。当前默认相对构建可继续用于原 /new-website/ 地址。不要把源代码直接作为发布产物，不要未经确认自动部署。
