<a name="dau-chuong"></a>

[Mục lục IBCC](README.md) · [Thận, điện giải và toan kiềm](README.md#nhom-7) · [Dược lý](README.md#nhom-10)

# Ước tính mức lọc cầu thận (GFR)

[GFR estimation for medication dosing](https://emcrit.org/ibcc/gfr/) · Ngày trên bài gốc 2025-04-25

Bản gốc [Internet Book of Critical Care](https://emcrit.org/ibcc/toc/) của Josh Farkas trên EMCrit. © Farkas Medical LLC.

> **Chỉ dùng để học.** Bản dịch máy tiếng Việt có biên tập, chưa được thẩm định lâm sàng. Có thể có sai sót về liều, đơn vị, dấu so sánh hoặc chống chỉ định. Không dùng bản dịch này để quyết định điều trị.

## Trong chương này

- [So sánh GFR chuẩn hóa theo diện tích bề mặt cơ thể và GFR tuyệt đối](#phan-1)
- [Hạn chế khi ước tính GFR dựa trên creatinin](#phan-2)
- [Công thức Cockcroft-Gault](#phan-3)
- [Công thức CKD-EPI 2021 dựa trên creatinin](#phan-4)
- [Ước tính GFR ở người béo phì](#phan-5)
- [Tăng thanh thải qua thận](#phan-6)
- [Ước tính GFR dựa trên độ thanh thải vancomycin](#phan-7)
- [Đo GFR bằng cách thu thập nước tiểu trong khoảng thời gian xác định](#phan-8)
- [Tài liệu tham khảo](#tai-lieu)

<a name="phan-1"></a>

## So sánh GFR chuẩn hóa theo diện tích bề mặt cơ thể và GFR tuyệt đối

[indexed versus nonindexed GFR](https://emcrit.org/ibcc/gfr/#indexed_versus_nonindexed_GFR) · [↑ Đầu chương](#dau-chuong)

### chỉ số GFR (ml/phút/1,73 m²)

**Đối chiếu tiếng Anh** · indexed GFR (ml/min/1.73m2)

- Thông thường, khối lượng thận tỷ lệ thuận với diện tích bề mặt cơ thể (BSA).
- Chỉ số GFR thể hiện GFR theo tỷ lệ diện tích bề mặt cơ thể của bệnh nhân. Đây là phương pháp được ưu tiên để chẩn đoán và phân giai đoạn bệnh thận mạn.

### không chỉ số GFR (ml/phút)

- GFR không chỉ số là cách tiếp cận chính xác để dùng thuốc.<br>**Đối chiếu tiếng Anh** · Nonindexed GFR is the correct approach to medication dosing .
- Thuốc thường được định lượng theo các phép đo tuyệt đối (không dựa trên trọng lượng hoặc dựa trên diện tích cơ thể). Chỉ số GFR nên được lập chỉ mục theo cùng một cách để chúng khớp. Lọc thuốc phụ thuộc vào độ thanh thải tuyệt đối, không phải độ thanh thải được lập chỉ mục.
- Điều này không gây tranh cãi, ví dụ:
  - Hướng dẫn của KDIGO 2024 khuyến nghị sử dụng GFR không chỉ số: "Bởi vì độ thanh thải có liên quan chặt chẽ hơn với eGFR không chỉ số (ml/phút) so với eGFR có chỉ số (ml/phút trên 1,73 m²), ở những người rất nhỏ hoặc lớn, điều này có thể dẫn đến quá liều hoặc quá liều, cũng như không bắt đầu một số loại thuốc nhất định." (38490803)<br>**Đối chiếu tiếng Anh** · KDIGO 2024 guidelines recommend using the nonindexed GFR: “Because clearance is more strongly associated with nonindexed eGFR (ml/min) than indexed eGFR (ml/min per 1.73 m2), in very small or large individuals, this can result in over- or underdosing, respectively, as well as noninitiation of certain medications.” ( 38490803 )<br>[PMID 38490803](https://pubmed.ncbi.nlm.nih.gov/38490803/)
  - FDA và Cơ quan Dược phẩm châu Âu cũng khuyến cáo xác định liều thuốc dựa trên GFR chưa chuẩn hóa theo diện tích bề mặt cơ thể.<br>**Đối chiếu tiếng Anh** · The FDA and European Medicines Agency also recommend dosing medications based on the nonindexed GFR.
- ⚠ Bệnh án điện tử thường sẽ hiển thị chỉ số GFR. Điều này sẽ không đủ cho việc dùng thuốc ở những bệnh nhân có diện tích bề mặt cơ thể bất thường (ví dụ, béo phì).<br>**Đối chiếu tiếng Anh** · ⚠️ Electronic medical records will often display the indexed GFR. This will be inadequate for dosing medications in patients with unusual body surface area (e.g., morbid obesity).

<a name="phan-2"></a>

## Hạn chế khi ước tính GFR dựa trên creatinin

[limitations of creatinine-based GFR estimation](https://emcrit.org/ibcc/gfr/#limitations_of_creatinine-based_GFR_estimation) · [↑ Đầu chương](#dau-chuong)

- \[1\] Khối lượng cơ bất thường, ví dụ:
  - Suy mòn (bao gồm xơ gan).
  - Tình trạng sau cắt cụt chi.
  - Bệnh thần kinh cơ.
  - Tập thể hình.
- \[2\] Chế độ ăn uống:
  - Chế độ ăn giàu protein có thể làm tăng creatinine.
  - Tình trạng NPO có thể làm giảm creatinine.
- \[3\] Các loại thuốc làm giảm bài tiết creatinine ở ống thận sẽ làm tăng creatinine huyết thanh, do đó dường như làm giảm GFR mà không thực sự gây hại cho thận ("giả độc tố thận"):
  - Trimethoprim.
  - Piperacillin.
  - Fenofibrate.
  - Dronedarone.
  - Thuốc điều trị HIV: dolutegravir, cobicistat, rilpivirine.
  - Thuốc ức chế PARP: olaparib, rucaparib.
  - Thuốc ức chế Tyrosine kinase (bao gồm imatinib, bosutinib và sorafenib).
- \[4\] Trạng thái không ổn định:
  - Tổn thương thận cấp.
  - Hồi sức dịch cấp tính có thể làm loãng creatinine.
- \[5\] Can thiệp khảo nghiệm:
  - Acetoacetate có thể làm tăng creatinine nhân tạo (ví dụ, trong DKA).
  - Bilirubin có thể làm tăng creatinine nhân tạo.
  - Một số loại thuốc có thể làm tăng nồng độ creatinine nhân tạo (ví dụ, cefoxitin, flucytosine).

<a name="phan-3"></a>

## Công thức Cockcroft-Gault

[Cockcroft-Gault equation](https://emcrit.org/ibcc/gfr/#Cockcroft-Gault_equation) · [↑ Đầu chương](#dau-chuong)

Phương trình Cockcroft-Gault là một trong những công thức lâu đời nhất được sử dụng để ước tính mức lọc cầu thận (GFR).

### lợi thế của phương trình Cockcroft-Gault

- Phương trình Cockcroft-Gault đã được sử dụng trong nhiều thử nghiệm lâm sàng, làm cho nó có thể áp dụng lâm sàng để định lượng một số loại thuốc.<br>**Đối chiếu tiếng Anh** · The Cockcroft-Gault equation has been historically utilized in many clinical trials, making it clinically applicable for dosing some medications.
- Tuy nhiên, các khuyến nghị gần đây đề xuất sử dụng công thức GFR chính xác nhất (chứ không phải phương trình Cockcroft-Gault).

### hạn chế của phương trình Cockcroft-Gault

- Cockcroft-Gault có xu hướng đánh giá thấp mức lọc cầu thận ở bệnh nhân cao tuổi.
- Vấn đề liên quan đến trọng lượng:
  - Nếu trọng lượng cơ thể thực tế được sử dụng, phương trình Cockcroft-Gault sẽ đánh giá quá cao GFR ở những người béo phì. Vấn đề này có thể được giải quyết ở một mức độ nào đó bằng cách sử dụng trọng lượng cơ thể được điều chỉnh cho bệnh nhân béo phì (như được thảo luận dưới đây:).<br>[Ước tính GFR ở người béo phì](gfr.md#phan-5)
  - Cockcroft-Gault sẽ đánh giá quá cao GFR ở trạng thái phù nề, trong đó trọng lượng tuyệt đối có thể đánh giá quá cao khối lượng cơ nội sinh.
- Cockcroft-Gault được thiết kế dựa trên 249 người đàn ông nhập viện tại một bệnh viện cựu chiến binh ở Canada. Sau đó, người ta ước tính rằng phụ nữ có khối lượng cơ thấp hơn \~ 15% so với nam giới. Nó không được thiết kế để ước tính mức lọc cầu thận trên một quần thể bệnh nhân đa dạng.
- Cockcroft-Gault được phát triển trước khi có xét nghiệm creatinine hiện đại được chuẩn hóa đúng cách. Điều này có thể dẫn đến ước tính quá mức \~ 10% độ thanh thải creatinine thực tế. (39873963)<br>[PMID 39873963](https://pubmed.ncbi.nlm.nih.gov/39873963/)
- Cockcroft-Gault được thiết kế sử dụng độ thanh thải creatinin 24 giờ làm tiêu chuẩn vàng, thay vì tốc độ lọc cầu thận (GFR). Do sự tiết creatinine ở thận, độ thanh thải creatinine sẽ đánh giá quá cao mức lọc cầu thận thực sự.

<a name="phan-4"></a>

## Công thức CKD-EPI 2021 dựa trên creatinin

[CKD-EPI 2021 creatinine](https://emcrit.org/ibcc/gfr/#CKD-EPI_2021_creatinine) · [↑ Đầu chương](#dau-chuong)

### CKD-EPI 2021 creatinine là công thức ưu tiên cho lọc cầu thận được lập chỉ mục

- Phương trình CKD-EPI chính xác hơn phương trình Cockcroft-Gault. (20299365, 37664574)<br>[PMID 20299365](https://pubmed.ncbi.nlm.nih.gov/20299365/) · [PMID 37664574](https://pubmed.ncbi.nlm.nih.gov/37664574/)
- Phương trình creatinine CKD-EPI 2021 gần đây đã thay thế các phương trình trước đó làm công cụ ước tính ưu tiên của GFR, một phần vì nó trung tính về chủng tộc. Nó hiện đang được khuyến nghị bởi nhiều tổ chức, bao gồm Hiệp hội Thận học Hoa Kỳ (ASN) và Quỹ Thận Quốc gia (NKF).
- Đối với xử trí lâm sàng hàng ngày tại khoa HSCC, sự khác biệt giữa phương trình CKD-EPI 2021 và CKD-EPI 2009 hoặc MDRD là nhỏ và không có khả năng ảnh hưởng đến xử trí.
- Phương trình CKD-EPI có thể đánh giá quá cao mức lọc cầu thận ở bệnh nhân trẻ tuổi (18-30 tuổi). (37664574)<br>[PMID 37664574](https://pubmed.ncbi.nlm.nih.gov/37664574/)

### CKD-EPI 2021 creatinine có thể cần phải được chuyển đổi sang GFR không chỉ số cho thuốc dùng thuốc

**Đối chiếu tiếng Anh** · CKD-EPI 2021 creatinine may need to be converted to the nonindexed GFR for dosing medications

- Đối với liều dùng thuốc, GFR được lập chỉ mục cần được nhân với (BSA của bệnh nhân)/(1,73), như đã thảo luận thêm ở trên:<br>**Đối chiếu tiếng Anh** · For medication dosing, the indexed GFR needs to be multiplied by the (patient’s BSA)/(1.73), as discussed further above: ⚡️<br>[So sánh GFR chuẩn hóa theo diện tích bề mặt cơ thể và GFR tuyệt đối](gfr.md#phan-1)
- Ở bệnh nhân có diện tích bề mặt cơ thể gần 1.73 m², điều này sẽ ảnh hưởng rất ít. Tuy nhiên, nhiều bệnh nhân ICU sẽ có diện tích bề mặt cơ thể cực lớn cần được tính toán đầy đủ.

<a name="phan-5"></a>

## Ước tính GFR ở người béo phì

[GFR estimation in obesity](https://emcrit.org/ibcc/gfr/#GFR_estimation_in_obesity) · [↑ Đầu chương](#dau-chuong)

### \[1\] CKD-EPI không lập chỉ mục

- Điều này có thể trở thành chiến lược ngày càng được ưa thích. (37947985)<br>[PMID 37947985](https://pubmed.ncbi.nlm.nih.gov/37947985/)
- Phương trình CKD-EPI được sử dụng để ước tính GFR được lập chỉ mục. Giá trị này sau đó được chuyển đổi từ GFR được lập chỉ mục sang GFR không lập chỉ mục, như đã thảo luận trong phần trên.

### \[2\] Phương trình Crockcroft-Gault sử dụng trọng lượng cơ thể được điều chỉnh

- Sử dụng cân nặng thực tế của bệnh nhân sẽ đánh giá quá cao việc sản xuất creatinine, vì hầu hết trọng lượng bổ sung là ở dạng mô mỡ (không phải cơ). Do đó, cách tiếp cận chính xác nhất để tính toán Cockroft-Gault là sử dụng trọng lượng cơ thể đã điều chỉnh. (22576791)<br>[PMID 22576791](https://pubmed.ncbi.nlm.nih.gov/22576791/)

<a name="phan-6"></a>

## Tăng thanh thải qua thận

[augmented renal clearance](https://emcrit.org/ibcc/gfr/#augmented_renal_clearance) · [↑ Đầu chương](#dau-chuong)

### Đại cương

- Tăng thanh thải thận (ARC) đề cập đến chức năng thận trên bình thường (GFR &gt; 130 ml/phút/1,73 m²). Điều này có thể là kết quả của tuần hoàn tăng động trong bối cảnh căng thẳng sinh lý.ARC cũng có thể được gọi là "tăng lọc thận".<br>**Đối chiếu tiếng Anh** · Augmented Renal Clearance (ARC) refers to supranormal kidney function (GFR &gt;130 ml/min/1.73 m2) . This may result from hyperdynamic circulation in the context of physiological stress. ARC may also be known as “renal hyperfiltration.”
- ARC dẫn đến thiếu liều ẩn của thuốc đã được làm sạch thận (đặc biệt là kháng sinh). Tầm quan trọng của việc dùng kháng sinh dưới liều có thể là thách thức để chứng minh vì ARC cũng tương quan với những bệnh nhân có dự trữ chức năng cơ quan mạnh mẽ có xu hướng hoạt động tốt bất kể. (32055559)<br>[PMID 32055559](https://pubmed.ncbi.nlm.nih.gov/32055559/)

### Dịch tễ học

ARC là tương đối phổ biến nếu điều này được tìm kiếm nghiêm ngặt. Một nghiên cứu tiền cứu cho thấy ARC có thể xảy ra ở hầu hết bệnh nhân trong tuần đầu tiên của bệnh nặng. (24201175)

[PMID 24201175](https://pubmed.ncbi.nlm.nih.gov/24201175/)

### yếu tố nguy cơ của ARC

- Tuổi &amp; giới tính:
  - Tuổi &lt; 50 tuổi.
  - Giới tính nam.
  - Mang thai: GFR tăng \~ 40-50% ngay từ ba tháng đầu và vẫn cao. Creatinine thường giảm \~ 30% so với ban đầu.
- Bệnh ít sâu sắc hơn (ví dụ, không có suy đa tạng).
- Thông số thận:
  - Sự vắng mặt của suy thận mãn tính.
  - Sự vắng mặt của bệnh tiểu đường.
  - Thiếu thiểu niệu.
  - Creatinin huyết thanh thấp (&lt; 0,7 mg/dL hoặc &lt; 62 uM).<br>**Đối chiếu tiếng Anh** · Low serum creatinine (&lt;0.7 mg/dL or &lt;62 uM).
- Một số bệnh có liên quan đến trạng thái tăng chuyển hóa:
  - Nhiễm khuẩn huyết.
  - Bỏng.
  - Chấn thương.
  - Tổn thương thần kinh nghiêm trọng, đặc biệt là:
    - Chấn thương sọ não.
    - Xuất huyết dưới nhện.
    - Nhiễm trùng hệ thần kinh trung ương (CNS). (30723936)<br>[PMID 30723936](https://pubmed.ncbi.nlm.nih.gov/30723936/)

### Chẩn đoán tăng thanh thải qua thận (ARC)

### Đo trực tiếp GFR

- Lấy nước tiểu trong 8 giờ cho phép đo độ thanh thải creatinin thực tế.
- Đây là phương pháp đáng tin cậy nhất để chẩn đoán xác định tình trạng tăng thanh thải qua thận (ARC). (Baptista 2023)

### Đo độ thanh thải thuốc

- Nếu bạn đang sử dụng một loại thuốc đã được làm sạch thận với phép đo nồng độ (ví dụ vancomycin, aminoglycoside), có thể đo lường định lượng độ thanh thải của thuốc.
- Ví dụ: nếu biết hai mức vancomycin, chúng có thể được sử dụng để xác định tốc độ lọc cầu thận hiệu quả bằng các công thức dược động học.<br>[emcrit.org](https://emcrit.org/squirt/vanco/)
- "Trình bày lâm sàng" phổ biến nhất của ARC là một bệnh nhân có nồng độ vancomycin cực kỳ thấp.

### Ước tính GFR bằng công thức CKD-EPI

- Cách tiếp cận nhanh nhất thường là ước tính mức lọc cầu thận bằng công thức CKD-EPI. Điều này không hoàn hảo, nhưng trong nhiều trường hợp, nó có thể giúp loại trừ ARC. Cần chú ý đến các yếu tố có thể gây tăng hoặc giảm creatinine, một số trong đó được liệt kê dưới đây.
- Sử dụng công thức CKD-EPI cho creatinine : (32552817)<br>[mdcalc.com](https://www.mdcalc.com/calc/3939/ckd-epi-equations-glomerular-filtration-rate-gfr) · [PMID 32552817](https://pubmed.ncbi.nlm.nih.gov/32552817/)
  - Ngưỡng GFR &gt;87 ml/phút/1,73 m² có độ nhạy 96% và độ đặc hiệu 58% trong phát hiện tăng thanh thải qua thận (ARC).<br>**Đối chiếu tiếng Anh** · GFR &gt;87 ml/min/1.73m2 was 96% sensitive &amp; 58% specific for ARC.
  - Ngưỡng GFR &gt;96,5 ml/phút/1,73 m² có độ nhạy 86% và độ đặc hiệu 71% trong phát hiện tăng thanh thải qua thận (ARC).<br>**Đối chiếu tiếng Anh** · GFR &gt;96.5 ml/min/1.73m2 was 86% sensitive &amp; 71% specific for ARC.
  - Ngưỡng GFR &gt;125 ml/phút/1,73 m² có độ nhạy 31% và độ đặc hiệu 95% trong phát hiện tăng thanh thải qua thận (ARC).<br>**Đối chiếu tiếng Anh** · GFR &gt;125 ml/min/1.73m2 was 31% sensitive &amp; 95% specific for ARC.
  - Vì vậy:
    - GFR &lt; 85 ml/phút: ARC là không thể.<br>**Đối chiếu tiếng Anh** · GFR &lt;85 ml/min: ARC is unlikely .
    - GFR &gt; 100-125: ARC ngày càng có khả năng.
- Xem xét nguyên nhân của creatinine cao:
  - Tiêu cơ vân, fenofibrat.
  - Suy giảm tiết (ví dụ, trimethoprim, dronedarone, pyrimethamine, dapsone).
- Xem xét nguyên nhân của creatinine thấp:
  - Khối lượng cơ thấp (cachexia, cắt cụt).

### Xử trí tăng thanh thải qua thận (ARC)

Xem lại danh sách thuốc, và xem xét khả năng bất kỳ loại thuốc đã được làm sạch thận nào có thể bị thiếu liều. Ngoài kháng sinh, ARC có thể gây ra liều điều trị phụ của các loại thuốc khác (đặc biệt là enoxaparin và levetiracetam). (Baptista 2023)

**Đối chiếu tiếng Anh** · Review the medication list, and consider the possibility that any renally-cleared medication may be underdosed. Aside from antibiotics, ARC may cause subtherapeutic dosing of other medications ( especially enoxaparin and levetiracetam ). (Baptista 2023)

### Khi dùng kháng sinh thải trừ qua thận

- \[1\] Sử dụng liều tối đa được phê duyệt. (32659898)<br>[PMID 32659898](https://pubmed.ncbi.nlm.nih.gov/32659898/)
- \[2\] Theo dõi nồng độ thuốc, nếu có thể (ví dụ, vancomycin).
- \[3\] Dùng liều trong một truyền kéo dài (đối với kháng sinh có dược lực học phụ thuộc thời gian, chẳng hạn như beta-lactam).

### Cân nhắc chuyển sang dùng kháng sinh ít phụ thuộc vào độ thanh thải của thận.

- Beta-lactam:
  - Nafcillin.
  - Ceftriaxone: thực hiện OK, nhưng có thể cần liều cao hơn.
- Phổ tác dụng trên các tác nhân không điển hình
  - Doxycycline.
  - Azithromycin.
- Tác dụng trên vi khuẩn kỵ khí
  - Clindamycin.
  - Metronidazole.
- Linezolid: hiệu suất không rõ ràng; sử dụng liều cao hơn có lẽ là đủ trong ARC nhẹ.
- (Các tác nhân ít hữu ích khác: tigecycline, rifampin, moxifloxacin.)

<a name="phan-7"></a>

## Ước tính GFR dựa trên độ thanh thải vancomycin

[estimating GFR based on vancomycin clearance](https://emcrit.org/ibcc/gfr/#estimating_GFR_based_on_vancomycin_clearance) · [↑ Đầu chương](#dau-chuong)

Có hai phương pháp ước tính mức lọc cầu thận dựa trên độ thanh thải vancomycin.

### phương pháp #1: mô hình khoang đơn

- Giả định cơ bản:
  - Độ thanh thải vancomycin = 0,82 (độ thanh thải creatinin). (19933799) Nhiều nghiên cứu đã báo cáo tỷ lệ giữa 0,75-0.9, vì vậy 0,82 có vẻ hợp lý.<br>[PMID 19933799](https://pubmed.ncbi.nlm.nih.gov/19933799/)
  - Khối lượng phân phối = 0,7 L/kg. Yếu tố này có thể thay đổi lớn hơn giữa các nghiên cứu, nhưng 0,7 L/kg dường như là một con số hợp lý thường được trích dẫn trong sách giáo khoa dược động học.
  - Vancomycin được mô hình hóa bằng cách sử dụng dược động học một ngăn.
- Dựa trên những giả định này, GFR (độ thanh thải creatinin) có thể được ước tính dựa trên nồng độ tại hai thời điểm, thời gian trôi qua giữa các lần đo và cân nặng của bệnh nhân:
  - GFR tính bằng ml/phút = 14 \* ln (C2/C1) \* (wt tính bằng kg)/(Δ thời gian tính bằng giờ)

### phương pháp #2: Phương trình Creighton

- Hằng số loại bỏ (Kel) của vancomycin có liên quan tuyến tính với phương trình creatinine dựa trên phương trình sau: (6732213)<br>[PMID 6732213](https://pubmed.ncbi.nlm.nih.gov/6732213/)
  - Kel (/ giờ) = 0.00083 (Độ thanh thải creatinin tính bằng ml/phút) + 0,0044
  - Kel = ln (C2/C1)/(Δ thời gian tính bằng giờ)
- Phương trình này được trích dẫn rộng rãi trong các tài liệu dược động học vầ là cơ sở của một số nghiên cứu về dược động học vancomycin. (32166646) Tuy nhiên, khi nhiều tác giả cố gắng tái tạo phương trình này, kết quả có phần khác nhau.<br>[variable](https://www.rxkinetics.com/vanmodel.html) · [PMID 32166646](https://pubmed.ncbi.nlm.nih.gov/32166646/)

### so sánh các phương pháp

- Máy tính trực tuyến dưới đây sẽ ước tính mức lọc cầu thận bằng cả hai phương pháp.
- Đối với trọng lượng khoảng 70 kg, kết quả là tương tự. Đối với trọng lượng cao hơn, mô hình 1 ngăn sẽ tạo ra GFR cao hơn (vì nó tính toán độ thanh thải creatinine tuyệt đối). Ngoài ra, phương trình Creighton mang lại cùng một GFR bất kể trọng lượng (tính toán hiệu quả GFR được hiệu chỉnh cho diện tích bề mặt cơ thể).<br>[Bảng 1](https://1drv.ms/x/c/1b870fff26d3d4ba/IQRJlkrDBLFCQ7oMcjEzb1CVAYAnFrG_7qrC0mrvczjFuEg?em=2&amp;wdAllowInteractivity=False&amp;AllowTyping=True&amp;Item=%27Sheet1%27!D15%3AE21&amp;wdHideGridlines=True&amp;wdDownloadButton=True&amp;wdInConfigurator=True&amp;wdInConfigurator=True)

<a name="phan-8"></a>

## Đo GFR bằng cách thu thập nước tiểu trong khoảng thời gian xác định

[measured GFR using timed urine collection](https://emcrit.org/ibcc/gfr/#measured_GFR_using_timed_urine_collection) · [↑ Đầu chương](#dau-chuong)

### Vai trò của việc lấy nước tiểu theo thời gian

- Thu thập nước tiểu theo thời gian có thể hữu ích khi các phương trình ước tính GFR được coi là kém chính xác hơn, ví dụ:
  - Khối lượng cơ rất bất thường (ví dụ, cắt cụt, suy mòn nghiêm trọng).
  - Nồng độ creatinine động theo thời gian.

### các loại hạt và bu lông của bộ sưu tập nước tiểu theo thời gian

- Có thể sử dụng phương pháp lấy nước tiểu theo thời gian.
  - 24 tiếng là lý tưởng nhất.
  - 8-12 giờ có thể là đủ cho bệnh nhân có ống thông Foley, cho phép thời gian lấy nước tiểu rất chính xác. (37259709)<br>[PMID 37259709](https://pubmed.ncbi.nlm.nih.gov/37259709/)
- Nồng độ creatinine, urê và albumin trong nước tiểu có thể được kiểm tra.
- Đo độ thanh thải creatinin có thể đánh giá quá cao GFR thực tế \~ 25% do bài tiết creatinine ở ống thận gần. (37909162) Trong khi đó, độ thanh thải urê sẽ đánh giá thấp đáng kể mức lọc cầu thận, do tái hấp thu urê. Trong bệnh thận nặng, đôi khi có ích để tính trung bình độ thanh thải creatinin đo được và độ thanh thải urê đo được.<br>[PMID 37909162](https://pubmed.ncbi.nlm.nih.gov/37909162/)
- (Công thức tính GFR có ở đây.)<br>[tuftsmedicine.org](https://www.tuftsmedicine.org/research-clinical-trials/research-institutes-research-department/chronic-kidney-disease-epidemiology-collaboration-ckd-epi/ckd-epi-calculators)

<a name="tai-lieu"></a>

## Tài liệu tham khảo

1. 34518032 Inker LA, Titan S. Measurement and Estimation of GFR for Use in Clinical Practice: Core Curriculum 2021. Am J Kidney Dis. 2021 Nov;78(5):736-749. doi: 10.1053/j.ajkd.2021.04.016 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/34518032/) · [DOI](https://doi.org/10.1053/j.ajkd.2021.04.016)
1. 36444667 Tio MC, Shafi T, Zhu X, Kalantar-Zadeh K, Chan A, Nguyen L. Traditions and innovations in assessment of glomerular filtration rate using creatinine to cystatin C. Curr Opin Nephrol Hypertens. 2023 Jan 1;32(1):89-97. doi: 10.1097/MNH.0000000000000854 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/36444667/) · [DOI](https://doi.org/10.1097/MNH.0000000000000854)
1. 37259709 Kasozi RN, Meeusen JW, Lieske JC. Estimating glomerular filtration rate with new equations: can one size ever fit all? Crit Rev Clin Lab Sci. 2023 Nov;60(7):549-559. doi: 10.1080/10408363.2023.2214812 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/37259709/) · [DOI](https://doi.org/10.1080/10408363.2023.2214812)
1. 37664574 Delanaye P, Cavalier E, Pottel H, Stehlé T. New and old GFR equations: a European perspective. Clin Kidney J. 2023 Mar 15;16(9):1375-1383. doi: 10.1093/ckj/sfad039 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/37664574/) · [DOI](https://doi.org/10.1093/ckj/sfad039)
1. 37909162 Pottel H, Delanaye P, Cavalier E. Exploring Renal Function Assessment: Creatinine, Cystatin C, and Estimated Glomerular Filtration Rate Focused on the European Kidney Function Consortium Equation. Ann Lab Med. 2024 Mar 1;44(2):135-143. doi: 10.3343/alm.2023.0237 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/37909162/) · [DOI](https://doi.org/10.3343/alm.2023.0237)
1. 37947985 Schwartz P, Capotondo MM, Quaintenne M, Musso-Enz GM, Aroca-Martinez G, Musso CG. Obesity and glomerular filtration rate. Int Urol Nephrol. 2024 May;56(5):1663-1668. doi: 10.1007/s11255-023-03862-0 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/37947985/) · [DOI](https://doi.org/10.1007/s11255-023-03862-0)
1. 38219717 Delanaye P, Cavalier E, Stehlé T, Pottel H. Glomerular Filtration Rate Estimation in Adults: Myths and Promises. Nephron. 2024;148(6):408-414. doi: 10.1159/000536243 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/38219717/) · [DOI](https://doi.org/10.1159/000536243)
1. 38407240 Miano TA, Barreto EF, McNett M, Martin N, Sakhuja A, Andrews A, Basu RK, Ablordeppey EA. Toward Equitable Kidney Function Estimation in Critical Care Practice: Guidance From the Society of Critical Care Medicine’s Diversity, Equity, and Inclusion in Renal Clinical Practice Task Force. Crit Care Med. 2024 Jun 1;52(6):951-962. doi: 10.1097/CCM.0000000000006237 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/38407240/) · [DOI](https://doi.org/10.1097/CCM.0000000000006237)
1. 39873963 Khader NA, Kamath VG, Kamath SU, Rao IR, Prabhu AR. Kidney function estimation equations: a narrative review. Ir J Med Sci. 2025 Apr;194(2):725-743. doi: 10.1007/s11845-025-03874-y \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/39873963/) · [DOI](https://doi.org/10.1007/s11845-025-03874-y)
1. PMID 38490803 · [PubMed](https://pubmed.ncbi.nlm.nih.gov/38490803/)
1. PMID 20299365 · [PubMed](https://pubmed.ncbi.nlm.nih.gov/20299365/)
1. PMID 22576791 · [PubMed](https://pubmed.ncbi.nlm.nih.gov/22576791/)
1. 32055559 Atkinson AJ Jr. Augmented renal clearance. Transl Clin Pharmacol. 2018 Sep;26(3):111-114. doi: 10.12793/tcp.2018.26.3.111 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/32055559/) · [DOI](https://doi.org/10.12793/tcp.2018.26.3.111)
1. PMID 24201175 · [PubMed](https://pubmed.ncbi.nlm.nih.gov/24201175/)
1. 30723936 Cook AM, Hatton-Kolpek J. Augmented Renal Clearance. Pharmacotherapy. 2019 Mar;39(3):346-354. doi: 10.1002/phar.2231 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/30723936/) · [DOI](https://doi.org/10.1002/phar.2231)
1. 32552817 Gijsen M, Wilmer A, Meyfroidt G, Wauters J, Spriet I. Can augmented renal clearance be detected using estimators of glomerular filtration rate? Crit Care. 2020 Jun 18;24(1):359. doi: 10.1186/s13054-020-03057-4 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/32552817/) · [DOI](https://doi.org/10.1186/s13054-020-03057-4)
1. 32659898 Chen IH, Nicolau DP. Augmented Renal Clearance and How to Augment Antibiotic Dosing. Antibiotics (Basel). 2020 Jul 9;9(7):393. doi: 10.3390/antibiotics9070393 \[PubMed\] · [PubMed](https://pubmed.ncbi.nlm.nih.gov/32659898/) · [DOI](https://doi.org/10.3390/antibiotics9070393)
1. PMID 19933799 · [PubMed](https://pubmed.ncbi.nlm.nih.gov/19933799/)
1. PMID 6732213 · [PubMed](https://pubmed.ncbi.nlm.nih.gov/6732213/)
1. PMID 32166646 · [PubMed](https://pubmed.ncbi.nlm.nih.gov/32166646/)
1. tuftsmedicine.org · ckd epi calculators · [tuftsmedicine.org](https://www.tuftsmedicine.org/research-clinical-trials/research-institutes-research-department/chronic-kidney-disease-epidemiology-collaboration-ckd-epi/ckd-epi-calculators)

---

[↑ Đầu chương](#dau-chuong) · [Mục lục IBCC](README.md)
