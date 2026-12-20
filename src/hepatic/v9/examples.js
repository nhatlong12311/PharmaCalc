import {n} from '../../icu7/shared.js';
import {computeEstimate, pctDose} from './math.js';

// Mục 10. Phép tính dùng độ chính xác của mục 11. Các mức trong bảng
// và liều nhãn được trình bày riêng, không suy ra từ quy tắc làm tròn.
export const cases = [
  {
    name:'Omeprazol',
    inputs:'Child-Pugh B · AUC ×6,47 · 40 mg/ngày',
    result() {
      const {percent,amount} = computeEstimate({tier:1,cp:'B',aucRatio:6.47,dose:40});
      return {
        headline:n(percent)+'% theo AUC · '+n(amount)+' mg/ngày',
        detail:'Ca 1 ghi xấp xỉ 15% liều, tương ứng khoảng 6 mg/ngày.',
        steps:[
          '100 / 6,47 ≈ '+n(percent)+'% liều duy trì.',
          '40 × '+n(percent)+' / 100 = '+n(amount)+' mg/ngày.',
        ],
        warnings:['Để điều trị duy trì sau khi viêm thực quản trợt đã lành, nhãn ghi 10 mg mỗi ngày một lần (mục 4.4). Ca mẫu ưu tiên thuốc khác nếu có thể.'],
      };
    },
  },
  {
    name:'Theophylin',
    inputs:'Child-Pugh C · Thanh thải ×0,44',
    result() {
      const {percent,reduction,steps} = computeEstimate({tier:1,cp:'C',clRatio:0.44});
      return {
        headline:n(percent)+'% liều duy trì',
        detail:'Giảm '+n(reduction)+'% so với liều thường dùng theo tỷ số thanh thải.',
        steps:[...steps,'100% − '+n(percent)+'% = '+n(reduction)+'%.'],
        warnings:['Theo dõi nồng độ thuốc nếu có thể (mục 4.2).'],
      };
    },
  },
  {
    name:'Sirolimus',
    inputs:'Child-Pugh B · AUC ×1,94 · Nhãn giảm 1/3 liều duy trì',
    result() {
      const percent = pctDose({cp:'B',aucRatio:1.94});
      return {
        headline:'Theo nhãn · 67% liều duy trì',
        detail:'Giữ nguyên liều nạp. Ưu tiên mức ghi trên nhãn ở mục 4.4.',
        steps:[
          'Giảm 1/3 theo nhãn còn (1 − 1/3) × 100 ≈ 67%.',
          'Đối chiếu AUC, 100 / 1,94 ≈ '+n(percent)+'% (khoảng 52% trong ca 3).',
        ],
        warnings:['Không dùng tỷ lệ tính từ AUC để thay thế liều nhãn.'],
      };
    },
  },
  {
    name:'Thuốc qua CYP3A4',
    inputs:'Child-Pugh B · Chiết xuất thấp · CYP3A4 100% · fe 0,30 · CrCl 50 mL/phút',
    result() {
      const {percent,steps,warnings} = computeEstimate({
        tier:2,cp:'B',extraction:'low',fe:0.30,crcl:50,pathways:{CYP3A4:1},
      });
      return {
        headline:n(percent)+'% liều duy trì',
        detail:'Ca 4 làm tròn thành 33%, xấp xỉ một phần ba liều thường dùng.',
        steps,warnings,
      };
    },
  },
  {
    name:'Verapamil',
    inputs:'Xơ gan · Thanh thải tĩnh mạch ×0,49 · Thanh thải biểu kiến đường uống ×0,20',
    result() {
      // Mục 5 báo cáo gộp ở xơ gan, không có phân nhóm để nhập Child-Pugh.
      const iv = 100 * 0.49, oral = 100 * 0.20;
      return {
        headline:'Uống khi suy gan nặng · ≈ 30% theo nhãn',
        detail:'Tĩnh mạch khoảng 50% cho liều lặp lại. Dữ liệu xơ gan không phân nhóm Child-Pugh.',
        steps:[
          'Tĩnh mạch, 100 × 0,49 = '+n(iv)+'% cho liều lặp lại.',
          'Đường uống, 100 × 0,20 = '+n(oral)+'% theo thanh thải biểu kiến.',
        ],
        warnings:['Ưu tiên liều nhãn đường uống khi suy gan nặng và theo dõi khoảng PR (mục 5 và 6).'],
      };
    },
  },
  {
    name:'Propranolol',
    inputs:'Chiết xuất cao · AUC tĩnh mạch ×1,8 · F0 0,27 · AUC uống ×6',
    result() {
      // Mục 4.3 đặt cả hai số đo ở cột B.
      const {percent} = computeEstimate({
        tier:1,cp:'B',route:'po',extraction:'high',ivReference:true,aucRatio:1.8,f0:0.27,
      });
      const oral = pctDose({cp:'B',aucRatio:6});
      return {
        headline:n(percent)+'% liều uống ước tính',
        detail:'Đối chiếu mức quan sát 17% liều uống ở Child-Pugh B (mục 4.3).',
        steps:[
          'Từ AUC tĩnh mạch, 0,27 × (1 / 1,8) × 100 = '+n(percent)+'%.',
          'Từ AUC đường uống, 100 / 6 ≈ '+n(oral)+'% (khoảng 17%).',
        ],
        warnings:['Chỉ nhân F0 khi quy đổi từ số đo tĩnh mạch. Không nhân thêm F0 khi đã có AUC đường uống.'],
      };
    },
  },
];
