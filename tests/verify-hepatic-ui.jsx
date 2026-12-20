import assert from 'node:assert/strict';
import {renderToStaticMarkup as render} from 'react-dom/server';
import {parseDocument} from 'htmlparser2';
import {findAll, getElementsByTagName, textContent} from 'domutils';
import {selectLanguage} from '../src/i18n/locale.js';
import {Hepatic} from '../src/hepatic/Hepatic.jsx';
import {Answer} from '../src/hepatic/v9/Answer.jsx';
import {DrugRows, Reference} from '../src/hepatic/v9/Reference.jsx';
import {drugs, resolveDrug} from '../src/hepatic/v9/drugs.js';
import book from '../src/hepatic/v9/book.json' with {type:'json'};

function screen(element, context) {
  const dom = parseDocument(render(element));
  const text = textContent(dom);
  assert.doesNotMatch(text, /NaN|undefined|Infinity/, context);
  const includes = value => assert.ok(value && text.includes(value), context+' missing '+value);
  const summaries = getElementsByTagName('summary', dom).map(textContent);
  return {dom, text, includes, summaries};
}

function verifyHome(lang) {
  const {dom, includes} = screen(<Hepatic/>, lang+' home');
  for (const title of ['Chỉnh liều khi suy gan', 'Tính liều', 'Tính thêm', 'Ca mẫu', 'Tra cứu']) includes(title);
  // A clinical situation must be chosen before any dose inputs appear.
  const fields = findAll(node => ['input','select','textarea'].includes(node.name), dom.children);
  assert.deepEqual(fields.map(node => [node.name, node.attribs.name]), [['select','scope']]);
  const options = getElementsByTagName('option', fields[0]);
  assert.ok(options.filter(node => node.attribs.value).length >= 2);
  assert.equal((options.find(node => 'selected' in node.attribs) || options[0]).attribs.value, '');
}

function verifyReference(lang) {
  for (const section of book.sections) {
    const context = lang+' section '+section.key;
    const {dom, includes, summaries} = screen(<Reference initial={section.key}/>, context);
    includes(book.file);
    const selected = getElementsByTagName('option', dom).find(node => 'selected' in node.attribs);
    assert.equal(selected?.attribs.value, section.key, context);
    const labels = [];
    for (const block of section.blocks) {
      if (block.table != null) labels.push(...book.tables[block.table].slice(1).map(row => row[0]));
      else if (!['code','flow'].includes(block.kind)) includes(block.text);
    }
    assert.equal(summaries.length, labels.length, context);
    labels.forEach((label, i) => assert.ok(summaries[i].startsWith(label), context+' '+label));
  }
  const hits = screen(<Reference query="he so chiet xuat"/>, lang+' search').summaries;
  assert.ok(hits.some(text => text.includes('Bảng hệ số chiết xuất ở gan (E)')));
  assert.equal(screen(<Reference query="abcxyz999999"/>, lang+' no match').summaries.length, 0);
}

let results = 0;
for (const lang of ['vi','en']) {
  selectLanguage(lang);
  verifyHome(lang);
  verifyReference(lang);
  for (const {id, name, refs} of drugs) {
    const context = lang+' '+id;
    const cited = screen(<DrugRows refs={refs}/>, context);
    assert.equal(cited.summaries.length, refs.length, context);
    for (const {table, row} of refs) cited.includes(book.tables[table][row][0]);
    for (const cp of 'ABC') for (const route of ['iv','po']) {
      const result = {...resolveDrug(id, cp, route), label:name, steps:[]};
      const answer = screen(<Answer result={result} edit={()=>{}} read={()=>{}}/>, context+' '+cp+' '+route);
      answer.includes(name);
      answer.includes(result.text);
      for (const warning of result.warnings) answer.includes(warning);
      results++;
    }
  }
}
console.log(book.sections.length, 'sections,', drugs.length, 'drug entries and', results,
  'rendered results across Vietnamese and English UI settings.');
