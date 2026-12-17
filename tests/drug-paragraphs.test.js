import test from 'node:test';
import assert from 'node:assert/strict';
import {paragraphs} from '../src/drugs/paragraphs.js';

function split(text){
  const parts=paragraphs(text);
  assert.equal(parts.map(p=>p.text).join(''),text);
  for(const part of parts){
    assert.ok(part.text.length);
    assert.equal(part.table,part.text.includes('\t'));
    if(part.label){
      assert.ok(part.text.startsWith(part.label));
      assert.ok(part.label.endsWith(':'));
      assert.ok(!part.table);
    }
  }
  return parts;
}

test('Giữ nguyên khoảng trắng, dòng trống và nhãn có sẵn trong cả hai ngôn ngữ',()=>{
  assert.deepEqual(split(''),[]);
  split('  \r\n\n ');
  const rows=split('Lưu ý: Nội dung ví dụ.\r\n\r\nMonitoring: Check the example.\n');
  assert.deepEqual(rows.map(r=>r.label),['Lưu ý:','Monitoring:']);
  assert.equal(rows[0].text,'Lưu ý: Nội dung ví dụ.\r\n\r\n');
  assert.equal(split('Liều nạp:\nDùng theo hướng dẫn.').length,1);
  assert.equal(split('CrCl <40 mL/phút: ví dụ.')[0].label,undefined);
  assert.equal(split('Không có nhãn.')[0].label,undefined);
});

test('Một bảng TSV vẫn liền mạch khi số ô khác nhau hoặc có ô trống',()=>{
  const tab='A\tB\r\n\tC\t\r\n10.5\t12\t13\r\n';
  const rows=split('Ví dụ\r\n'+tab+'Ghi chú: Kết thúc.');
  assert.deepEqual(rows.map(row=>row.table),[false,true,false]);
  assert.deepEqual(rows[1],{text:tab,table:true});
  assert.deepEqual(split('A\tB\rC\tD'),[{text:'A\tB\rC\tD',table:true}]);
});

test('Không cắt câu tại số thập phân, liều, dòng gãy, trích dẫn và dạng viết tắt',()=>{
  const intro='Nội dung ví dụ trên một dòng dài '.repeat(8);
  const tail=' Tiếp tục cùng phần ví dụ cho đến khi kết thúc câu.';
  for(const chunk of ['1.5\nmg/kg','0.\n5 mg','12\nIU','Dr. Nguyen','S. Aureus','e.g. Example',
    'U.S. National','et al. More','(one. Two)','[Ref. More]','30 mg\nDay: Next','12.\nMG']){
    assert.equal(split(intro+chunk+tail).length,1,chunk);
  }
});

test('Tách đoạn dài tại cuối câu kể cả khi không có tiêu đề',()=>{
  const first='A long sample '.repeat(20)+'ends here. ';
  const second='Một đoạn văn bản khác đủ dài để đọc ở màn hình điện thoại.';
  assert.deepEqual(split(first+second).map(r=>r.text),[first,second]);
  assert.equal(split('A'.repeat(5000)).length,1);
});
