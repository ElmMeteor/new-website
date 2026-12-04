# 联系表单、外部服务及系统配置（第六阶段）

## 分层

- `pages/home/contact.ts`：联系区域及表单 HTML。字段 ID、name、第三方隐藏参数由 config/contact.ts 提供。
- `pages/home/contactForm.ts`：读取当前 DOM，管理提交状态、按钮、提示及页面卸载清理。
- `validators/contact.ts`：纯输入验证函数，返回错误文案键；公司、姓名、邮箱必填，电话及正文选填，必须同意隐私政策。原日本号码验证暂不改变。
- `types/contact.ts`：输入、验证结果、发送结果与发送服务接口。
- `services/contactService.ts`：Formspree HTTP 实现。保持原有 POST、FormData、Accept、_next 参数；HTTP 错误与网络错误分别处理。
- `data/contact.ts`、`public/data/contact.json`：联系文案独立获取，文案使用全站当前语言。

## 生命周期

挂载 DOM 后立即绑定提交事件，不再依赖 100ms 延迟。发送中禁用提交按钮，同时使用 pending 防止键盘或程序重复触发。新的提示取消旧计时器。离开页面时解除事件、清除计时器、取消进行中的浏览器请求，并禁止旧结果更新 UI。取消请求不保证服务器未收到信息，因此不自动重试。HTTP 失败保留输入，成功才清空。

## 配置

- `config/deployment.ts`：部署根路径、本地端口。
- `config/site.ts`：运行时根路径、默认语言、JS 断点及动画参数。CSS 断点仍需对应检查。
- `config/assets.ts`：业务图片和 Logo 共用路径。
- `config/contact.ts`：Formspree 公开表单地址、字段契约及提示时长。不要存放私有 API 密钥。
- VS Code 调试配置仅供本地开发辅助使用。默认构建为相对路径，与域名及项目目录名无关；交付命令排除编辑器及代码托管平台专用配置。

自动测试使用模拟响应与 DOM 事件，不向正式 Formspree 发送消息。实际邮件送达及真实浏览器交互需要最终验收。
