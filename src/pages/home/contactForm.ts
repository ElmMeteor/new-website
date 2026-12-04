import { contactConfig, contactFields, contactFormIds } from "../../config/contact.ts";
import { contactText } from "../../data/contact.ts";
import { contactService } from "../../services/contactService.ts";
import type { ContactInput, ContactService } from "../../types/contact.ts";
import { validateContact } from "../../validators/contact.ts";
import { getCurrentLanguage } from "../../i18n/language.ts";

/** 从当前表单读取控件，而不是全局搜索 ID，防止切换页面后误取新页面的节点。 */
export function readContactInput(form: HTMLFormElement): ContactInput {
  const value = (name: string): string => {
    const field = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;
    return field?.value ?? "";
  };
  const consent = form.elements.namedItem(contactFields.privacyConsent.name) as HTMLInputElement | null;
  return {
    company: value(contactFields.company.name),
    name: value(contactFields.name.name),
    email: value(contactFields.email.name),
    phone: value(contactFields.phone.name),
    message: value(contactFields.message.name),
    privacyConsent: consent?.checked ?? false,
  };
}

/**
 * 绑定一个已挂载的表单。返回清理函数，由公共页面模板在离开页面时调用。
 * 验证、HTTP 请求、文案分别交给独立模块；此处只管理输入、界面状态与生命周期。
 * service 和文案函数可注入以验证控制器，不增加运行时演示功能。
 */
export function bindContactForm(
  form: HTMLFormElement,
  status: HTMLElement | null,
  service: ContactService = contactService,
  text: typeof contactText = contactText,
): () => void {
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const originalText = button?.textContent || text("submit");
  const originallyDisabled = button?.disabled ?? false;

  // pending 阻止重复请求；disposed 表明当前页面已卸载。
  let pending = false;
  let disposed = false;
  let controller: AbortController | undefined;
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;

  // 新提示出现时先取消旧定时器，防止旧错误提示的计时器隐藏新发送状态。
  function cancelNotice(): void {
    if (noticeTimer !== undefined) clearTimeout(noticeTimer);
    noticeTimer = undefined;
  }

  function showStatus(message: string, state: "error" | "sending" | "success", duration?: number): void {
    cancelNotice();
    if (!status || disposed) return;
    // 只显示本站三语文案，使用 textContent 避免将文本当成 HTML。
    status.textContent = message;
    status.className = state === "error" ? "mt-4 text-sm text-red-600"
      : state === "success" ? "mt-4 text-sm text-green-600" : "mt-4 text-sm text-blue-600";
    if (duration !== undefined) {
      noticeTimer = setTimeout(() => {
        noticeTimer = undefined;
        if (!disposed) status.classList.add("hidden");
      }, duration);
    }
  }

  function setPending(value: boolean): void {
    pending = value;
    // 路由器使用 aria-busy 判断是否允许切换语言，即使按钮缺失也保持状态准确。
    form.setAttribute("aria-busy", String(value));
    if (!button) return;
    button.disabled = value || originallyDisabled || !service.available;
    button.textContent = value ? text("sending") : originalText;
  }

  async function submit(event: Event): Promise<void> {
    event.preventDefault();
    // 即使通过键盘或程序再次触发 submit，也不允许同时发送两次。
    if (disposed || pending) return;

    // 未启用时即使程序触发 submit 也不得验证或发送用户资料。
    if (!service.available) {
      showStatus(text("unavailable"), "error");
      return;
    }
    const input = readContactInput(form);
    const error = validateContact(input);
    if (error) {
      showStatus(text(error), "error", contactConfig.validationNoticeMs);
      return;
    }

    const request = new AbortController();
    controller = request;
    setPending(true);
    showStatus(text("sending"), "sending");
    try {
      // 从验证通过的输入生成明确的 JSON 契约，不发送 DOM 隐藏参数或私人服务字段。
      const result = await service.send({ ...input, language: getCurrentLanguage() }, request.signal);

      // 即使替换的服务忽略 AbortSignal，也不能更新已卸载页面。
      if (disposed || request.signal.aborted) return;
      if (result.kind === "success") {
        showStatus(text("success"), "success", contactConfig.resultNoticeMs);
        form.reset();
      } else {
        showStatus(text(result.kind), "error", result.kind === "unavailable" ? undefined : contactConfig.resultNoticeMs);
      }
    } catch {
      // 服务异常时保留输入，用户仍可在当前页面重试。
      if (!disposed && !request.signal.aborted) {
        showStatus(text("networkError"), "error", contactConfig.resultNoticeMs);
      }
    } finally {
      if (controller === request) controller = undefined;
      if (!disposed) setPending(false);
    }
  }

  // 默认无后端时永久禁用按钮；保留事件防护，防止程序提交绕过按钮。
  if (!service.available && button) button.disabled = true;
  // mountPage 已同步插入 DOM，无需原来的 100ms 延迟绑定。
  const onSubmit = (event: Event) => { void submit(event); };
  form.addEventListener("submit", onSubmit);

  return () => {
    if (disposed) return;
    disposed = true;
    form.removeEventListener("submit", onSubmit);
    cancelNotice();
    // 尽力取消尚未完成的请求。取消浏览器请求不代表服务器一定没有收到消息。
    controller?.abort();
    controller = undefined;
    setPending(false);
  };
}

/** 首页入口：取得当前页面控件并返回清理函数；缺少表单时安全返回。 */
export function initContactFormHandler(): () => void {
  const form = document.getElementById(contactFormIds.form) as HTMLFormElement | null;
  if (!form) return () => {};
  const status = document.getElementById(contactFormIds.status);
  return bindContactForm(form, status);
}
