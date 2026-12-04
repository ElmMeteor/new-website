import test from "node:test";
import assert from "node:assert/strict";
import { renderServiceSection, renderClosingSection, renderServiceCard, renderParagraphs } from "../src/components/businessSections.ts";

// 公共卡片应兼容单段与多段正文，保留已有 CSS 所需的 DOM 结构。
test("service cards preserve both text layouts and escape content", () => {
  const single = renderServiceCard({title:"<Title>", description:"A & B"});
  assert.match(single, /<h3>&lt;Title&gt;<\/h3>/);
  assert.match(single, /<p>A &amp; B<\/p>/);
  assert.doesNotMatch(single, /unified-card-copy/);
  const multiple = renderServiceCard({title:"Title", paragraphs:["A", "B"]});
  assert.match(multiple, /class="unified-card-copy"><p>A<\/p><p>B<\/p>/);
  assert.equal(renderParagraphs(["<img>", "B"]), "<p>&lt;img&gt;</p><p>B</p>");
});

test("service grid retains optional two-column configuration", () => {
  const input = {eyebrow:"OUR SERVICE", title:"Services", cards:[{title:"One", description:"Copy"}]};
  assert.match(renderServiceSection(input), /class="dx-service-grid"/);
  assert.match(renderServiceSection({...input, twoColumns:true}), /class="dx-service-grid unified-two-column-grid"/);
});

test("closing panel preserves recruitment style and optional contact action", () => {
  const input = {eyebrow:"NOW HIRING", title:"Jobs", copy:{paragraphs:["A","B"]}};
  const panel = renderClosingSection({...input,recruitmentStatus:true});
  assert.match(panel, /dx-closing recruitment-status-section/);
  assert.match(panel, /class="unified-closing-copy"><p>A<\/p><p>B<\/p>/);
  assert.doesNotMatch(panel, /btn-primary/);
  const consultation = renderClosingSection({...input, copy:{description:"C"},action:{href:"/new-website/#contact",label:"Contact"}});
  assert.match(consultation, /<p>C<\/p>/);
  assert.match(consultation, /href="\/new-website\/#contact" class="btn-primary">Contact/);
});
