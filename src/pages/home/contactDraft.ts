import { contactFields, contactFormIds } from "../../config/contact.ts";
import type { ContactInput } from "../../types/contact.ts";
import { readContactInput } from "./contactForm.ts";

/** 语言切换时仅在内存中暂存当前表单。普通页面跳转不保留草稿，也不写入浏览器存储。 */
export function captureContactDraft(root: HTMLElement): ContactInput | undefined {
  const form = root.querySelector<HTMLFormElement>("#" + contactFormIds.form);
  return form ? readContactInput(form) : undefined;
}

/** 在新语言的 DOM 中恢复输入值及同意状态；实际提交时使用全站当前语言，无需恢复隐藏参数。 */
export function restoreContactDraft(root: HTMLElement, draft: ContactInput | undefined): void {
  if (!draft) return;
  const form = root.querySelector<HTMLFormElement>("#" + contactFormIds.form);
  if (!form) return;
  for (const key of ["company", "name", "email", "phone", "message"] as const) {
    const field = form.elements.namedItem(contactFields[key].name) as HTMLInputElement | HTMLTextAreaElement | null;
    if (field) field.value = draft[key];
  }
  const consent = form.elements.namedItem(contactFields.privacyConsent.name) as HTMLInputElement | null;
  if (consent) consent.checked = draft.privacyConsent;
}
