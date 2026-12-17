import assert from 'node:assert/strict';
import test from 'node:test';
import {clinicalTerm} from '../src/drugs/ocr-terms.js';
import {heading} from '../src/drugs/titles.js';

test('OCR · dịch nguyên nhãn và ô bảng, giữ dấu câu và dùng chung tên mục',()=>{
  for(const [source,vi] of [
    ['Intravenous infusion:','Truyền tĩnh mạch:'],['Once weekly','Một lần mỗi tuần'],
    ['EVERY OTHER DAY.','Cách ngày.'],['Loading dose','Liều nạp'],
    ['Maximum daily dose','Liều tối đa trong ngày'],['Older adults','Người cao tuổi'],
    ['Severe renal impairment','Suy thận nặng'],['Moderate hepatic impairment','Suy gan vừa'],
    ['Creatinine clearance','Độ thanh thải creatinin'],['Table of Contents','Mục lục'],
    ['References',heading('References')],['Brand Names (U.S.)',heading('Brand Names (U.S.)')],
    ['Dosing: Renal Impairment: Adult:',heading('Dosing: Renal Impairment: Adult')+':']
  ])assert.equal(clinicalTerm(source),vi,source);
});

test('OCR · phân biệt câu khẳng định, phủ định và thông tin chưa ghi nhận',()=>{
  assert.equal(clinicalTerm('Dose adjustment is required.'),'Cần điều chỉnh liều.');
  assert.equal(clinicalTerm('No dose adjustment is required.'),'Không cần điều chỉnh liều.');
  assert.equal(clinicalTerm('No dosage adjustment necessary'),'Không cần điều chỉnh liều');
  assert.equal(clinicalTerm('Do not crush or chew.'),'Không nghiền hoặc nhai.');
  assert.equal(clinicalTerm('No known contraindications.'),'Chưa ghi nhận chống chỉ định nào.');
});

test('OCR · không thay cụm nằm trong câu dài, liều, viết tắt hoặc nhiều ô',()=>{
  for(const text of ['', 'IV','NO','PO','q.d.','mg','Vancomycin','constructor','Liều dùng',
    'Dose: 1.25 mg/kg','Adults\tOral','Drug\nInteractions','Dose...','-Dose','Dose/',
    'No dose adjustment is required unless clearance falls below 30 mL/min.',
    'Do not use with caution.','Use with caution in adults.','Oral (systemic)']){
    assert.equal(clinicalTerm(text),undefined,text);
  }
});
