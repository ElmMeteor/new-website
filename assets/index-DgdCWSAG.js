(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e,t,n=`./`){return e===`./`||e===`.`||e===``?t?new URL(n,t).pathname:`/`:e.endsWith(`/`)?e:e+`/`}var t={baseUrl:e(`./`,typeof window>`u`?void 0:window.location.href,typeof document>`u`?`./`:document.querySelector(`meta[name="site-base"]`)?.content??`./`),mobileBreakpoint:768,desktopMenuBreakpoint:1024,revealThreshold:.85,subpageHeaderThreshold:16,homeAnchorGap:12,heroParallaxFactor:.1,heroParallaxScale:1.05,workParallaxFactor:.15};function n(e,n=t.baseUrl){return n.replace(/\/$/,``)+`/`+e.replace(/^\//,``)}var r={hero:n(`assets/hero-ai-technology.jpg`),logo:n(`assets/logo-hd.png`),heroLogo:n(`assets/logo-horizontal.svg`),vision:n(`assets/vision-technology.jpg`),system:n(`assets/service-system-analytics.jpg`),dx:n(`assets/service-dx-partnership.jpg`),international:n(`assets/service-global.jpg`),recycling:n(`assets/service-recycling.jpg`),recruit:n(`assets/recruit-office-building.jpg`)};function i(e){return typeof e==`string`&&/^(?:[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\/)*[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*$/.test(e)&&!/\s/.test(e)}var a={validationNoticeMs:3e3,resultNoticeMs:5e3,requestTimeoutMs:3e4},o={form:`contact-form`,status:`form-status`},s={company:{id:`contact-company`,name:`company`},name:{id:`name`,name:`name`},email:{id:`email`,name:`email`},phone:{id:`phone`,name:`phone`},message:{id:`contact-message`,name:`message`},privacyConsent:{id:`privacy-consent`,name:`privacyConsent`}};function c(e,t){if(typeof e!=`object`||!e||Array.isArray(e))throw Error(`Invalid company data: `+t+` (expected object)`);return e}function l(e,t,n){if(!n(e))throw Error(`Invalid company data: `+t)}var u=e=>typeof e==`string`&&e.trim().length>0,d=e=>Array.isArray(e)&&e.length>0&&e.every(u),f=(e,t)=>n=>typeof n==`number`&&Number.isSafeInteger(n)&&n>=e&&n<=t,p=e=>t=>typeof t==`string`&&e.test(t),m=p(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),h=p(/^(?:[01]\d|2[0-3]):[0-5]\d$/),g=e=>{if(typeof e!=`string`)return!1;try{let t=new URL(e);return t.protocol===`https:`&&!t.username&&!t.password}catch{return!1}};function _(e){let t=c(e,`company`);l(t.nameLines,`nameLines`,d),l(t.englishName,`englishName`,u),l(t.brandParts,`brandParts`,e=>Array.isArray(e)&&e.length===2&&e.every(u)),l(t.representative,`representative`,u);let n=c(t.established,`established`);l(n.year,`established.year`,f(1,9999)),l(n.month,`established.month`,f(1,12));let r=c(t.capital,`capital`);l(r.amount,`capital.amount`,f(0,2**53-1)),l(r.currency,`capital.currency`,e=>e===`JPY`);let i=c(t.address,`address`);l(i.postalCode,`address.postalCode`,p(/^\d{3}-\d{4}$/)),l(i.lines,`address.lines`,d),l(i.mapEmbedUrl,`address.mapEmbedUrl`,e=>g(e)&&typeof e==`string`&&new URL(e).origin===`https://www.google.com`&&new URL(e).pathname===`/maps/embed`),l(t.phone,`phone`,p(/^\+?[\d() -]+$/)),l(t.email,`email`,m);let a=c(t.businessHours,`businessHours`);l(a.start,`businessHours.start`,h),l(a.end,`businessHours.end`,h),l(a.days,`businessHours.days`,u),l(t.bankName,`bankName`,u);let o=c(t.services,`services`);for(let e of[`system`,`dx`,`international`,`recycling`])l(o[e],`services.`+e,u);let s=c(t.partner,`partner`);l(s.name,`partner.name`,u),l(s.website,`partner.website`,g);let _=c(t.recruitmentContact,`recruitmentContact`);l(_.person,`recruitmentContact.person`,u),l(_.email,`recruitmentContact.email`,m),l(t.copyrightStartYear,`copyrightStartYear`,f(1,9999));let v=c(t.labels,`labels`);for(let e of[`eyebrow`,`companyName`,`location`,`established`,`representative`,`capital`,`phone`,`email`,`services`,`partner`])l(v[e],`labels.`+e,u);return e}function v(e,t){throw Error(`Invalid content: `+e+` (`+t+`)`)}function y(e,t){return typeof e!=`object`||!e||Array.isArray(e)?v(t,`expected object`):e}function b(e,t){let n=Array.from(e.matchAll(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g),e=>e[1]);return/[{}]/.test(e.replace(/\{[a-zA-Z][a-zA-Z0-9]*\}/g,``))&&v(t,`malformed placeholder`),n.sort()}function x(e=[],t=[]){return(n,r)=>{typeof n==`string`&&n.trim()||v(r,`expected non-empty text`);let i=b(n,r);for(let n of i)!e.includes(n)&&!t.includes(n)&&v(r,`unknown placeholder `+n);for(let t of e)i.includes(t)||v(r,`missing placeholder `+t)}}var S=x();function C(...e){return Object.fromEntries(e.map(e=>[e,S]))}function w(e,t={}){return(n,r)=>{let i=y(n,r);for(let[t,n]of Object.entries(e))Object.hasOwn(i,t)||v(r+`.`+t,`missing required field`),n(i[t],r+`.`+t);for(let n of Object.keys(i))Object.hasOwn(e,n)||(Object.hasOwn(t,n)||v(r+`.`+n,`unexpected field`),t[n](i[n],r+`.`+n))}}function T(e,t=1){return(n,r)=>{(!Array.isArray(n)||n.length<t)&&v(r,`expected array with at least `+t+` item(s)`),n.forEach((t,n)=>e(t,r+`.`+n))}}var ee=(e,t)=>{typeof e!=`boolean`&&v(t,`expected boolean`)};function te(e){let t=T(x([],[e]));return(n,r)=>{t(n,r),n.some(t=>b(t,r).includes(e))||v(r,`missing paragraph reference `+e)}}var ne={...C(`home`,`company`,`recruit`,`contact`,`privacy`,`message`,`menuOpen`,`mobileNav`,`serviceEyebrow`,`recruitEyebrow`,`contactEyebrow`,`informationEyebrow`,`ourService`,`consultation`,`phone`,`address`,`email`,`telephoneLabel`,`systemEyebrow`,`globalEyebrow`,`recyclingEyebrow`,`systemImageAlt`,`dxImageAlt`,`recruitImageAlt`,`dxEyebrow`),copyright:x([`year`,`company`])},re={...C(`info`,`subtitle`,`addressLabel`,`hoursLabel`,`formTitle`,`companyName`,`name`,`companyPlaceholder`,`namePlaceholder`,`emailPlaceholder`,`phonePlaceholder`,`message`,`messagePlaceholder`,`submit`,`required`,`invalidEmail`,`invalidPhone`,`consentRequired`,`sending`,`success`,`failure`,`networkError`,`timeout`,`unavailable`,`mapTitle`),consent:x([`privacy`])},ie={company:e=>{_(e)},system:w({vision:T(S,2),services:T(w({title:S,content:T(S)})),presentation:w({...C(`heroLead`,`strengthEyebrow`,`strengthHeading`),servicesHeading:x([`serviceName`])})}),internationalTrade:w({...C(`lead`,`introduction`,`sourcingDescription`,`closingTitle`),consultingParagraphs:T(S),closingParagraphs:T(S),presentation:w({...C(`wholesaleTitle`,`consultingTitle`,`servicesHeading`,`approachEyebrow`),imageAlt:x([`serviceName`])})}),itDxSupport:w({...C(`lead`,`introduction`,`closing`),services:T(w(C(`title`,`description`))),presentation:w({...C(`supportEyebrow`,`closingHeading`),servicesHeading:x([`serviceName`])})}),recyclingBusiness:w({...C(`mainTitle`,`closingTitle`),leadLines:T(S,2),sections:T(w({title:S,paragraphs:T(S)})),closingParagraphs:T(S),presentation:w({imageAlt:x([`serviceName`])})}),common:w(ne),home:w({hero:w({...C(`firstLine`,`imageAlt`),secondLine:x([`future`]),slogan:x([`company`])}),future:S,vision:w({...C(`title`,`eyebrow`,`imageAlt`,`quotation`),keywords:T(S),paragraphs:te(`quotation`)}),message:w({...C(`eyebrow`,`heading`,`firstLine`),secondLine:x([`future`]),signature:x([`role`,`ceo`]),paragraphs:te(`company`)}),services:w({...C(`eyebrow`,`heading`,`introduction`),system:w({description:S,items:T(S)}),dx:w(C(`description`)),international:w(C(`description`)),recycling:w({...C(`lead`,`description`),items:T(S)})}),recruit:w({firstLine:x([`future`]),...C(`secondLine`,`description`,`link`),tags:T(S)})}),contact:w(re),"contact-config":w({endpoint:(e,t)=>{e!==null&&!i(e)&&v(t,`expected null or same-site relative endpoint`)}}),recruitment:w({...C(`noticeTitle`,`statusEyebrow`,`statusTitle`,`requirementsEyebrow`,`requirementsTitle`,`contactPersonLabel`,`contactEmailLabel`),noticeLines:T(S,2),rows:T(w({label:S,values:T(S)}))}),privacyPolicy:w({...C(`eyebrow`,`lead`,`imageAlt`,`policyEyebrow`,`policyHeading`),description:x([`company`]),sections:T(w(C(`title`,`body`),{items:T(S),showContact:ee}))})};Object.freeze(Object.keys(ie));function ae(e,t){ie[e](t,e)}async function oe(e,t,n=fetch){let r;try{r=await n(e,{cache:`no-cache`})}catch(e){throw Error(`Data request failed: `+t+` (network)`,{cause:e})}if(!r.ok)throw Error(`Data request failed: `+t+` (HTTP `+r.status+`)`);try{return await r.json()}catch(e){throw Error(`Invalid JSON: `+t,{cause:e})}}var E=new Map,se=new Map;function D(e,t){if(E.has(t))return Promise.resolve();let r=se.get(t);if(r)return r;let i=(async()=>{let r=await oe(n(`data/`+t+`.json`,e),t+`.json`);ae(t,r),E.set(t,r)})().finally(()=>se.delete(t));return se.set(t,i),i}function ce(e){return E.has(e)}function O(e){if(!E.has(e))throw Error(`Content not initialized: `+e);return E.get(e)}var le={invalidCharacters:`入力欄に使用できない文字が含まれています。改行などをご確認ください。`,invalidLength:`入力内容が長すぎます。会社名・お名前は各200文字、本文は5000文字以内で入力してください。`,invalidInput:`入力内容を確認してください。メールアドレスや入力文字数をご確認ください。`,rateLimited:`送信回数の上限に達しました。時間をおいて再度お試しいただくか、お電話にてお問い合わせください。`,failure:`送信に失敗しました。時間をおいて再度お試しいただくか、お電話にてお問い合わせください。`};function ue(){return O(`company`)}function de(e){let t=e.amount;return t%1e4==0?String(t/1e4)+`万円`:t.toLocaleString(`ja-JP`)+`円`}function fe(e){return e.year+`年`+e.month+`月`}function k(){let e=ue(),t=e.nameLines,n=e.address.lines,r=`〒`+e.address.postalCode+` `+n.join(`
`),i=e.labels,a=e.businessHours.start.replace(/^0/,``),o={system:e.services.system,dx:e.services.dx,international:e.services.international,recycling:e.services.recycling};return{nameLines:t,name:t.join(``),spacedName:t.join(` `),englishName:e.englishName,brandParts:e.brandParts,brand:e.brandParts.join(` `),location:r,ceo:e.representative,established:fe(e.established),capital:de(e.capital),phone:e.phone,email:e.email,bankName:e.bankName,serviceNames:o,services:Object.values(o),partnerCompany:e.partner.name,partnerWebsite:e.partner.website,hours:e.businessHours.days+` `+a+`－`+e.businessHours.end,mapEmbedUrl:e.address.mapEmbedUrl,recruitmentPerson:e.recruitmentContact.person,recruitmentEmail:e.recruitmentContact.email,copyrightStartYear:e.copyrightStartYear,labels:i}}function A(e){return O(`common`)[e]}function j(e,t){return e.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g,(e,n)=>{if(!Object.hasOwn(t,n))throw Error(`Missing text parameter: `+n);return String(t[n])})}function M(e){return Object.hasOwn(le,e)?le[e]:O(`contact`)[e]}var pe={get title(){return A(`contact`)},get info(){return M(`info`)}};function N(){return O(`home`)}var me={image:r.hero,logo:r.heroLogo,get slogan(){return j(N().hero.slogan,{company:k().name})}},P={image:r.vision,get title(){return N().vision.title},get keywords(){return N().vision.keywords},get paragraphs(){let e=N().vision;return e.paragraphs.map(t=>j(t,{quotation:e.quotation}))}},he={get paragraphs(){return N().message.paragraphs.map(e=>j(e,{company:k().name}))},get signature(){let e=k();return j(N().message.signature,{role:e.labels.representative,ceo:e.ceo})}};function ge(){let e=N().services,t=k();return[{key:`system`,title:t.serviceNames.system,englishTitle:A(`systemEyebrow`),description:e.system.description,items:e.system.items,image:r.system,imageAlt:A(`systemImageAlt`)},{key:`dx`,title:t.serviceNames.dx,englishTitle:A(`dxEyebrow`),description:e.dx.description,items:ce(`itDxSupport`)?O(`itDxSupport`).services.map(e=>e.title):void 0,image:r.dx,imageAlt:A(`dxImageAlt`)},{key:`international`,title:t.serviceNames.international,englishTitle:A(`globalEyebrow`),description:e.international.description,image:r.international,imageAlt:t.serviceNames.international},{key:`recycling`,title:t.serviceNames.recycling,englishTitle:A(`recyclingEyebrow`),lead:e.recycling.lead,description:e.recycling.description,items:e.recycling.items,image:r.recycling,imageAlt:t.serviceNames.recycling}]}function F(){return O(`recruitment`)}function _e(){let e=k(),t=F();return{title:A(`recruit`),noticeTitle:t.noticeTitle,noticeLines:t.noticeLines,rows:[...t.rows,{label:e.labels.phone,values:[A(`telephoneLabel`)+` `+e.phone]},{label:t.contactPersonLabel,values:[e.recruitmentPerson]},{label:t.contactEmailLabel,values:[e.recruitmentEmail]}],inquiryLabel:A(`contact`)}}var I={hero:{path:``,title:`株式会社 弘毅インターナショナル`,description:`福岡の株式会社弘毅インターナショナル。システム開発、IT・DX支援、国際ビジネス、リサイクル業を通じて企業の成長をサポートします。`,index:!0},services:{path:`services`,title:`事業内容`,description:`株式会社弘毅インターナショナルの事業内容。`,index:!1,anchor:`works`},vision:{path:`vision`,title:`企業理念`,description:`株式会社弘毅インターナショナルの企業理念。`,index:!1,anchor:`about`},message:{path:`message`,title:`社長ご挨拶`,description:`株式会社弘毅インターナショナルの社長ご挨拶。`,index:!1,anchor:`message`},company:{path:`company`,title:`会社概要`,description:`株式会社弘毅インターナショナルの会社概要。`,index:!1,anchor:`company`},recruit:{path:`recruit`,title:`採用情報`,description:`株式会社弘毅インターナショナルの採用情報。`,index:!1,anchor:`recruit`},contact:{path:`contact`,title:`お問い合わせ`,description:`株式会社弘毅インターナショナルへのお問い合わせ。`,index:!1,anchor:`contact`},systemDevelopment:{path:`system-development`,title:`システム開発`,description:`株式会社弘毅インターナショナルのシステム開発事業。`,index:!0},itDxSupport:{path:`it-dx-support`,title:`IT・DX支援`,description:`株式会社弘毅インターナショナルのIT・DX支援事業。`,index:!0},internationalTrade:{path:`international-trade`,title:`国際ビジネス`,description:`株式会社弘毅インターナショナルの国際ビジネス。`,index:!0},recyclingBusiness:{path:`recycling-business`,title:`リサイクル業`,description:`株式会社弘毅インターナショナルのリサイクル業。`,index:!0},recruitment:{path:`recruitment`,title:`求人情報`,description:`株式会社弘毅インターナショナルの求人情報・募集要項。`,index:!0},privacyPolicy:{path:`privacy-policy`,title:`プライバシーポリシー`,description:`株式会社弘毅インターナショナルのプライバシーポリシー。`,index:!0}},L={hero:{id:`hero`,page:`home`},services:{id:I.services.anchor,page:`home`},vision:{id:I.vision.anchor,page:`home`},message:{id:I.message.anchor,page:`home`},company:{id:I.company.anchor,page:`home`},recruit:{id:I.recruit.anchor,page:`home`},contact:{id:I.contact.anchor,page:`home`},systemDevelopment:{id:`system-development`,page:`systemDevelopment`},itDxSupport:{id:`it-dx-support`,page:`itDxSupport`},internationalTrade:{id:`international-trade`,page:`internationalTrade`},recyclingBusiness:{id:`recycling-business`,page:`recyclingBusiness`},recruitment:{id:`recruitment`,page:`recruitment`},privacyPolicy:{id:`privacy-policy`,page:`privacyPolicy`}};function R(e){return L[e].id}function ve(e){return`#`+R(e)}function z(e,n=t.baseUrl){let r=n.endsWith(`/`)?n:n+`/`;return L[e].page===`home`?e===`hero`?r:r+ve(e):r+I[e].path+`/`}function ye(e){return Object.keys(L).find(t=>ve(t)===e)}function be(e,n=t.baseUrl){let r=n.endsWith(`/`)?n:n+`/`,i=e.pathname;if(i!==r.slice(0,-1)&&!i.startsWith(r))return;let a=(i===r.slice(0,-1)?``:i.slice(r.length)).replace(/(?:^|\/)index\.html$/,``).replace(/\/$/,``);return a?Object.keys(L).find(e=>I[e].path===a):ye(e.hash)??`hero`}function xe(e){let t=L[e].page===`home`?I.hero:I[e];return{title:L[e].page===`home`?t.title:t.title+` | `+I.hero.title,description:t.description,canonical:`https://koki-intl.jp/`+(t.index&&t.path?t.path+`/`:``)}}function Se(e){let t=xe(e);document.title=t.title,document.querySelector(`meta[name="description"]`)?.setAttribute(`content`,t.description),document.querySelector(`link[rel="canonical"]`)?.setAttribute(`href`,t.canonical)}function Ce(e,t){let n=new URL(t),r=new URL(e,n);if(r.origin!==n.origin)return;let i=be(r);return i&&L[i].page===`home`?i:void 0}var we={hero:()=>A(`home`),services:()=>k().labels.services,vision:()=>O(`home`).vision.title,message:()=>A(`message`),company:()=>A(`company`),recruit:()=>A(`recruit`),contact:()=>A(`contact`),systemDevelopment:()=>k().serviceNames.system,itDxSupport:()=>k().serviceNames.dx,internationalTrade:()=>k().serviceNames.international,recyclingBusiness:()=>k().serviceNames.recycling,recruitment:()=>A(`recruit`),privacyPolicy:()=>A(`privacy`)},Te=[`hero`,`services`,`company`,`recruit`,`contact`],Ee=[{title:()=>A(`serviceEyebrow`),routes:[`systemDevelopment`,`internationalTrade`,`itDxSupport`,`recyclingBusiness`]},{title:()=>k().labels.eyebrow,routes:[`message`,`company`]},{title:()=>A(`recruitEyebrow`),routes:[`recruitment`]},{title:()=>A(`contactEyebrow`),routes:[`contact`]},{title:()=>A(`informationEyebrow`),routes:[`privacyPolicy`]}];function B(e){return{key:e,id:R(e),label:we[e](),href:z(e)}}function De(){return Te.map(B)}function Oe(){return Ee.map(e=>({title:e.title(),links:e.routes.map(B)}))}var V={failure:`会社情報を読み込めませんでした。再読み込みしてください。`,retry:`再読み込み`,pageFailure:`ページを表示できませんでした。再読み込みしてください。`,backHome:`ホームに戻る`,contactUnavailable:`お問い合わせフォームは現在ご利用いただけません。お電話またはメールにてお問い合わせください。`};function ke(e,t,n=()=>window.location.reload()){let r=document.createElement(`section`);r.className=`min-h-screen flex flex-col items-center justify-center gap-5 px-5 text-center`;let i=document.createElement(`p`);i.setAttribute(`role`,`alert`),i.textContent=V[t];let a=document.createElement(`button`);if(a.type=`button`,a.className=`btn-primary`,a.textContent=V.retry,a.addEventListener(`click`,n,{once:!0}),r.append(i,a),t===`pageFailure`){let e=document.createElement(`a`);e.href=z(`hero`),e.className=`text-primary underline`,e.textContent=V.backHome,r.append(e);let t=document.createElement(`nav`);t.className=`flex flex-wrap justify-center gap-4 text-sm`;try{for(let e of Oe().flatMap(e=>e.links)){if(L[e.key].page===`home`)continue;let n=document.createElement(`a`);n.href=e.href,n.textContent=e.label,n.className=`text-primary underline`,t.append(n)}r.append(t)}catch{}}e.replaceChildren(r)}var{revealThreshold:Ae,mobileBreakpoint:je}=t;function Me(e){let t=0,n=()=>{t=0,e({scrollY:window.scrollY,viewportHeight:window.innerHeight})},r=()=>{t===0&&(t=window.requestAnimationFrame(n))},i=window.matchMedia(`(prefers-reduced-motion: reduce)`);return window.addEventListener(`scroll`,r,{passive:!0}),window.addEventListener(`resize`,r),i.addEventListener(`change`,r),n(),()=>{t!==0&&window.cancelAnimationFrame(t),window.removeEventListener(`scroll`,r),window.removeEventListener(`resize`,r),i.removeEventListener(`change`,r)}}function H(){return window.matchMedia(`(max-width: ${je}px)`).matches}function Ne(){return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}function Pe(e,n){if(!e)return;let r=document.querySelector(`.koki-hero-logo`);r?r.getBoundingClientRect().bottom<=e.getBoundingClientRect().bottom?e.classList.add(`scrolled`):e.classList.remove(`scrolled`):n>t.subpageHeaderThreshold?e.classList.add(`scrolled`):e.classList.remove(`scrolled`)}function Fe(e,t){let n=Ne();for(let r of e)(n||r.getBoundingClientRect().top<t*Ae)&&(r.classList.remove(`opacity-0`,`translate-y-10`),r.classList.add(`opacity-100`,`translate-y-0`))}function Ie(){let e=document.getElementById(`header`),n=document.getElementById(`headerMenuButton`),r=document.getElementById(`mobileNav`);if(!e||!n||!r)return()=>{};let i=()=>{e.classList.remove(`menu-open`),n.setAttribute(`aria-expanded`,`false`)},a=()=>{let t=!e.classList.contains(`menu-open`);e.classList.toggle(`menu-open`,t),n.setAttribute(`aria-expanded`,t?`true`:`false`)},o=e=>{e.stopPropagation(),a()},s=t=>{let n=t.target;n&&!e.contains(n)&&i()},c=e=>{e.target?.closest(`a`)&&i()},l=()=>{window.matchMedia(`(min-width: ${t.desktopMenuBreakpoint}px)`).matches&&i()};return n.addEventListener(`click`,o),r.addEventListener(`click`,c),document.addEventListener(`click`,s),window.addEventListener(`resize`,l),window.addEventListener(`hashchange`,i),()=>{n.removeEventListener(`click`,o),r.removeEventListener(`click`,c),document.removeEventListener(`click`,s),window.removeEventListener(`resize`,l),window.removeEventListener(`hashchange`,i)}}function U(e){return e.replace(/[&<>"']/g,e=>{switch(e){case`&`:return`&amp;`;case`<`:return`&lt;`;case`>`:return`&gt;`;case`"`:return`&quot;`;default:return`&#39;`}})}var W=`w-full px-5 sm:px-6 md:px-10`,Le=`px-5 sm:px-6 md:px-10`,G=`py-16 md:py-20`,Re=`subpage-banner-offset`;function ze(e,t){return`
    <div class="text-center mb-2 fade-up opacity-0 translate-y-10">
      <h2 class="section-heading">${U(e)}</h2>
      <div class="heading-border"><div class="heading-border-inner"></div></div>
      ${t?`<p class="text-gray-500 text-sm">${U(t)}</p>`:``}
    </div>
  `}function Be(e=`.fade-up`){let t=document.getElementById(`header`),n=document.querySelectorAll(e);return Me(({scrollY:e,viewportHeight:r})=>{Pe(t,e),Fe(n,r)})}function Ve(e=!1){let t=De(),n=B(`hero`),i=B(`contact`),a=U(k().brand),o=`
    ${H()?``:`<img src="${r.logo}" alt="${a}" class="header-logo-img">`}
    <span class="header-logo-text">${a}</span>`,s=`<a href="${n.href}" class="header-logo flex items-center gap-2"${e?` data-home-anchor="${n.id}"`:``}>${o}</a>`,c=t.filter(e=>e.key!==`contact`).map(t=>`<a href="${t.href}" class="header-nav-link"${e?` data-home-anchor="${t.id}"`:``}>${U(t.label)}</a>`).join(``),l=t.map(t=>`<a href="${t.href}" class="mobile-nav-link"${e?` data-home-anchor="${t.id}"`:``}>${U(t.label)}</a>`).join(``);return`
<header id="header" class="fixed top-0 w-full z-50 ${e?`is-home`:`is-subpage`}">
  <div class="header-inner max-w-7xl mx-auto flex items-center ${Le}">
    ${s}
    <button
      id="headerMenuButton"
      class="header-menu-btn ml-auto lg:hidden"
      type="button"
      aria-label="${U(A(`menuOpen`))}"
      aria-expanded="false"
      aria-controls="mobileNav"
    >
      <span></span>
      <span></span>
      <span></span>
    </button>
    <nav class="hidden lg:flex items-center gap-4 ml-auto">
      ${c}
      <a href="${i.href}" class="btn-primary header-contact-btn text-xs px-5 py-2"${e?` data-home-anchor="${i.id}"`:``}>${U(i.label)}</a>
    </nav>
  </div>
  <nav id="mobileNav" class="mobile-nav lg:hidden" aria-label="${U(A(`mobileNav`))}">
    <div class="mobile-nav-panel">
      ${l}
    </div>
  </nav>
</header>
  `}function K(e){return`<ul class="space-y-2">${e.map(e=>`<li><a href="${e.href}" class="text-gray-500 hover:text-primary transition-colors text-sm">${U(e.label)}</a></li>`).join(``)}</ul>`}function He(){let[e,t,n,r,i]=Oe(),a=k();return`
<footer class="bg-gray-800 text-white pt-16 pb-8">
  <div class="${W}">
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 mb-12">
      <div class="sm:col-span-2 md:col-span-1">
        <p class="text-white font-bold text-sm mb-1">${U(a.brand)}</p>
        <p class="text-gray-400 text-xs mb-4">${U(a.spacedName)}</p>
      </div>
      <div>
        <h3 class="text-white font-semibold text-sm mb-4 tracking-wide">${U(e.title)}</h3>
        ${K(e.links)}
      </div>
      <div>
        <h3 class="text-white font-semibold text-sm mb-4 tracking-wide">${U(t.title)}</h3>
        ${K(t.links)}
        <h3 class="text-white font-semibold text-sm mt-6 mb-4 tracking-wide">${U(n.title)}</h3>
        ${K(n.links)}
      </div>
      <div>
        <h3 class="text-white font-semibold text-sm mb-4 tracking-wide">${U(r.title)}</h3>
        ${K(r.links)}
      </div>
      <div>
        <h3 class="text-white font-semibold text-sm mb-4 tracking-wide">${U(i.title)}</h3>
        ${K(i.links)}
      </div>
    </div>
    <div class="border-t border-gray-700 pt-6 text-center">
      <p class="text-gray-500 text-xs">${U(j(A(`copyright`),{year:a.copyrightStartYear,company:a.name}))}</p>
    </div>
  </div>
</footer>
  `}function Ue(e,t,n={}){e.innerHTML=`\n    ${Ve(n.isHome??!1)}\n    ${t.join(`
    `)}\n    ${He()}\n  `;let r=[],i=()=>{for(let e of r.splice(0).reverse())try{e()}catch(e){console.error(`Page cleanup failed`,e)}};try{r.push((n.initializeScroll??Be)()),r.push(Ie());for(let e of n.initializeExtras??[])r.push(e())}catch(e){throw i(),e}return i}function q(e,t){return Ue(e,t)}var J=`py-16 md:py-24`;function Y(e,t){return U(e).split(`{future}`).join(`<span class="koki-keyword">`+U(t)+`</span>`)}function We(){let{hero:e,future:t}=N();return`<span>${Y(e.firstLine,t)}</span><span>${Y(e.secondLine,t)}</span>`}function Ge(){let e=k(),t=!H();return`
    <section id="${R(`hero`)}" class="hero-section koki-hero bg-white relative overflow-hidden">
      <div class="koki-mobile-gold-flow" aria-hidden="true">
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-a"></span>
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-b"></span>
        <span class="koki-mobile-gold-curve koki-mobile-gold-curve-c"></span>
      </div>
      <div class="koki-hero-grid">
        <div class="hero-copy koki-hero-copy fade-up opacity-0 translate-y-10 home-hero-copy-reveal">
          <div class="hero-copy-panel">
            <img src="${me.logo}" alt="${U(e.name)}" class="koki-hero-logo select-none home-hero-logo-img" draggable="false">
            <h1 class="hero-text koki-hero-title">
              ${We()}
            </h1>
            <div class="koki-accent-line"></div>
            <p class="koki-hero-slogan">${me.slogan.split(`
`).map(e=>`<span class=\"block\">${U(e)}</span>`).join(``)}</p>
          </div>
        </div>
        ${t?`
          <div class="koki-hero-media fade-up opacity-0 translate-y-10 home-hero-media-reveal">
            <img src="${me.image}" alt="${U(N().hero.imageAlt)}" class="hero-bg">
          </div>`:``}
      </div>
    </section>
  `}function Ke(){let e=!H();return`
    <section id="${R(`services`)}" class="koki-services ${J}">
      <div class="${W}">
        <div class="koki-section-intro fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${U(N().services.eyebrow)}</p>
          <h2>${U(N().services.heading)}</h2>
          <p>${U(N().services.introduction)}</p>
        </div>
        <div class="koki-service-grid home-works-list">
          ${ge().map(t=>`
            <article class="koki-service-card work-item opacity-0 translate-y-10" data-business="${t.key}">
                ${e?`
                  <div class="koki-service-image work-img">
                    <img src="${t.image}" alt="${U(t.imageAlt)}" class="work-media-image">
                  </div>`:``}
                <div class="koki-service-copy home-work-text-reveal">
                  <span>${U(t.englishTitle??t.title)}</span>
                  <h3>${U(t.title)}</h3>
                  ${t.lead?`<h4>${U(t.lead)}</h4>`:``}
                  <p>${U(t.description)}</p>
                  ${t.items?`<ul>${t.items.map(e=>`<li>${U(e)}</li>`).join(``)}</ul>`:``}
                </div>
            </article>
          `).join(``)}
        </div>
      </div>
    </section>
  `}function qe(){let e=!H();return`
    <section id="${R(`vision`)}" class="koki-vision ${J}">
      <div class="${W} koki-vision-grid">
        ${e?`
          <div class="koki-vision-image fade-up opacity-0 translate-y-10">
            <img src="${P.image}" alt="${U(N().vision.imageAlt)}">
          </div>`:``}
        <div class="koki-vision-copy fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${U(N().vision.eyebrow)}</p>
          <h2>${U(P.title)}</h2>
          <div class="koki-vision-keywords">
            ${P.keywords.map(e=>`<span>${U(e)}</span>`).join(`<i>×</i>`)}
          </div>
          <blockquote>${U(N().vision.quotation)}</blockquote>
          <div class="koki-body-copy">
            ${P.paragraphs.map(e=>`<p>${U(e)}</p>`).join(``)}
          </div>
        </div>
      </div>
    </section>
  `}function Je(){return`
    <section id="${R(`message`)}" data-eyebrow="${U(N().message.eyebrow)}" class="koki-message ${J}">
      <div class="${W} koki-message-inner">
        <div class="koki-message-heading fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${U(N().message.eyebrow)}</p>
          <p class="koki-section-jp">${U(N().message.heading)}</p>
          <h2><span>${Y(N().message.firstLine,N().future)}</span><span>${Y(N().message.secondLine,N().future)}</span></h2>
          <div class="koki-message-line" aria-hidden="true"></div>
        </div>
        <div data-company-name="${U(k().englishName)}" class="koki-message-copy koki-message-letter fade-up opacity-0 translate-y-10">
          ${he.paragraphs.map(e=>`<p>${U(e)}</p>`).join(``)}
          <p class="koki-message-signature">${U(he.signature)}</p>
        </div>
      </div>
    </section>`}function Ye(){let e=!H();return`
    <section id="${R(`recruit`)}" class="koki-recruit">
      <div class="koki-recruit-copy fade-up opacity-0 translate-y-10">
        <p class="koki-eyebrow">${U(A(`recruitEyebrow`))}</p>
        <h2><span>${Y(N().recruit.firstLine,N().future)}</span><span>${Y(N().recruit.secondLine,N().future)}</span></h2>
        <p>${U(N().recruit.description)}</p>
        <div class="koki-recruit-tags">${[N().recruit.tags[0],k().serviceNames.system,...N().recruit.tags.slice(1)].map(e=>`<span>${U(e)}</span>`).join(``)}</div>
        <a href="${z(`recruitment`)}" class="btn-primary">${U(N().recruit.link)}</a>
      </div>
      ${e?`<div class="koki-recruit-image"><img src="${r.recruit}" alt="${U(A(`recruitImageAlt`))}"></div>`:``}
    </section>
  `}function Xe(){let e=k(),{labels:t}=e;return`
    <section id="${R(`company`)}" class="koki-company ${J}">
      <div class="${W} koki-company-grid">
        <div class="fade-up opacity-0 translate-y-10">
          <p class="koki-eyebrow">${U(t.eyebrow)}</p>
          <h2 class="koki-company-name">${e.nameLines.map(e=>`<span>${U(e)}</span>`).join(``)}</h2>
          <p class="koki-company-en">${U(e.englishName)}</p>
        </div>
        <dl class="koki-company-list fade-up opacity-0 translate-y-10">
          <div><dt>${U(t.companyName)}</dt><dd>${U(e.name)}</dd></div>
          <div><dt>${U(t.location)}</dt><dd class="break-keep">${U(e.location)}</dd></div>
          <div><dt>${U(t.established)}</dt><dd>${U(e.established)}</dd></div>
          <div><dt>${U(t.representative)}</dt><dd>${U(e.ceo)}</dd></div>
          <div><dt>${U(t.capital)}</dt><dd>${U(e.capital)}</dd></div>
          <div><dt>${U(t.phone)}</dt><dd>${U(e.phone)}</dd></div>
          <div><dt>${U(t.email)}</dt><dd>${U(e.email)}</dd></div>
          <div><dt>${U(t.services)}</dt><dd class="break-keep text-balance">${e.services.map(U).join(`、<wbr>`)}</dd></div>
          <div>
            <dt>${U(t.partner)}</dt>
            <dd>${U(e.partnerCompany)}<br><a href="${U(e.partnerWebsite)}" target="_blank" rel="noopener noreferrer" class="underline">${U(e.partnerWebsite)}</a></dd>
          </div>
        </dl>
      </div>
    </section>
  `}function Ze(e){if(i(e))return n(e)}function Qe(e=null,t=fetch){let n=Ze(e);return{available:n!==void 0,async send(e,r){if(!n)return{kind:`unavailable`};let i;try{i=await t(n,{method:`POST`,headers:{Accept:`application/json`,"Content-Type":`application/json`},body:JSON.stringify(e),mode:`same-origin`,credentials:`same-origin`,redirect:`error`,cache:`no-store`,signal:r})}catch(e){if(r.aborted)throw e;return{kind:`networkError`}}if(i.status===400||i.status===413)return{kind:`invalidInput`};if(i.status===429)return{kind:`rateLimited`};if(!i.ok)return{kind:`failure`};try{let e=await i.json();if(typeof e==`object`&&e&&!Array.isArray(e)&&`success`in e&&e.success===!0)return{kind:`success`}}catch(e){if(r.aborted)throw e}return{kind:`failure`}}}}function $e(){return ce(`contact-config`)?O(`contact-config`).endpoint:null}var X={get available(){return Ze($e())!==void 0},send(e,t){return Qe($e()).send(e,t)}};function et(){let e=k();return!ce(`contact`)||!ce(`privacyPolicy`)?`
      <section id="${R(`contact`)}" class="${J} bg-gray-50">
        <div class="${W}">
          ${ze(A(`contact`))}
          <div class="mt-8 text-center space-y-4">
            <p role="status">${U(V.contactUnavailable)}</p>
            <p>${U(A(`telephoneLabel`))}：${U(e.phone)}</p>
            <p>${U(A(`email`))}：${U(e.email)}</p>
          </div>
        </div>
      </section>
    `:`
    <section id="${R(`contact`)}" class="${J} bg-gray-50">
      <div class="${W}">
        ${ze(pe.title,M(`subtitle`))}
        <div class="mt-8 flex flex-col gap-10 md:grid md:grid-cols-2 md:gap-8 w-full max-w-5xl mx-auto">
          <div class="fade-up opacity-0 translate-y-10 w-full order-1 md:order-none">
            <p class="text-gray-600 leading-relaxed mb-8">${U(pe.info)}</p>
            <div class="space-y-4 text-left mb-8">
              <div class="flex items-start gap-4">
                <span class="text-primary font-semibold w-20 text-sm flex-shrink-0">${U(A(`telephoneLabel`))}</span>
                <span class="text-gray-700">${U(e.phone)}</span>
              </div>
              <div class="flex items-start gap-4">
                <span class="text-primary font-semibold w-20 text-sm flex-shrink-0">${U(M(`addressLabel`))}</span>
                <span class="text-gray-700 whitespace-pre-line text-sm">${U(e.location)}</span>
              </div>
              <div class="flex items-start gap-4">
                <span class="text-primary font-semibold w-20 text-sm flex-shrink-0">${U(M(`hoursLabel`))}</span>
                <span class="text-gray-700 text-sm">${U(e.hours)}</span>
              </div>
            </div>
            <!-- 地图：使用公司资料中已经验证的 Google Maps 地址。 -->
            <div class="rounded-2xl overflow-hidden shadow-sm border border-gray-200 w-full h-80">
              <iframe 
                src="${U(e.mapEmbedUrl)}" 
                width="100%" 
                height="100%" 
                title="${U(M(`mapTitle`))}"
                class="home-map-iframe" 
                loading="lazy"
              ></iframe>
            </div>
          </div>
          <div class="fade-up opacity-0 translate-y-10 bg-white rounded-2xl p-8 sm:p-10 md:p-8 shadow-sm border border-gray-200 w-full order-2 md:order-none home-contact-form-reveal">            <h3 class="text-2xl sm:text-2xl md:text-lg font-bold text-gray-800 mb-6">
              ${U(M(`formTitle`))}
            </h3>
            <form id="${o.form}" method="post" class="space-y-6 md:space-y-4">

              <div>
                <label for="${s.company.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${U(M(`companyName`))} <span class="text-red-400">*</span>
                </label>
                <input type="text" name="${s.company.name}" id="${s.company.id}"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${U(M(`companyPlaceholder`))}" required>
              </div>
              <div>
                <label for="${s.name.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${U(M(`name`))} <span class="text-red-400">*</span>
                </label>
                <input type="text" name="${s.name.name}" id="${s.name.id}"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${U(M(`namePlaceholder`))}" required>
              </div>
              <div>
                <label for="${s.email.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${U(A(`email`))} <span class="text-red-400">*</span>
                </label>
                <input type="email" name="${s.email.name}" id="${s.email.id}"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${U(M(`emailPlaceholder`))}" required>
              </div>
              <div>
                <label for="${s.phone.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${U(A(`phone`))}
                </label>
                <input type="tel" name="${s.phone.name}" id="${s.phone.id}"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary"
                  placeholder="${U(M(`phonePlaceholder`))}">
              </div>
              <div>
                <label for="${s.message.id}" class="block text-base md:text-sm text-gray-600 mb-2 md:mb-1">
                  ${U(M(`message`))}
                </label>
                <textarea name="${s.message.name}" id="${s.message.id}" rows="5"
                  class="w-full border border-gray-300 rounded px-4 py-3.5 md:py-2 text-base md:text-sm focus:outline-none focus:border-primary resize-none"
                  placeholder="${U(M(`messagePlaceholder`))}"></textarea>
              </div>
              <div class="pt-2">
                <div class="inline-flex items-start gap-2 text-base md:text-sm text-gray-700">
                  <input
                    type="checkbox"
                    id="${s.privacyConsent.id}"
                    name="${s.privacyConsent.name}"
                    value="true"
                    aria-labelledby="contact-consent-text"
                    class="mt-1 h-5 w-5 md:h-4 md:w-4 rounded border-gray-300 text-primary"
                    required
                  >
                  <span id="contact-consent-text">
                    ${U(M(`consent`)).split(`{privacy}`).join(`<a href="${U(z(`privacyPolicy`))}" class="text-primary underline">${U(A(`privacy`))}</a>`)}
                  </span>
                </div>
              </div>
              <button type="submit" ${X.available?``:`disabled`}
                class="btn-primary w-full justify-center text-base md:text-sm py-3.5 md:py-2 disabled:opacity-50 disabled:cursor-not-allowed">
                ${U(M(`submit`))}
              </button>
            </form>
            <div id="${o.status}" role="status" aria-live="polite"
              class="mt-4 text-sm ${X.available?`hidden`:`text-gray-600`}">${X.available?``:U(M(`unavailable`))}</div>
          </div>
        </div>
      </div>
    </section>
  `}function tt(){let e=Array.from(document.querySelectorAll(`a[href]`)),n=[];return e.forEach(e=>{let r=Ce(e.href,window.location.href);if(!r)return;let i=document.getElementById(R(r));if(!i)return;let a=n=>{if(n.defaultPrevented||n.button!==0||n.ctrlKey||n.metaKey||n.shiftKey||n.altKey||e.target&&e.target!==`_self`||e.hasAttribute(`download`))return;n.preventDefault();let r=document.querySelector(`#header .header-inner`)?.getBoundingClientRect().height??0,a=i.getBoundingClientRect().top+window.scrollY,o=Ne(),s=new URL(z(`hero`),window.location.origin);s.search=window.location.search,window.location.href!==s.href&&(window.history.replaceState(window.history.state,``,s.pathname+s.search),Se(`hero`)),window.scrollTo({top:Math.max(0,a-r-t.homeAnchorGap),behavior:o?`auto`:`smooth`})};e.addEventListener(`click`,a),n.push({anchor:e,handler:a})}),()=>{n.forEach(({anchor:e,handler:t})=>{e.removeEventListener(`click`,t)})}}function nt(){let e=document.getElementById(`header`),n=document.querySelector(`.hero-bg`),r=document.querySelectorAll(`.work-img`),i=new Set(document.querySelectorAll(`.fade-up, .work-item`)),a=!1,o=document.querySelector(`.hero-text`),s=(e,n)=>{let r=[];i.forEach(i=>{(n||i.getBoundingClientRect().top<e*t.revealThreshold)&&(i.classList.remove(`opacity-0`,`translate-y-10`),i.classList.add(`opacity-100`,`translate-y-0`),r.push(i))}),r.forEach(e=>i.delete(e))};return Me(({scrollY:i,viewportHeight:c})=>{Pe(e,i);let l=Ne(),u=!l&&!H();u&&n&&(n.style.transform=`translateY(${i*t.heroParallaxFactor}px) scale(${t.heroParallaxScale})`),u?(r.forEach(e=>{let n=e.getBoundingClientRect().top+i;e.style.transform=`translateY(${(i-n)*t.workParallaxFactor}px)`}),a=!0):a&&=(n?.style.removeProperty(`transform`),r.forEach(e=>e.style.removeProperty(`transform`)),!1),s(c,l),o&&Fe([o],c)})}var rt={company:200,name:200,email:254,phone:50,message:5e3},it=/^(?:0\d{1,4}-\d{1,4}-\d{4}|0\d{9,10})$/,at=/^[A-Za-z0-9!#$%&'*+/=?^_\x60{|}~-]+$/,ot=/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;function st(e){if(e.length>254||!/^[\x21-\x7e]+$/.test(e))return!1;let t=e.split(`@`);if(t.length!==2)return!1;let[n,r]=t,i=r.split(`.`);return n.length<=64&&n.split(`.`).every(e=>at.test(e))&&i.length>=2&&i.every(e=>ot.test(e))&&/^[A-Za-z]/.test(i[i.length-1])}function ct(e){if(!e.company.trim()||!e.name.trim()||!e.email.trim())return`required`;for(let t of Object.keys(rt)){let n=e[t];if((t===`message`?/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/:/[\x00-\x1f\x7f]/).test(n))return`invalidCharacters`;if(Array.from(n.trim()).length>rt[t])return t===`email`?`invalidEmail`:`invalidLength`}if(!st(e.email.trim()))return`invalidEmail`;let t=e.phone.trim();if(t&&!it.test(t))return`invalidPhone`;if(!e.privacyConsent)return`consentRequired`;if(new TextEncoder().encode(JSON.stringify({...e,language:`ja`})).length>32768)return`invalidLength`}function lt(e){let t=t=>e.elements.namedItem(t)?.value??``,n=e.elements.namedItem(s.privacyConsent.name);return{company:t(s.company.name),name:t(s.name.name),email:t(s.email.name),phone:t(s.phone.name),message:t(s.message.name),privacyConsent:n?.checked??!1}}function ut(e,t){for(let n of[`company`,`name`,`email`,`phone`,`message`]){let r=e.elements.namedItem(s[n].name);r&&(r.value=t[n])}let n=e.elements.namedItem(s.privacyConsent.name);n&&(n.checked=t.privacyConsent)}var dt;function ft(e,t,n=X,r=M,i=a.requestTimeoutMs){let o=e.querySelector(`button[type="submit"]`),c=o?.textContent||r(`submit`),l=o?.disabled??!1,u=Object.values(s).flatMap(({name:t})=>{let n=e.elements.namedItem(t);return n?[{field:n,disabled:n.disabled}]:[]}),d=!1,f=!1,p,m,h,g;function _(){h!==void 0&&clearTimeout(h),h=void 0,g=void 0}function v(){m!==void 0&&clearTimeout(m),m=void 0}function y(e,n,r){v(),t&&!f&&(t.textContent=e,t.className=n===`error`?`mt-4 text-sm text-red-600`:n===`success`?`mt-4 text-sm text-green-600`:`mt-4 text-sm text-blue-600`,r!==void 0&&(m=setTimeout(()=>{m=void 0,f||t.classList.add(`hidden`)},r)))}function b(t){d=t,e.setAttribute(`aria-busy`,String(t));for(let{field:e,disabled:n}of u)e.disabled=t||n;o&&(o.disabled=t||l||!n.available,o.textContent=t?r(`sending`):c)}async function x(t){if(t.preventDefault(),f||d)return;if(!n.available){y(r(`unavailable`),`error`);return}let o=lt(e),s=ct(o);if(s){y(r(s),`error`,a.validationNoticeMs);return}let c=new AbortController;p=c,b(!0),y(r(`sending`),`sending`);try{let t=new Promise(e=>{g=()=>e({kind:`failure`}),h=setTimeout(()=>{e({kind:`timeout`}),c.abort()},i)}),s=await Promise.race([n.send({...o,language:`ja`},c.signal),t]);if(f||c.signal.aborted&&s.kind!==`timeout`)return;if(s.kind===`success`){y(r(`success`),`success`,a.resultNoticeMs);let t=lt(e);Object.keys(o).every(e=>o[e]===t[e])&&e.reset()}else y(r(s.kind),`error`,[`unavailable`,`timeout`,`failure`,`rateLimited`,`invalidInput`].includes(s.kind)?void 0:a.resultNoticeMs)}catch{!f&&!c.signal.aborted&&y(r(`networkError`),`error`,a.resultNoticeMs)}finally{p===c&&(_(),p=void 0),f||b(!1)}}!n.available&&o&&(o.disabled=!0);let S=e=>{x(e)},C=e.noValidate;return e.noValidate=!0,e.addEventListener(`submit`,S),()=>{f||(f=!0,e.removeEventListener(`submit`,S),e.noValidate=C,v(),g?.(),_(),p?.abort(),p=void 0,b(!1))}}function pt(){let e=document.getElementById(o.form);if(!e)return()=>{};let t=document.getElementById(o.status);dt&&=(ut(e,dt),void 0);let n=ft(e,t);return()=>{dt=lt(e),n()}}function mt(e){return Ue(e,[Ge(),Ke(),qe(),Je(),Xe(),Ye(),et()],{isHome:!0,initializeScroll:nt,initializeExtras:[tt,pt]})}function Z(e){let t=H()?``:`
        <div class="dx-hero-image fade-up opacity-0">
          <img src="${U(e.image)}" alt="${U(e.imageAlt)}">
        </div>`;return`
    <section id="${U(e.id)}" class="${Re} dx-hero unified-subpage-hero">
      <div class="${W} dx-hero-grid">
        <div class="dx-hero-copy fade-up opacity-0 translate-y-10">
          <p class="dx-eyebrow">${U(e.eyebrow)}</p>
          <h1 class="subpage-title${e.longTitle?` subpage-title-long`:``}">${U(e.title)}</h1>
          <p class="dx-hero-lead">${U(e.lead)}</p>
          <div class="dx-gold-line" aria-hidden="true"></div>
          <p class="dx-hero-introduction">${U(e.description)}</p>
        </div>
        ${t}
      </div>
    </section>
  `}function ht(e,t){return`
    <div class="dx-section-heading fade-up opacity-0 translate-y-10">
      <p>${U(e)}</p>
      <h2>${U(t)}</h2>
    </div>
  `}function gt(e){return e.map(e=>`<p>${U(e)}</p>`).join(``)}function _t(e){let t=e.paragraphs===void 0?`<p>${U(e.description)}</p>`:`<div class="unified-card-copy">${gt(e.paragraphs)}</div>`;return`
    <article class="dx-service-card fade-up opacity-0 translate-y-10">
      <h3>${U(e.title)}</h3>
      ${t}
    </article>`}function vt(e){return`
    <section class="${G} dx-services">
      <div class="${W} dx-content-shell">
        ${ht(e.eyebrow,e.title)}
        <div class="dx-service-grid${e.twoColumns?` unified-two-column-grid`:``}">
          ${e.cards.map(_t).join(``)}
        </div>
      </div>
    </section>
  `}function Q(e){let t=e.copy.paragraphs===void 0?`<p>${U(e.copy.description)}</p>`:`<div class="unified-closing-copy">${gt(e.copy.paragraphs)}</div>`,n=e.action?`<a href="${U(e.action.href)}" class="btn-primary">${U(e.action.label)}</a>`:``;return`
    <section class="${G} dx-closing${e.recruitmentStatus?` recruitment-status-section`:``}">
      <div class="${W} dx-content-shell">
        <div class="dx-closing-panel fade-up opacity-0 translate-y-10">
          <p class="dx-eyebrow">${U(e.eyebrow)}</p>
          <h2>${U(e.title)}</h2>
          ${t}
          ${n}
        </div>
      </div>
    </section>
  `}function yt(e){let t=O(`system`),n=t.presentation,i=k().serviceNames.system;return q(e,[Z({id:R(`systemDevelopment`),eyebrow:A(`systemEyebrow`),title:i,lead:n.heroLead,description:t.vision[0],image:r.system,imageAlt:A(`systemImageAlt`)}),vt({eyebrow:A(`ourService`),title:j(n.servicesHeading,{serviceName:i}),cards:t.services.map(e=>({title:e.title,paragraphs:e.content}))}),Q({eyebrow:n.strengthEyebrow,title:n.strengthHeading,copy:{paragraphs:t.vision.slice(1)}})])}function bt(e){let t=O(`itDxSupport`),n=t.presentation,i=k().serviceNames.dx;return q(e,[Z({id:R(`itDxSupport`),eyebrow:A(`dxEyebrow`),title:i,lead:t.lead,description:t.introduction,image:r.dx,imageAlt:A(`dxImageAlt`)}),vt({eyebrow:n.supportEyebrow,title:j(n.servicesHeading,{serviceName:i}),cards:t.services}),Q({eyebrow:A(`consultation`),title:n.closingHeading,copy:{description:t.closing},action:{href:z(`contact`),label:A(`contact`)}})])}function xt(e){let t=O(`internationalTrade`),n=t.presentation,i=k().serviceNames.international;return q(e,[Z({id:R(`internationalTrade`),eyebrow:A(`globalEyebrow`),title:i,lead:t.lead,description:t.introduction,image:r.international,imageAlt:j(n.imageAlt,{serviceName:i})}),vt({eyebrow:A(`ourService`),title:n.servicesHeading,cards:[{title:n.wholesaleTitle,paragraphs:[t.sourcingDescription]},{title:n.consultingTitle,paragraphs:t.consultingParagraphs}],twoColumns:!0}),Q({eyebrow:n.approachEyebrow,title:t.closingTitle,copy:{paragraphs:t.closingParagraphs}})])}function St(e){let t=O(`recyclingBusiness`),n=t.presentation,i=k().serviceNames.recycling;return q(e,[Z({id:R(`recyclingBusiness`),eyebrow:A(`recyclingEyebrow`),title:i,lead:t.leadLines[0],description:t.leadLines.slice(1).join(` `),image:r.recycling,imageAlt:j(n.imageAlt,{serviceName:i})}),vt({eyebrow:A(`ourService`),title:t.mainTitle,cards:t.sections}),Q({eyebrow:A(`consultation`),title:t.closingTitle,copy:{paragraphs:t.closingParagraphs}})])}function Ct(e){return Z({id:R(`recruitment`),eyebrow:A(`recruitEyebrow`),title:e.title,lead:e.noticeTitle,description:e.noticeLines[0],image:r.recruit,imageAlt:A(`recruitImageAlt`)})}function wt(e){let t=F();return Q({eyebrow:t.statusEyebrow,title:t.statusTitle,copy:{paragraphs:e.noticeLines.slice(1)},recruitmentStatus:!0})}function Tt(e){return`
    <section class="${G} dx-services unified-recruitment-section">
      <div class="${W} dx-content-shell">
        ${ht(F().requirementsEyebrow,F().requirementsTitle)}
        <div class="unified-recruitment-table fade-up opacity-0 translate-y-10">
          ${e.rows.map(e=>`
                <div class="unified-recruitment-row">
                  <div class="unified-recruitment-label">${U(e.label)}</div>
                  <div class="unified-recruitment-value">
                    ${gt(e.values)}
                  </div>
                </div>
              `).join(``)}
        </div>
        <div class="unified-page-cta fade-up opacity-0 translate-y-10">
          <a href="${z(`contact`)}" class="btn-primary">${U(e.inquiryLabel)}</a>
        </div>
      </div>
    </section>
  `}function Et(e){let t=_e();return q(e,[Ct(t),wt(t),Tt(t)])}function $(){return O(`privacyPolicy`)}function Dt(){let e=k();return $().sections.map(t=>{let n=U(t.body);if(t.items&&(n=`<p>${n}</p><ul>${t.items.map(e=>`<li>${U(e)}</li>`).join(``)}</ul>`),t.showContact){let t=[[A(`address`),e.location.replace(/\n/g,` `)],[e.labels.companyName,e.name],[e.labels.representative,e.ceo],[A(`phone`),e.phone]];n=`<p>${n}</p>${t.map(([e,t])=>`<p>${U(e)}：${U(t)}</p>`).join(``)}`}return{title:t.title,content:n}})}function Ot(){return Z({id:R(`privacyPolicy`),eyebrow:$().eyebrow,title:A(`privacy`),lead:$().lead,description:j($().description,{company:k().name}),image:r.vision,imageAlt:$().imageAlt,longTitle:!0})}function kt(){return`
    <section class="${G} dx-services unified-policy-section">
      <div class="${W} dx-content-shell">
        ${ht($().policyEyebrow,$().policyHeading)}
        <div class="unified-policy-grid">
          ${Dt().map(e=>`
                <article class="unified-policy-card fade-up opacity-0 translate-y-10">
                  <h2>${U(e.title)}</h2>
                  <div class="unified-policy-copy">${e.content}</div>
                </article>
              `).join(``)}
        </div>
      </div>
    </section>
  `}function At(e){return q(e,[Ot(),kt()])}var jt={home:mt,systemDevelopment:yt,itDxSupport:bt,internationalTrade:xt,recyclingBusiness:St,recruitment:Et,privacyPolicy:At},Mt={home:`home`,systemDevelopment:`system`,itDxSupport:`itDxSupport`,internationalTrade:`internationalTrade`,recyclingBusiness:`recyclingBusiness`,recruitment:`recruitment`,privacyPolicy:`privacyPolicy`},Nt=[`itDxSupport`,`contact`,`privacyPolicy`,`contact-config`];function Pt(e){let n,r,i=0,a=async a=>{let s=++i;r!==void 0&&window.cancelAnimationFrame(r),r=void 0,n?.(),n=void 0;let c=new URL(window.location.href),l=a??be(c);if(!l){e.replaceChildren(),ke(e,`pageFailure`);return}let u=L[l].page,d=new URL(z(u===`home`?`hero`:l),c.origin);d.search=c.search,(c.pathname!==d.pathname||c.hash!==d.hash)&&window.history.replaceState(window.history.state,``,d.pathname+d.search+d.hash);let f=window.location.href;e.replaceChildren();try{if(await Promise.all([D(t.baseUrl,Mt[u]),...u===`home`?Nt.map(e=>D(t.baseUrl,e).catch(t=>{console.error(`Optional content unavailable: `+e,t)})):[]]),s!==i||f!==window.location.href)return;Se(l),n=jt[u](e)}catch(e){s===i&&f===window.location.href&&o(e);return}r=window.requestAnimationFrame(()=>{if(r=void 0,s!==i||f!==window.location.href)return;let e=window.history.state?.siteScroll,t=u===`home`&&l!==`hero`?document.getElementById(R(l)):null;t?t.scrollIntoView({block:`start`,behavior:`instant`}):typeof e==`number`&&Number.isFinite(e)?window.scrollTo({top:e,left:0,behavior:`instant`}):window.scrollTo({top:0,left:0,behavior:`instant`})})};function o(t){console.error(`Page rendering failed`,t),r!==void 0&&window.cancelAnimationFrame(r),r=void 0,n?.(),n=void 0,ke(e,`pageFailure`)}let s=e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;let t=e.target instanceof Element?e.target.closest(`a[href]`):null;if(!t||t.target&&t.target!==`_self`||t.hasAttribute(`download`))return;let n=new URL(t.href,window.location.href);if(n.origin!==window.location.origin)return;let r=be(n);if(!r||(e.preventDefault(),n.href===window.location.href))return;window.history.replaceState({...window.history.state,siteScroll:window.scrollY},``,window.location.href);let i=new URL(z(L[r].page===`home`?`hero`:r),n.origin);i.search=n.search,window.history.pushState(null,``,i.pathname+i.search),a(r)},c=window.history.scrollRestoration;window.history.scrollRestoration=`manual`;let l=()=>{a()};return document.addEventListener(`click`,s),window.addEventListener(`popstate`,l),window.addEventListener(`hashchange`,l),a(),()=>{++i,document.removeEventListener(`click`,s),window.removeEventListener(`popstate`,l),window.removeEventListener(`hashchange`,l),window.history.scrollRestoration=c,r!==void 0&&window.cancelAnimationFrame(r),n?.(),n=void 0}}var Ft=document.querySelector(`#app`);async function It(){document.documentElement.lang=`ja`;try{await Promise.all([D(t.baseUrl,`company`),D(t.baseUrl,`common`)]),Pt(Ft)}catch(e){console.error(`Website initialization failed`,e),ke(Ft,`failure`)}}It();