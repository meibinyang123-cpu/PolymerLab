"use strict";
const $=s=>document.querySelector(s),form=$("#form"),out=$("#result"),save=$("#save")
const pages=[
["环氧配方","环氧树脂配方","按总质量分配树脂、固化剂与双组分阻燃剂","称量清单",["配方总质量 / g","每 100 g E51 的 DDM / g","阻燃剂总量 / wt%","APP 与成炭剂质量比 / x∶1"],[80,25,15,2],"阻燃剂占整份配方的质量分数。扣除阻燃剂后，按设定质量比分配 E51 和 DDM。比例为 0 时仅添加成炭剂。"],
["合成投料","双单体投料反算","按目标干产物质量与预期收率反算投料","理论物料衡算",["目标产物 / g","预期收率 / %","A 摩尔质量 / g·mol⁻¹","B 摩尔质量 / g·mol⁻¹","每 mol A 所需 B / mol","每 mol A 脱除总质量 / g","每 mol A 溶剂量 / mL"],[40,90,200,300,1,72.92,1200],"演算示例，非特定合成配方。按完全反应的重复单元计算，忽略端基、纯度及过量试剂。脱除质量为副产物合计值。"],
["元素含量","理论元素与氰基含量","根据单体或重复单元的组成计算","质量分数",["摩尔质量 / g·mol⁻¹","磷原子数","氮原子总数","氰基数","材料添加量 / wt%"],[500,1,6,2,15],"氮总数包含氰基中的氮。氰基与氮含量不能相加。配方贡献只计算该组分。"],
["UL 94","垂直燃烧预判","五根样条 · 同一厚度与预处理条件","单组判定",["样条厚度 / mm"],[4],"t₁、t₂ 为两次余焰时间，t₃ 为第二次余辉时间，单位均为秒。棉花指滴落物引燃棉花，夹具指有焰或无焰燃烧达到夹具。仅供筛查，未覆盖调湿分组、复测及认证要求。"],
["LOI","极限氧指数统计","汇总独立测得的 LOI 数值","描述性统计",["各次 LOI / %"],["32.0, 32.5, 31.5"],"用逗号、空格或换行分隔同组独立结果。样本标准差采用 n−1 分母。此处不从逐次燃烧记录推导 LOI。"],
["TGA","热重曲线分析","输入温度与归一化剩余质量","热失重指标",["温度 / °C　剩余质量 / %"],["25,100\n150,99.8\n280,98\n320,95\n350,84\n380,49\n410,32\n500,25\n600,21\n700,19\n800,18"],"每行两列，无表头，按温度递增。按初始质量 100% 计算，首次穿过 95% 和 90% 时线性插值。末点残余量不等于纯炭含量。"],
["DSC","差示扫描量热分析","输入温度与热流，定位观测极值","热流极值",["温度 / °C　热流 / W·g⁻¹"],["30,0.1\n70,0.2\n100,0.35\n120,1.3\n140,2.4\n160,0.8\n180,0.1\n220,-0.2\n250,-0.1"],"每行两列，无表头，按温度递增。仅报告全区间最大和最小热流对应的温度，含端点。请依据仪器方向和基线自行判断峰归属。"]
]
const colors=["#117b70","#68baab","#efad53","#7186c3","#a271ac","#40768b"]
let tab=0,rows=[],cache=[],canvas
const fmt=x=>typeof x==="number"?+x.toFixed(4):x
const inputs=()=>[...form.querySelectorAll("input,textarea,select")]
function show(i){
 cache[tab]=inputs().map(x=>x.value);tab=i
 let [nav,title,sub,head,names,defaults,note]=pages[i]
 $("nav").innerHTML=pages.map(([name],j)=>'<button class="'+(i===j?'active':'')+'">'+name+'</button>').join("")
 ;[...$("nav").children].forEach((b,j)=>b.onclick=()=>show(j))
 $("h1").textContent=title;$("#sub").textContent=sub;$("#head").textContent=head;$("#note").textContent=note
 form.innerHTML=names.map((n,j)=>i>=4?'<label class="wide">'+n+'<textarea>'+defaults[j]+'</textarea></label>':'<label>'+n+'<input type="number" min="0" step="any" value="'+defaults[j]+'"></label>').join("")
 if(i===3){
 form.innerHTML+='<table class="wide"><tr><th>#</th><th>t₁</th><th>t₂</th><th>t₃</th><th>棉花</th><th>夹具</th></tr>'+Array.from({length:5},(_,j)=>'<tr><td>'+(j+1)+'</td>'+["t1","t2","t3","棉花","夹具"].map((n,k)=>'<td>'+(k<3?'<input type="number" step="any" min="0"':'<select')+' aria-label="'+(j+1)+n+'"'+(k<3?'>': '><option value="">选</option><option>否</option><option>是</option></select>')+'</td>').join("")+'</tr>').join("")+'</table>'
 $("#reset").textContent="清空记录"
 }else $("#reset").textContent="恢复示例"
 if(cache[i]?.length)inputs().forEach((x,j)=>x.value=cache[i][j])
 calculate()
}
function calculate(){
 save.disabled=true;canvas=null;out.innerHTML=""
 try{
 let names=pages[tab][4],v=inputs().map(x=>x.value),a=tab<4?v.slice(0,names.length).map(x=>num(x)):[],[m,h,f,r,k,l,s]=a
 rows=[[pages[tab][1],"PolymerLab 0.1.0"],[pages[tab][6]],...a.map((x,i)=>[names[i],x])]
 function list(labels,values){
 rows.push([], ...labels.map((x,i)=>[x,values[i]]))
 out.innerHTML+=labels.map((x,i)=>'<div class="line"><span><i style="background:'+colors[i]+'"></i>'+x+'</span><b>'+fmt(values[i])+'</b></div>').join("")
 }
 function big(x,label){out.innerHTML+='<div class="big"><em>'+x+'</em><p>'+label+'</p></div>'}
 if(tab===0){
 let mass=epoxy(...a),pos=0,gradient=mass.map((x,i)=>colors[i]+" "+pos+"% "+(pos+=100*x/m)+"%").join(",")
 out.innerHTML='<div class="hero"><div class="ring" style="background:conic-gradient('+gradient+')"><div><em>'+fmt(m)+' g</em><small>配方总量</small></div></div></div>'
 list(["E51 / g","DDM / g","APP / g","成炭剂 / g"],mass)
 }else if(tab===1){
 let [aa,bb,loss,total,n]=synthesis(m,f,r,k,l,h)
 big(fmt(total)+" g","理论产物质量")
 list(["单体 A / g","单体 B / g","理论脱除 / g","理论产物 / g","溶剂 / mL"],[aa,bb,loss,total,n*s])
 }else if(tab===2){
 check(m>0&&[h,f,r].every(Number.isInteger)&&r<=f&&k<=100&&30.974*h+14.007*f+12.011*r<=m+0.001,"请检查原子数、氰基数、摩尔质量及添加量")
 let w=[30.974*h,14.007*f,26.018*r].map(x=>100*x/m)
 list(["P / %","N / %","–C≡N / %","配方中 P 贡献 / %","配方中 N 贡献 / %","配方中 –C≡N 贡献 / %"],[...w,...w.map(x=>x*k/100)])
 }else if(tab===3){
 check(m>0&&v.every(x=>x!==""),"请填写厚度及五根样条的全部记录。")
 let data=Array.from({length:5},(_,j)=>v.slice(1+j*5,6+j*5).map((x,i)=>i<3?num(x):x==="是"))
 let [g,...stats]=grade(data)
 rows.push(["样条","t1/s","t2/s","t3/s","棉花","夹具"],...data.map((row,j)=>[j+1,...row.map(x=>typeof x==="boolean"?x?"是":"否":x)]),["单组预判",g])
 big(g,fmt(m)+" mm · 仅供筛查")
 list(["累计余焰 / s","单次最长余焰 / s","最大 t₂ + t₃ / s","引燃棉花","烧至夹具"],[...stats,...[3,4].map(i=>data.some(x=>x[i])?"是":"否")])
 }else if(tab===4){
 let d=v[0].trim().split(/[，,;；\s]+/).map(x=>num(x,0,100)),mean=d.reduce((x,y)=>x+y,0)/d.length
 rows.push(["LOI / %"],...d.map(x=>[x]))
 big(fmt(mean)+"%","平均 LOI")
 list(["样本数","均值 / %","样本标准差 / 百分点","最低 / %","最高 / %"],[d.length,mean,d.length>1?Math.sqrt(d.reduce((x,y)=>x+(y-mean)**2,0)/(d.length-1)):"需两次以上",Math.min(...d),Math.max(...d)])
 }else{
 let {data,values}=thermal(v[0],tab===5)
 rows.push(["T / °C",tab===5?"Mass / %":"Heat flow / (W/g)"])
 data.forEach(row=>rows.push(row))
 list(tab===5?["T₅% / °C","T₁₀% / °C","末点残余 / %"]:["最大热流温度 / °C","最小热流温度 / °C","数据点数"],values)
 plot(data)
 }
 save.disabled=false
 }catch(e){out.textContent="";let p=document.createElement("p");p.className="error";p.textContent=e.message;out.append(p)}
 if(tab===3)out.innerHTML+='<p style="margin-top:18px">V-0 单次 ≤10 s，累计 ≤50 s，t₂ + t₃ ≤30 s。V-1 和 V-2 分别为 ≤30、≤250、≤60 s。仅 V-2 允许滴落引燃棉花，均不可烧至夹具。 <a href="https://www.ul.com/services/combustion-fire-tests-plastics" target="_blank" rel="noopener">UL 判据</a></p>'
}
function plot(data){
 canvas=document.createElement("canvas");canvas.width=2400;canvas.height=1500
 let c=canvas.getContext("2d"),lo=Infinity,hi=-Infinity,x0=data[0][0],span=data.at(-1)[0]-x0
 data.forEach(([,y])=>{lo=Math.min(lo,y);hi=Math.max(hi,y)})
 if(lo===hi){lo--;hi++}
 c.scale(3,3);c.fillStyle="white";c.fillRect(0,0,800,500);c.font="21px Arial";c.fillStyle="#23363e"
 c.fillText(tab===5?"Mass (%)":"Heat flow (W/g)",85,34)
 c.textAlign="center";c.fillText("Temperature (°C)",425,487)
 for(let i=0;i<=5;i++){
 let x=90+i*132,y=410-i*70
 c.strokeStyle="#d5dfe2";c.beginPath();c.moveTo(90,y);c.lineTo(750,y);c.stroke()
 c.fillText(+((x0+i*span/5).toPrecision(5)),x,443)
 c.fillText(+((lo+(hi-lo)*i/5).toPrecision(4)),43,y+6,79)
 }
 c.beginPath();c.strokeStyle="#087868";c.lineWidth=3
 for(let [x,y] of data)c.lineTo(90+660*(x-x0)/span,410-350*(y-lo)/(hi-lo))
 c.stroke();let b=document.createElement("button");b.id="png";b.textContent="下载 PNG";b.onclick=()=>canvas.toBlob(blob=>download(blob,"png"));out.append(canvas,b)
}
function download(blob,ext){
 let link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="PolymerLab-"+pages[tab][0]+"."+ext;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
form.oninput=calculate
$("#reset").onclick=()=>{form.innerHTML="";show(tab)}
show(0)
// A minimal uncompressed ZIP container for the OOXML workbook.
function zip(files){
 const enc=new TextEncoder(),parts=[],directory=[]
 const bytes=(...nums)=>Uint8Array.from(nums.flatMap(([n,size])=>Array.from({length:size},(_,i)=>n>>>(8*i)&255)))
 let offset=0,length=0
 for(let [path,xml] of Object.entries(files)){
  let name=enc.encode(path),body=enc.encode(xml),n=body.length,crc=-1
  for(let byte of body){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  let common=[[20,2],[0,2],[0,2],[0,2],[33,2],[~crc,4],[n,4],[n,4],[name.length,2],[0,2]]
  parts.push(bytes([0x04034b50,4],...common),name,body)
  directory.push(bytes([0x02014b50,4],[20,2],...common,[0,2],[0,2],[0,2],[0,4],[offset,4]),name)
  offset+=30+name.length+n;length+=46+name.length
 }
 let count=directory.length/2
 return new Blob([...parts,...directory,bytes([0x06054b50,4],[0,4],[count,2],[count,2],[length,4],[offset,4],[0,2])],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})
}
function workbook(rows){
 const ns="http://schemas.openxmlformats.org/",main=ns+"spreadsheetml/2006/main",rel=ns+"officeDocument/2006/relationships",type="application/vnd.openxmlformats-officedocument.spreadsheetml."
 const link=(kind,target)=>'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+kind+'" Target="'+target+'"/></Relationships>'
 let data=rows.map(row=>'<row>'+row.map(x=>typeof x==="number"?'<c><v>'+x+'</v></c>':'<c t="inlineStr"><is><t>'+String(x).replaceAll("&","&amp;").replaceAll("<","&lt;")+'</t></is></c>').join("")+'</row>').join("")
 return zip({
 "[Content_Types].xml":'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="'+type+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+type+'worksheet+xml"/></Types>',
 "_rels/.rels":link("officeDocument","xl/workbook.xml"),
 "xl/workbook.xml":'<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="PolymerLab" sheetId="1" r:id="rId1"/></sheets></workbook>',
 "xl/_rels/workbook.xml.rels":link("worksheet","worksheets/sheet1.xml"),
 "xl/worksheets/sheet1.xml":'<worksheet xmlns="'+main+'"><cols><col min="1" max="1" width="38" customWidth="1"/><col min="2" max="6" width="19" customWidth="1"/></cols><sheetData>'+data+'</sheetData></worksheet>'
 })
}
save.onclick=()=>download(workbook(rows),"xlsx")
