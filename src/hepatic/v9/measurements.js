import {resolveDrug} from './drugs.js';

const sections = {2:'4.1',3:'4.2',4:'4.3',5:'4.4',6:'5',7:'6'};
const triple = /^(?:AUC|Thanh thải) ×([\d,]+) \/ ([\d,]+) \/ ([\d,]+)$/;

// Đọc cột số đo (evidence) của chính hàng được chọn. Không suy ngược từ
// % liều, mức thay đổi có dấu, khoảng số liệu, mô hình hay giá trị gần đúng.
// Các tỷ số này chỉ để đối chiếu phép tính. Liều nhãn vẫn do resolveDrug tra.
export function measurement(id, cp, route) {
  const {activeRef, blocked, evidence} = resolveDrug(id,cp,route);
  const table = activeRef?.table;
  const source = sections[table];
  if (!source || !evidence) return null;
  // Ca 5 mục 10 cho phép đối chiếu hai số đo gộp của verapamil.
  if (blocked && !(id === 'verapamil' && (table === 6 || table === 7))) return null;

  const column = 'ABC'.indexOf(cp) + 1;
  function read(kind, pattern, group=1, label=kind==='auc'?'AUC':'Thanh thải', pooled=table>=6) {
    const value = evidence.match(pattern)?.[group];
    if (!value) return null;
    // Thanh thải tự do của dexmedetomidin được ghi trực tiếp dưới dạng
    // phần trăm còn lại so với người khỏe, khác với các cột % liều.
    const ratio = Number(value.replace(',','.')) / (id==='dexmedetomidin' ? 100 : 1);
    return Number.isFinite(ratio) && ratio>0 ? {kind,ratio,source,pooled,label} : null;
  }

  switch (id) {
    // Mục 4.1
    case 'voriconazol':
      return cp==='C' ? null : read('cl',/\(A\/B\) và [\d,]+ \(C\) so với [\d,]+ L\/giờ \(×([\d,]+); ×[\d,]+\)/,
        1,'Thanh thải gộp A/B',true);
    case 'caspofungin':
      return cp==='A' ? read('auc',/^Xơ gan ổn định, liều đơn 70 mg: AUC ×([\d,]+) \(A\)/,
        1,'AUC liều đơn 70 mg ở xơ gan ổn định') : null;
    case 'anidulafungin':
      return read('auc',/^AUC ×([\d,]+) \(nhẹ\), ×([\d,]+) \(vừa\), ×([\d,]+) \(nặng\)$/,column);
    case 'moxifloxacin':
      return read('auc',/^AUC ×([\d,]+) \/ ([\d,]+); C gần người khỏe$/,column);
    case 'remdesivir':
      return cp==='A' ? null : read('auc',/^AUC tự do ×([\d,]+) \(B\), ×([\d,]+) \(C\)$/,column-1,'AUC tự do');
    case 'posaconazol':
    case 'rifaximin':
    case 'lamotrigin':
    case 'metoprolol':
    case 'omeprazol':
    case 'empagliflozin':
    case 'linagliptin':
    case 'sirolimus':
      return read('auc',triple,column);

    // Mục 4.2
    case 'dexmedetomidin':
      return read('cl',/; thanh thải tự do (\d+)% \/ (\d+)% \/ (\d+)%;/,column,'Thanh thải tự do');
    case 'lidocain':
      return cp==='B' ? null : read('cl',/^Thanh thải ×([\d,]+) \(A\), ×([\d,]+) \(C\)$/,cp==='A'?1:2);
    case 'theophylin':
      return read('cl',triple,column);

    // Mục 4.3 và 4.4
    case 'propranolol':
      if (cp!=='B') return null;
      return read('auc',/^AUC uống ×([\d,]+); tĩnh mạch ×([\d,]+)$/,route==='po'?1:2,
        route==='po'?'AUC đường uống':'AUC tĩnh mạch');
    case 'apixaban':
      return read('auc',/^AUC ×([\d,]+) \(A\), ×([\d,]+) \(B\)$/,column);
    case 'ticagrelor':
      return cp==='A' ? read('auc',/^A: AUC ×([\d,]+)$/) : null;
    case 'argatroban':
      return cp==='B' ? read('cl',/^Điểm Child-Pugh trên 6: thanh thải [^(]+\(×([\d,]+);/,
        1,'Thanh thải khi điểm Child-Pugh trên 6',true) : null;
    case 'dapagliflozin':
      return cp==='C' ? read('auc',/; ×([\d,]+) \(C\)$/) : null;
    case 'sitagliptin':
      return cp==='B' ? read('auc',/^B: AUC ×([\d,]+)$/) : null;

    // Mục 5 và 6. Không gán số đo uống cho nhóm tĩnh mạch.
    case 'nicardipin':
      return route==='po' && cp==='C' ? read('auc',/^Bệnh gan nặng: AUC ×([\d,]+)$/,1,'AUC uống ở bệnh gan nặng') : null;
    case 'verapamil':
      if (route==='iv' && table===7) return read('cl',/thanh thải [^(]+\(×([\d,]+)\); bán thải/,
        1,'Thanh thải tĩnh mạch · liều lặp lại');
      return route==='po' && table===6 ? read('cl',/Uống: thanh thải biểu kiến ×([\d,]+)$/,
        1,'Thanh thải biểu kiến đường uống') : null;
    case 'bisoprolol':
    case 'furosemid':
      return read('cl',/^Thanh thải ×([\d,]+)$/);
    case 'fluconazol':
      return cp==='C' ? null : read('auc',/; A–B: ×([\d,]+)$/,1,'AUC gộp A/B');
    case 'sildenafil':
      return cp==='C' ? null : read('auc',/^A\+B: AUC ×([\d,]+)$/,1,'AUC gộp A/B');
    case 'cetirizin':
      return route==='po' ? read('cl',/^Thanh thải ×([\d,]+) \(bệnh gan mạn\)$/,1,'Thanh thải ở bệnh gan mạn') : null;
    default:
      return null;
  }
}
