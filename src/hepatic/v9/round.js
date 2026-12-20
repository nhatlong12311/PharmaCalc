// Round the exact binary64 value to decimal places, ties to the even digit.
// JS toFixed chooses the larger magnitude on true ties. Python round does not.
export function pyRound(value,digits=0){
  if(!Number.isFinite(value)||!Number.isInteger(digits)||digits<0||digits>12)throw Error('Kiểm tra lại dữ liệu tính toán.');
  if(value===0||Number.isInteger(value))return value;
  const data=new DataView(new ArrayBuffer(8));
  data.setFloat64(0,Math.abs(value));
  const hi=data.getUint32(0);
  const exp=hi>>>20;
  const mantissa=(BigInt((hi&0xfffff)+(exp?0x100000:0))<<32n)+BigInt(data.getUint32(4));
  const scale=10n**BigInt(digits);
  const shift=(exp||1)-1023-52;
  const top=mantissa*scale<<BigInt(Math.max(0,shift));
  const divisor=1n<<BigInt(Math.max(0,-shift));
  const doubledRemainder=(top%divisor)*2n;
  const q=top/divisor;
  const result=q+((doubledRemainder>divisor||doubledRemainder===divisor&&q%2n===1n)?1n:0n);
  return Math.sign(value)*Number(String(result)+'e-'+digits);
}
