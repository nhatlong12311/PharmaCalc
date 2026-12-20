import {addScore,points} from './fields.js';

// ICU handbook §6.3. Shared by the standalone score and liver dosing.
export function childPughGroup(sum){
  if(!Number.isInteger(sum)||sum<5||sum>15)throw Error('Tổng điểm Child-Pugh phải từ 5 đến 15.');
  return sum<=6?'A':sum<=9?'B':'C';
}

export const childPugh=addScore({
  id:'child-pugh',title:'Child-Pugh',section:'6.3',keywords:'child pugh xơ gan suy gan cổ trướng INR albumin',
  lead:'Chọn điểm từng mục từ phiếu Child-Pugh. Không nhập trực tiếp giá trị xét nghiệm.',
  fields:[
    points('bilirubin','Điểm bilirubin',1,3),
    points('albumin','Điểm albumin',1,3),
    points('inr','Điểm INR',1,3),
    points('ascites','Điểm cổ trướng',1,3),
    points('encephalopathy','Điểm bệnh não gan',1,3)
  ],
  example:{bilirubin:2,albumin:2,inr:1,ascites:2,encephalopathy:1},
  formulas:['Mỗi mục từ 1 đến 3 điểm. Nhóm A từ 5 đến 6, nhóm B từ 7 đến 9 và nhóm C từ 10 đến 15.'],
  notes:['Sổ tay không cung cấp ngưỡng chấm từng mục. Đối chiếu hướng dẫn của từng thuốc khi xem xét chỉnh liều.'],
  interpret:sum=>'Child-Pugh '+childPughGroup(sum)
});
