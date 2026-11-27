
/* EXCEL — export (ExcelJS + foto), template, import (SheetJS) */
const XL=()=>typeof XLSX!=="undefined";
function sheetFor(key,tpl){
 const m=M[key].f.filter(f=>f[2]!=="img"),hd=m.map(f=>f[1]);
 let rows=D[key];if(AF)rows=rows.filter(r=>r.area===AF);
 const body=tpl?[]:rows.map(r=>m.map(f=>(f[2]==="number")?Number(r[f[0]]||0):(r[f[0]]??"")));
 const ws=XLSX.utils.aoa_to_sheet([hd,...body]);ws["!cols"]=hd.map(h=>({wch:Math.max(16,h.length+4)}));return ws}
function wbBuild(keys,tpl){const wb=XLSX.utils.book_new(),U=new Set();keys.forEach(k=>XLSX.utils.book_append_sheet(wb,sheetFor(k,tpl),shn(k,U)));return XLSX.write(wb,{type:"array",bookType:"xlsx"})}
async function saveFile(name,buf){
 let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use("downloads")}catch(e){}
 if(dl){try{await dl.save({filename:name,data:buf});toast("Berkas siap: "+name)}catch(e){if(!e||e.code!=="declined")toast("Gagal menyimpan berkas")}return}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast("Berkas diunduh: "+name)}
async function toB64(src){if(src.startsWith("data:"))return src;const r=await fetch(src),b=await r.blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})}
const xd=v=>{const q=String(v||"").split("-").map(Number);return q.length===3&&q[0]?new Date(Date.UTC(q[0],q[1]-1,q[2])):""};
async function wbBuildX(keys){
 const wb=new ExcelJS.Workbook(),U=new Set();
 for(const key of keys){
  const mf=M[key].f,ws=wb.addWorksheet(shn(key,U)),cols=mf.filter(f=>f[2]!=="img");
  let rows=D[key];if(AF)rows=rows.filter(r=>r.area===AF);
  const maxP=mf.some(f=>f[2]==="img")?Math.min(MAXF,Math.max(0,...rows.map(r=>photos(r.foto).length))):0;
  ws.addRow([...cols.map(f=>f[1]),...Array.from({length:maxP},(_,i)=>"Foto "+(i+1))]).font={bold:true};
  ws.columns=[...cols.map(f=>({width:Math.max(16,f[1].length+4),style:f[2]==="number"&&(MONEY.includes(f[0])||f[3]==="rp")?{numFmt:"#,##0"}:f[2]==="date"?{numFmt:"dd/mm/yyyy"}:{}})),...Array.from({length:maxP},()=>({width:15}))];
  ws.autoFilter={from:{row:1,column:1},to:{row:1,column:cols.length+maxP}};ws.views=[{state:"frozen",ySplit:1}];
  let ri=0;
  for(const r of rows){
   ws.addRow(cols.map(f=>f[2]==="number"?Number(r[f[0]]||0):f[2]==="date"?xd(r[f[0]]):(r[f[0]]??"")));
   const ps=photos(r.foto).slice(0,MAXF);if(ps.length)ws.getRow(ri+2).height=78;
   for(let i=0;i<ps.length;i++){try{const d=await toB64(ps[i]),ex=/^data:image\/(png|gif)/.test(d)?RegExp.$1:"jpeg";ws.addImage(wb.addImage({base64:d,extension:ex}),{tl:{col:cols.length+i,row:ri+1},ext:{width:92,height:92}})}catch(e){}}
   ri++}
 }
 return await wb.xlsx.writeBuffer()}
$("#exBtn").onclick=async()=>{
 if(!XL()&&!window.ExcelJS)return toast("Library Excel belum termuat, periksa koneksi internet");
 const ks=AR?AKEYS:(M[cur]?[cur]:Object.keys(M)),nm=`GA-${AR?"area-"+slug(AR):(M[cur]?cur:"semua-data")}-${new Date().toISOString().slice(0,10)}.xlsx`;let buf=null;
 if(window.ExcelJS){toast("⏳ Menyiapkan Excel + foto…");try{buf=await wbBuildX(ks)}catch(e){buf=null}}
 if(!buf){if(!XL())return toast("Gagal membuat Excel");buf=wbBuild(ks,false);toast("Foto tidak bisa disertakan, data tetap diekspor")}
 saveFile(nm,buf)};
$("#tpBtn").onclick=()=>{if(!XL())return toast("Library Excel belum termuat");saveFile(`Template-${cur}.xlsx`,wbBuild([cur],true))};
$("#imBtn").onclick=()=>$("#xf").click();
$("#xf").onchange=async e=>{
 const f=e.target.files[0];e.target.value="";if(!f)return;if(!XL())return toast("Library Excel belum termuat");
 try{
  const wb=XLSX.read(await f.arrayBuffer(),{type:"array",cellDates:true}),m=M[cur].f.filter(x=>x[2]!=="img"),nz=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,""),p2=n=>String(n).padStart(2,"0");
  let aoa=[];for(const nm of wb.SheetNames){aoa=XLSX.utils.sheet_to_json(wb.Sheets[nm],{header:1,defval:""}).filter(r=>r.some(c=>String(c).trim()!==""));if(aoa.length>1)break}
  if(!aoa.length)return toast("0 baris: file kosong");
  const hdr=aoa[0].map(nz);let idx=m.map(([k,l])=>{const i=hdr.indexOf(nz(l));return i<0?hdr.indexOf(nz(k)):i});
  const hit=idx.filter(i=>i>=0).length;if(!hit)idx=m.map((_,i)=>i);
  const num=v=>{if(typeof v==="number")return v;const t=String(v).replace(/[Rp\s]/gi,"");return(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)?Number(t.replace(/\./g,"").replace(",",".")):Number(t.replace(",",".")))||0};
  let n=0;const batch=[];
  aoa.slice(1).forEach(row=>{const o={};m.forEach(([k,l,t],c)=>{let v=idx[c]>=0?row[idx[c]]:"";if(v instanceof Date){v=new Date(v.getTime()+432e5);v=`${v.getFullYear()}-${p2(v.getMonth()+1)}-${p2(v.getDate())}`}
   if(t==="number")o[k]=num(v);else{v=String(v??"").trim();if(t==="date")v=dateP(v);if(Array.isArray(t)&&v)v=t.find(x=>x.toLowerCase()===v.toLowerCase())||v;o[k]=v}});
   if(Object.values(o).some(v=>v!==""&&v!==0)){if(AR)o.area=AR;batch.push(o);n++}});
  await addMany(cur,batch);route();toast(n?`${n} baris diimpor ke ${M[cur].t}${hit?"":" (kolom dibaca berdasarkan urutan)"}`:"0 baris. Kolom terbaca: "+aoa[0].join(", ").slice(0,90))
 }catch(err){toast("File Excel tidak bisa dibaca")}};

