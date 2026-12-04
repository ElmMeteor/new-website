import test from "node:test";
import assert from "node:assert/strict";
import { validateContact } from "../src/validators/contact.ts";
import { createContactService, resolveContactEndpoint } from "../src/services/contactService.ts";
import { bindContactForm } from "../src/pages/home/contactForm.ts";
import { contactConfig } from "../src/config/contact.ts";
import { publicUrl, siteConfig } from "../src/config/site.ts";
import { deploymentConfig } from "../src/config/deployment.ts";
import { assets } from "../src/config/assets.ts";

// 固定合法样例只用于自动化验证，不发送真实咨询。
const valid = { company:"Example", name:"Test", email:"test@example.invalid", phone:"092-000-0000", message:"", privacyConsent:true };

test("contact validation preserves required fields and error priority", () => {
  assert.equal(validateContact(valid), undefined);
  assert.equal(validateContact({...valid, company:"  ", email:"bad"}), "required");
  assert.equal(validateContact({...valid, name:""}), "required");
  assert.equal(validateContact({...valid, email:"a@b"}), "invalidEmail");
  assert.equal(validateContact({...valid, phone:"abc"}), "invalidPhone");
  assert.equal(validateContact({...valid, phone:"", message:""}), undefined);
  assert.equal(validateContact({...valid, phone:"09012345678"}), undefined);
  assert.equal(validateContact({...valid, privacyConsent:false}), "consentRequired");
});

// 公司接口默认关闭，非法地址也不能接收用户资料。
test("unconfigured or unsafe endpoint never sends a request", async () => {
  assert.equal(contactConfig.endpoint, null);
  for (const endpoint of [null, "", "https://example.invalid/form", "//example.invalid/form", "../contact", "api/../contact", "api/contact?x=1", "api/contact#x", "api\\contact"]) {
    const service = createContactService(endpoint, async () => { assert.fail("unexpected HTTP request"); });
    assert.equal(service.available, false);
    assert.deepEqual(await service.send({...valid,language:"ja"}, new AbortController().signal), {kind:"unavailable"});
  }
  assert.equal(resolveContactEndpoint("api/contact"), "/api/contact");
  assert.equal(resolveContactEndpoint("api/contact.php"), "/api/contact.php");
});

// 只在测试中注入请求函数，验证正式 HTTP 契约，不提供运行时模拟服务。
test("contact service posts typed JSON with same-origin restrictions and cancellation signal", async () => {
  const controller = new AbortController();
  const payload = {...valid, language:"ja"};
  const service = createContactService("api/contact", async (url, init) => {
    assert.equal(url, "/api/contact");
    assert.equal(init.method, "POST");
    assert.equal(init.signal, controller.signal);
    assert.equal(init.headers.Accept, "application/json");
    assert.equal(init.headers["Content-Type"], "application/json");
    assert.equal(init.mode, "same-origin");
    assert.equal(init.credentials, "same-origin");
    assert.equal(init.redirect, "error");
    assert.equal(init.cache, "no-store");
    assert.deepEqual(JSON.parse(init.body), payload);
    return new Response('{"success":true}', {status:200});
  });
  assert.equal(service.available, true);
  assert.deepEqual(await service.send(payload, controller.signal), {kind:"success"});
});

test("HTTP success alone does not establish business success; invalid response and network errors are handled", async () => {
  const signal = new AbortController().signal;
  const send = request => createContactService("api/contact", request).send({...valid,language:"en"}, signal);
  for (const [body,status] of [['{"success":false,"errorCode":"SEND_FAILED"}',200], ['{}',200], ['{"success":"true"}',200], ['<html>OK</html>',200], [null,204], ['{"success":true}',500]]) {
    assert.deepEqual(await send(async () => new Response(body,{status})), {kind:"failure"});
  }
  assert.deepEqual(await send(async () => {throw new Error("offline")}), {kind:"networkError"});
  const controller = new AbortController();
  controller.abort();
  const service = createContactService("api/contact", async () => {throw new Error("aborted")});
  await assert.rejects(service.send({...valid,language:"ja"}, controller.signal), /aborted/);
});

