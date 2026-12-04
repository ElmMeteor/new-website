import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { initializeLanguage, getCurrentLanguage, setCurrentLanguage, saveLanguagePreference, getDocumentLanguage, isLanguage, languageStorageKey, languages } from "../src/i18n/language.ts";
import { initializeCompanyData } from "../src/data/company.ts";
import { parseCompanyData } from "../src/validators/companyData.ts";
import { getCompanyOverview } from "../src/data/companyView.ts";
import { initializeContent, getLocalizedContent } from "../src/data/content.ts";
import { commonText } from "../src/data/common.ts";
import { contactText } from "../src/data/contact.ts";
import { getHeaderLinks } from "../src/router/navigation.ts";
import { renderLanguageSelector } from "../src/components/languageSelector.ts";
import { captureContactDraft, restoreContactDraft } from "../src/pages/home/contactDraft.ts";

// 使用内存对象模拟浏览器存储，验证仅保存语言偏好而不是用户输入。
function storage(initial) {
  const values = new Map(initial === undefined ? [] : [[languageStorageKey, initial]]);
  return {values, getItem:key=>values.get(key)??null, setItem:(key,value)=>values.set(key,value)};
}
const read = file => JSON.parse(readFileSync(new URL("../public/data/" + file + ".json", import.meta.url), "utf8"));

test("language preference defaults to Japanese and safely restores supported values", () => {
  try {
    assert.equal(initializeLanguage(storage()),"ja");
    assert.equal(initializeLanguage(storage("zh")),"zh");
    assert.equal(getDocumentLanguage(),"zh-CN");
    assert.equal(initializeLanguage(storage("fr")),"ja");
    assert.equal(initializeLanguage({getItem(){throw Error("blocked")},setItem(){}}),"ja");
    assert.equal(isLanguage("en"),true);
    assert.equal(isLanguage("__proto__"),false);
    assert.throws(()=>setCurrentLanguage("fr"),/Unsupported/);
    setCurrentLanguage("en");
    const saved = storage();
    saveLanguagePreference(saved);
    assert.deepEqual([...saved.values],[[languageStorageKey,"en"]]);
    assert.doesNotThrow(()=>saveLanguagePreference({getItem(){return null},setItem(){throw Error("blocked")}}));
    assert.equal(getCurrentLanguage(),"en");
    assert.deepEqual(languages.map(l=>l.code),["ja","zh","en"]);
  } finally { setCurrentLanguage("ja"); }
});

// 三语切换应影响所有默认数据访问入口，而不产生新的 JSON 请求。
test("all content accessors use one language state and keep route URLs unchanged", async t => {
  let requests=0;
  t.mock.method(globalThis,"fetch",async url=>{
    requests++;
    const file=new URL(url).pathname.split("/").at(-1).replace(/\.json$/,"");
    return new Response(JSON.stringify(read(file)));
  });
  await initializeCompanyData({getCompany:async()=>parseCompanyData(read("company"))});
  await initializeContent("https://example.invalid/");
  const initialRequests=requests;
  const jaPaths=getHeaderLinks().map(item=>item.href);
  try {
    for (const lang of ["ja","zh","en"]) {
      setCurrentLanguage(lang);
      assert.equal(commonText("contact"),read("common").contact[lang]);
      assert.equal(contactText("submit"),read("contact").submit[lang]);
      assert.equal(getCompanyOverview().ceo,read("company").representative[lang]);
      assert.equal(getLocalizedContent("system").title,read("system").title[lang]);
      assert.equal(getLocalizedContent("home").hero.firstLine,read("home").hero.firstLine[lang]);
      assert.deepEqual(getHeaderLinks().map(item=>item.href),jaPaths);
      assert.match(renderLanguageSelector(),new RegExp('value="'+lang+'"[^>]* selected'));
      assert.equal(commonText("contact","ja"),"お問い合わせ");
    }
    assert.equal(requests,initialRequests);
  } finally { setCurrentLanguage("ja"); }
});

// 草稿只保存用户填写的字段，隐藏的语言和主题不被旧值覆盖。
test("contact draft preserves fields and consent but not hidden provider parameters", () => {
  const model={company:{value:"Example"},name:{value:"Name"},email:{value:"test@example.invalid"},phone:{value:""},message:{value:"draft"},privacyConsent:{checked:true},_language:{value:"ja"}};
  const root = data=>({querySelector:()=>({elements:{namedItem:key=>data[key]}})});
  const draft=captureContactDraft(root(model));
  const next=Object.fromEntries(Object.keys(model).map(k=>[k,k==="privacyConsent"?{checked:false}:{value:k==="_language"?"en":""}]));
  restoreContactDraft(root(next),draft);
  assert.equal(next.company.value,"Example");
  assert.equal(next.message.value,"draft");
  assert.equal(next.privacyConsent.checked,true);
  assert.equal(next._language.value,"en");
  assert.equal(captureContactDraft({querySelector:()=>null}),undefined);
});
