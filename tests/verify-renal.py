"""Kiểm tra độc lập cân nặng, CrCl và bậc liều colistin bằng số thập phân."""
from decimal import Decimal as D, getcontext
from random import Random
from subprocess import run
from json import dumps, loads
getcontext().prec=34
r=Random(165)
cases=[]
for _ in range(5000):
    year=r.randint(18,120)
    height=D(r.randint(1450,2030))/10
    weight=D(r.randint(300,1850))/10
    lab=D(r.randint(30,1980))/100
    sex=r.choice('MF')
    si=r.choice([False,True])
    scr=lab*D('88.4') if si else lab
    ibw=(D(50) if sex=='M' else D('45.5'))+D('.91')*(height-D('152.4'))
    adjbw=ibw+D('.4')*(weight-ibw)
    bmi=weight*10000/(height*height)
    kind='TBW' if bmi<D('18.5') else 'IBW' if bmi<25 else 'AdjBW'
    cw={'TBW':weight,'IBW':ibw,'AdjBW':adjbw}[kind]
    k=((D('1.23') if sex=='M' else D('1.04')) if si else (D(1) if sex=='M' else D('.85'))/72)
    cg=(140-year)*cw*k/scr
    cms=(140-year)*adjbw*k/scr
    dose=next((x for cut,x in [(90,360),(80,340),(70,300),(60,275),(50,245),(40,220),(30,195),(20,175),(10,160),(5,145)] if cms>=cut),None)
    cases.append(([sex,year,str(height),str(weight),si,str(scr)],[kind,cw,cg,dose]))
js="""
import {crcl,mg,micro} from './src/calculations.js'
import {evaluate} from './src/icu/core.js'
import renal from './src/icu/renal.js'
import cms from './src/icu/colistin.js'
import {readFileSync} from 'node:fs'
const cg=renal.find(x=>x.id==='cg-bmi')
const data=JSON.parse(readFileSync(0,'utf8')).map(([sex,age,height,weight,si,scr])=>{
  const p={sex,age,height,weight}
  const r=crcl({...p,weightType:'auto',unit:si?micro:mg,scr})
  const a=evaluate(cg,{...p,unit:si?'umol':'mg',scr,scrSI:scr})
  if (r.value!==a.rows[0][1])throw Error('CG sai khác hai mục')
  let dose=null
  try{dose=evaluate(cms,{...p,input:'calc',unit:si?'si':'mg',mg:scr,si:scr}).rows[0][1]}catch(e){if(!e.message.includes('dưới 5'))throw e}
  return [r.kind,r.wt,r.value,dose]
})
console.log(JSON.stringify(data))
"""
data=loads(run(['node','--input-type=module','-e',js],input=dumps([x for x,y in cases]),text=True,check=True,capture_output=True).stdout)
for (x,y),z in zip(cases,data,strict=True):
    assert y[0]==z[0] and y[3]==z[3] and abs(y[1]-D(str(z[1])))<D('1e-8') and abs(y[2]-D(str(z[2])))<D('1e-8'),(x,y,z)
print(f'{len(cases)} ca mô phỏng §1, §2.2 và §6.1 khớp Decimal ở cả hai đơn vị và hai giới, ±1e-8.')

# Pieters 2020, phương trình 2, 3 và 5. Tính cân bằng lượng creatinin
# trên toàn khoảng lấy mẫu, rồi chia cho nồng độ và thời lượng tính bằng phút.
d3c_cases=[]
for _ in range(5000):
    age=r.randint(18,120)
    sex=r.choice('MF')
    weight=D(r.randint(300,1850))/10
    hours=r.choice([4,4,4,5,6,8])
    first=D(r.randint(110,1900))/100
    second=first+D(r.randint(-85,85))/100
    c1,c2=first*D('88.4'),second*D('88.4')
    generated=(140-age)*weight*D('.07362')*(D('.85') if sex=='F' else 1)*hours
    retained=D('.6')*weight*(c2-c1)
    cleared_ml=(generated-retained)*1000/(c1*c2).sqrt()
    params=dict(age=age,sex=sex,weight=str(weight),hours=hours)
    if r.choice([True,False]):
        params.update(unit='mg',first=str(first),second=str(second))
    else:
        params.update(unit='umol',firstSI=str(c1),secondSI=str(c2))
    d3c_cases.append((params,cleared_ml/(hours*60)))
js="""
import {evaluate} from './src/icu/core.js'
import renal from './src/icu/renal.js'
import {readFileSync} from 'node:fs'
const d3c=renal.find(x=>x.id==='d3c')
const data=JSON.parse(readFileSync(0,'utf8')).map(p=>{
  try{return evaluate(d3c,p).rows[0][1]}
  catch(e){if(!e.message.includes('CrCl âm'))throw e;return null}
})
console.log(JSON.stringify(data))
"""
data=loads(run(['node','--input-type=module','-e',js],input=dumps([x for x,y in d3c_cases]),text=True,check=True,capture_output=True).stdout)
for (x,y),z in zip(d3c_cases,data,strict=True):
    if y<0:
        assert z is None,(x,y,z)
    else:
        assert z is not None and abs(y-D(str(z)))<D('1e-8'),(x,y,z)
negative=sum(y<0 for x,y in d3c_cases)
print(f'{len(d3c_cases)} ca mô phỏng D3Ccreat khớp Decimal, ±1e-8 mL/phút, gồm {negative} ca âm bị chặn.')