// 用 EventTarget 模拟表单事件与节点状态，测试控制器而不启动浏览器或访问正式接口。
function fixture(initial = valid) {
  const button = {textContent:"submit", disabled:false};
  const form = new EventTarget();
  const fields = {...initial};
  form.elements = {namedItem(name) {
    if (name === "privacyConsent") return {checked:fields.privacyConsent};
    return {value:fields[name] ?? ""};
  }};
  form.querySelector = () => button;
  form.setAttribute = (name,value) => { form[name] = value; };
  form.resets = 0;
  form.reset = () => { form.resets++; };
  const status = {textContent:"", className:"hidden", classList:{add(name){status.className += " " + name;}}};
  const submit = () => form.dispatchEvent(new Event("submit",{cancelable:true}));
  return {form,button,fields,status,submit};
}

const nextTick = () => new Promise(resolve => setImmediate(resolve));

test("invalid input does not send, duplicate submit is blocked, success resets form", async () => {
  const {form,button,fields,status,submit} = fixture({...valid,company:""});
  let calls = 0;
  let finish;
  const service = {available:true, send(payload) {assert.deepEqual(payload,{...valid,language:"ja"});calls++;return new Promise(resolve => {finish=resolve;});}};
  const cleanup = bindContactForm(form,status,service,key=>key);
  try {
    submit();
    assert.equal(calls,0);
    assert.equal(status.textContent,"required");
    fields.company = valid.company;
    submit();
    submit();
    assert.equal(calls,1);
    assert.equal(button.disabled,true);
    assert.equal(status.textContent,"sending");
    finish({kind:"success"});
    await nextTick();
    assert.equal(form.resets,1);
    assert.equal(button.disabled,false);
    assert.equal(status.textContent,"success");
  } finally { cleanup(); }
});

test("unmount aborts request, removes listener and ignores late service response", async () => {
  const {form,button,status,submit} = fixture();
  let calls=0, signal, finish;
  const service = {available:true, send(_payload, requestSignal) {calls++;signal=requestSignal;return new Promise(resolve => {finish=resolve;});}};
  const cleanup=bindContactForm(form,status,service,key=>key);
  submit();
  assert.equal(calls,1);
  cleanup();
  cleanup();
  assert.equal(signal.aborted,true);
  assert.equal(button.disabled,false);
  finish({kind:"success"});
  await nextTick();
  assert.equal(form.resets,0);
  assert.notEqual(status.textContent,"success");
  submit();
  assert.equal(calls,1);
});

test("failed request keeps input and restores submit button", async () => {
  const {form,button,status,submit} = fixture();
  const cleanup=bindContactForm(form,status,{available:true,send:async()=>({kind:"failure"})},key=>key);
  try {
    submit();
    await nextTick();
    assert.equal(status.textContent,"failure");
    assert.equal(button.disabled,false);
    assert.equal(form.resets,0);
  } finally { cleanup(); }
});

test("public configuration preserves deployment paths and contact timings", () => {
  assert.equal(deploymentConfig.basePath,"./");
  assert.equal(deploymentConfig.devPort,8888);
  assert.equal(publicUrl("data/company.json","/new-website/"),"/new-website/data/company.json");
  assert.equal(publicUrl("/assets/logo-hd.png","/"),"/assets/logo-hd.png");
  assert.equal(assets.logo,"/assets/logo-hd.png");
  assert.equal(siteConfig.mobileBreakpoint,768);
  assert.equal(contactConfig.validationNoticeMs,3000);
  assert.equal(contactConfig.resultNoticeMs,5000);
});

// 未启用时即使直接触发表单事件也不发送、不清空数据、不虚报成功。
test("disabled contact form blocks programmatic submission", () => {
  const {form,button,status,submit} = fixture();
  const cleanup = bindContactForm(form,status,{available:false,send:async()=>{assert.fail("unexpected send");}},key=>key);
  try {
    assert.equal(button.disabled,true);
    submit();
    assert.equal(status.textContent,"unavailable");
    assert.equal(form.resets,0);
    assert.equal(button.disabled,true);
  } finally { cleanup(); }
});
