// Chỉ khử sai số dấu phẩy động ngay sát mốc. Khi trừ, dùng độ lớn của
// các số trước khi trừ để ước tính sai số, không làm tròn theo số hiển thị.
export function atCutoff(value, limit, scale = limit) {
  return Math.abs(value-limit) <= 8*Number.EPSILON*Math.abs(scale) ? limit : value
}

// Show extra decimals if rounding would hide which side of a cutoff we are on.
export function digitsNear(value,digits,...cutoffs){
  for(const cutoff of cutoffs){
    const distance=Math.abs(value-cutoff);
    const tolerance=8*Number.EPSILON*cutoff;
    if(distance===0)continue;
    // At a decimal midpoint Intl and toFixed may round differently (e.g. 0.4995).
    while(digits<16&&distance<=0.5*10**(-digits)+tolerance)digits++;
  }
  return digits;
}
