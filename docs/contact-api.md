# お問い合わせ 后端接口对接规格

## 范围与启用条件

本项目交付正式前端，不包含 PHP、数据库、SMTP、验证码服务器或演示发送服务。当前公司后端实现及部署环境未知。默认 `src/config/contact.ts` 的 `contactConfig.endpoint` 为 null，表单明确显示暂不可发送，按钮禁用，不产生请求。公司电话仍可正常查看。

接手者实现以下接口、确认真实收件及安全要求后，将 endpoint 设置为站点内相对路径（例如 `"api/contact"` 或 `"api/contact.php"`），重新构建并部署。路径相对网站入口目录，不允许外部 URL、查询参数、目录穿越或重定向。无需修改页面组件、表单控制器或日语文案。

## 请求

- HTTP POST，同源 HTTPS（本地开发可 HTTP）。
- Content-Type: application/json；Accept: application/json。
- 字符编码 UTF-8；请求体字段如下。

| 字段 | JSON 类型 | 当前前端规则 |
|---|---|---|
| company | string | 必填 |
| name | string | 必填 |
| email | string | 必填，邮箱格式 |
| phone | string | 可选，空字符串或现有日本号码格式 |
| message | string | 可选，空字符串允许 |
| privacyConsent | boolean | 必须为 true |
| language | string | 固定 `ja`，保留后端契约 |

```json
{
  "company": "株式会社〇〇",
  "name": "山田太郎",
  "email": "example@example.invalid",
  "phone": "",
  "message": "システム開発について",
  "privacyConsent": true,
  "language": "ja"
}
```

规则沿用当前新版前端，不擅自变更为旧系统的必填规则。若公司需要修改，须同步调整前端验证、必填标识、日语文案及后端验证。

## 响应

成功必须同时满足 HTTP 2xx 且响应 JSON 含布尔值 success: true，表示咨询已被公司可靠接收并进入约定处理流程，不得将尚未接收的请求虚报成功。

```json
{"success": true}
```

失败可返回对应 HTTP 4xx/5xx，或 JSON success: false：

```json
{"success": false, "errorCode": "SEND_FAILED"}
```

errorCode 可用于后端日志和未来错误细分。目前前端统一显示本地化失败提示，不显示后端原始错误。HTML、空响应、非布尔 success 和重定向均不视为成功。网络异常另行提示。仅成功才清空表单，不自动重试；浏览器取消请求不代表服务器未收到。

## 后端责任及旧系统接入

接手者负责服务器端必填/格式/长度及同意验证、垃圾提交防护、合理限流、必要的验证码或 CSRF 防护、邮件/数据库配置、敏感信息保护、日志脱敏以及授权收件测试。不得信任前端验证或客户端提供的 IP。不得把 SMTP 密码及数据库凭据放入公开代码或静态产物。

原 MetInfo 页面曾通过 feedback/index.php 提交 multipart 表单，字段为 para6（公司）、para5（姓名）、para7（邮箱）、para8（电话）、para12（咨询内容），并包含验证码及隐藏参数。实际 PHP 处理、会话与邮件配置尚未取得。若保留旧后端，由接手者在服务端实现 JSON 接口适配并确认旧契约及安全性；不要直接把现有前端连到未经核实的旧提交地址。旧系统的验证码不在本次开发范围。

## 验收

- 未配置或无效接口时，无 POST 请求且不显示成功。
- 配置合法接口后，确认发送成功、业务失败、HTTP 失败、网络异常及重复提交防护。
- 用公司授权收件邮箱确认真实咨询处理；检查目标服务器路径、HTTPS、安全及隐私要求。
- 自动化单元测试只注入受控响应验证前端契约，不包含运行时模拟发送功能。
