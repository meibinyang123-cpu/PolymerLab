"use strict";
function check(ok,msg="请填写完整、有效的非负数值"){if(!ok)throw Error(msg)}
function num(x,min=0,max=Infinity){
 check(String(x).trim()!=="" && Number.isFinite(+x)&&+x>=min&&+x<=max);return +x
}
function epoxy(m,h,f,r){
 check(m>0&&h>=0&&f>=0&&f<100&&r>=0,"总量须为正，添加量应低于 100%")
 let a=m*f/100,e=(m-a)*100/(100+h)
 return [e,e*h/100,a*r/(1+r),a/(1+r)]
}
function synthesis(g,a,b,k,l,y){
 let unit=a+k*b-l
 check(g>0&&a>0&&b>0&&k>0&&unit>0&&y>0&&y<=100,"检查摩尔质量、配比、脱除质量与收率")
 let n=g*100/y/unit
 return [n*a,n*k*b,n*l,n*unit,n]
}
function grade(rows){
 check(rows.length===5,"需要五根样条")
 let sum=0,peak=0,glow=0,cotton=false,clamp=false
 for(let [a,b,c,d,e] of rows){
  a=num(a);b=num(b);c=num(c)
  check(typeof d==="boolean"&&typeof e==="boolean","请选择观察结果")
  sum+=a+b;peak=Math.max(peak,a,b);glow=Math.max(glow,b+c);cotton ||= d;clamp ||= e
 }
 let fits=(x,y,z)=>peak<=x&&sum<=y+1e-9&&glow<=z+1e-9
 return [clamp||!fits(30,250,60)?"未达 V 级":cotton?"V-2":fits(10,50,30)?"V-0":"V-1",sum,peak,glow]
}
function thermal(raw,tga){
 let data=raw.trim().split(/\r?\n/).filter(x=>x.trim()).map((line,i)=>{
 let p=line.trim().split(/[,，;\s]+/)
 check(p.length===2&&p.every(x=>x!==""&&Number.isFinite(+x)),"检查数据第 "+(i+1)+" 行，需两列数字，无表头")
 return p.map(Number)
 })
 check(data.length>=2&&data.every(([x],i)=>!i||x>data[i-1][0]),"至少两行，温度须严格递增")
 function cross(v){
 if(data[0][1]<v)return "起点过低"
 if(data[0][1]===v)return data[0][0]
 for(let i=1;i<data.length;i++){
 let [x,y]=data[i],[a,b]=data[i-1]
 if(y<=v)return a+(x-a)*(v-b)/(y-b)
 }
 return "未达到"
 }
 let extreme=s=>data.reduce((a,b)=>s*b[1]>s*a[1]?b:a)[0]
 return {data,values:tga?[cross(95),cross(90),data.at(-1)[1]]:[extreme(1),extreme(-1),data.length]}
}
if(typeof module!=="undefined")module.exports={epoxy,synthesis,grade,thermal,num}
