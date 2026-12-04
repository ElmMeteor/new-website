import test from "node:test";
import assert from "node:assert/strict";
import { validateContact } from "../src/validators/contact.ts";
import { createFormspreeService } from "../src/services/contactService.ts";
import { bindContactForm } from "../src/pages/home/contactForm.ts";
import { contactConfig, contactFields, contactProviderFields } from "../src/config/contact.ts";
import { publicUrl, siteConfig } from "../src/config/site.ts";
import { deploymentConfig } from "../src/config/deployment.ts";
import { assets } from "../src/config/assets.ts";

// 固定合法样例仅用于本地模拟，不向第三方发送真实消息。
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

test("provider sends original field contract and cancellation signal", async () => {
  const controller = new AbortController();
  const form = new FormData();
  form.set(contactFields.company.name, valid.company);
  form.set(contactProviderFields.language, "ja");
  form.set(contactProviderFields.next, "old");
  const service = createFormspreeService("https://example.invalid/form", async (url, init) => {
    assert.equal(url, "https://example.invalid/form");
    assert.equal(init.method, "POST");
    assert.equal(init.signal, controller.signal);
    assert.equal(init.headers.Accept, "application/json");
    assert.equal(init.body.get("company"), valid.company);
    assert.equal(init.body.get("_language"), "ja");
    assert.deepEqual(init.body.getAll("_next"), [""]);
    return new Response("{}", {status:200});
  });
  assert.deepEqual(await service.send(form, controller.signal), {kind:"success"});
});

test("provider distinguishes HTTP rejection, malformed response and network failure", async () => {
  const signal = new AbortController().signal;
  const send = request => createFormspreeService("https://example.invalid/form", request).send(new FormData(), signal);
  assert.deepEqual(await send(async () => new Response('{"error":"Rejected"}',{status:422})), {kind:"failure",message:"Rejected"});
  assert.deepEqual(await send(async () => new Response("not json",{status:500})), {kind:"failure"});
  assert.deepEqual(await send(async () => {throw new Error("offline")}), {kind:"networkError"});
  const controller = new AbortController();
  controller.abort();
  const service = createFormspreeService("https://example.invalid/form", async () => {throw new Error("aborted")});
  await assert.rejects(service.send(new FormData(), controller.signal), /aborted/);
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
  const service = {send() {calls++;return new Promise(resolve => {finish=resolve;});}};
  const cleanup = bindContactForm(form,status,service,()=>new FormData(),key=>key);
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
  const service = {send(_form, requestSignal) {calls++;signal=requestSignal;return new Promise(resolve => {finish=resolve;});}};
  const cleanup=bindContactForm(form,status,service,()=>new FormData(),key=>key);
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
  const cleanup=bindContactForm(form,status,{send:async()=>({kind:"failure",message:"Rejected"})},()=>new FormData(),key=>key);
  try {
    submit();
    await nextTick();
    assert.equal(status.textContent,"Rejected");
    assert.equal(button.disabled,false);
    assert.equal(form.resets,0);
  } finally { cleanup(); }
});

test("public configuration preserves deployment paths and contact timings", () => {
  assert.equal(deploymentConfig.basePath,"/new-website/");
  assert.equal(deploymentConfig.devPort,8888);
  assert.equal(publicUrl("data/company.json","/new-website/"),"/new-website/data/company.json");
  assert.equal(publicUrl("/assets/logo-hd.png","/"),"/assets/logo-hd.png");
  assert.equal(assets.logo,"/assets/logo-hd.png");
  assert.equal(siteConfig.mobileBreakpoint,768);
  assert.equal(contactConfig.validationNoticeMs,3000);
  assert.equal(contactConfig.resultNoticeMs,5000);
});
