
/* GA Maju v3 — patch UI/UX (compact, sejajar, responsif).
   Tempel SETELAH <script> "ga-maju-v2.js" dan SEBELUM </body>. Tidak mengubah kode lama. */
(()=>{
"use strict";
/* hapus huruf "F" nyasar di akhir <body> */
[...document.body.childNodes].forEach(n=>{if(n.nodeType===3&&n.data.trim()==="F")n.remove()});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SV=p=>`<svg class="ic-svg" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const P={
 warn:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
 filter:'<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
 chev:'<path d="m6 9 6 6 6-6"/>',
 imp:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
 exp:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
 tpl:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
 trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
 data:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>'};

/* ================= CSS ================= */
const css=document.createElement("style");css.id="ga-v3-css";
css.textContent=`
:root{--h:38px}
/* --- kepadatan dasar --- */
main{padding:18px clamp(12px,2.4vw,28px) 100px}
.top{margin-bottom:14px;gap:10px}
h1{font-size:clamp(22px,2.4vw,28px)}
.card{padding:14px;border-radius:18px}
.grid{gap:14px;grid-template-columns:repeat(auto-fit,minmax(165px,1fr))}
.stat b{font-size:22px;margin-top:6px}
nav a{padding:8px 11px;margin:2px 0;font-size:13.5px}
.grp{margin:12px 10px 4px;font-size:11.5px}
.bn{margin-bottom:16px;padding:10px;border-radius:26px}
.bn-slide{min-height:clamp(200px,26vw,256px);padding:clamp(18px,3vw,32px) clamp(60px,8vw,96px)}
.dsh-cols{gap:14px;margin-top:14px}
.qa{padding:12px;gap:6px}
/* --- kontrol seragam (tinggi sama) --- */
input,select{min-height:var(--h);padding:7px 12px;font-size:13px}
input[type=checkbox],input[type=radio]{min-height:0;padding:0}
button.btn{min-height:var(--h);padding:0 14px;font-size:13px;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.chip{min-height:34px}
.pill{padding:7px 13px;min-height:34px}
.tbar{gap:8px;margin-bottom:10px;align-items:center}
.fbar{margin-bottom:8px}
/* --- tabel --- */
.tw{-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
table{width:max-content;min-width:100%;font-size:13px}
th{padding:9px 10px;font-size:11.5px;vertical-align:middle}
td{padding:8px 10px;max-width:240px;vertical-align:middle}
.th{width:40px;height:40px}
.act{width:1%}
/* --- filter kolom & rentang min-maks --- */
.frow th{padding:5px 6px;vertical-align:top}
.frow .fi{min-height:30px;padding:4px 8px;font-size:12px;min-width:84px}
.rng{display:flex;gap:4px;min-width:0}
.rng .fi{flex:1 1 0;min-width:0}
.rng .fi[type=number]{width:68px;min-width:68px;flex:none}
.rng .fi[type=date]{width:122px;min-width:122px;flex:none;padding:4px 6px}
.vfi{gap:10px;padding:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.vfi label{margin:0 0 4px;font-size:12px}
.vfi .rg{display:flex;gap:6px}.vfi .rg input{min-width:0;flex:1}
/* --- pager --- */
.pgn{margin-top:10px;gap:8px}
.pg-b{min-width:34px;height:34px}
.pgn select,.pgn input{min-height:34px;padding:4px 8px}
/* --- toolbar atas: satu baris --- */
.xl{gap:8px;flex-wrap:wrap;align-items:center}
.xl>*{flex:none}
#ptf{width:auto;min-width:128px;font-weight:600}
#imBtn,#exBtn,#tpBtn{display:none!important}
#gFlt{display:none}
.iom{position:relative}
.iom[hidden]{display:none}
.iom-m{position:absolute;right:0;top:calc(100% + 6px);min-width:214px;z-index:48;padding:6px;border-radius:14px;background:var(--bg);box-shadow:var(--raise)}
.iom-m[hidden]{display:none}
.iom-i{display:flex;width:100%;align-items:center;gap:10px;padding:9px 12px;border:0;border-radius:10px;background:none;color:var(--ink);font:inherit;font-size:13.5px;text-align:left}
.iom-i:hover,.iom-i:focus-visible{box-shadow:var(--inset-s);color:var(--em)}
.iom-i.dg{color:var(--bd-tx)}
.iom-sep{height:1px;margin:6px 4px;background:var(--line)}
/* --- dialog konfirmasi --- */
.cf{width:min(400px,100%)}
.cf-h{display:flex;align-items:center;gap:12px;margin-bottom:8px}.cf-h h3{margin:0}
.cf-ic{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--bd-bg);color:var(--bd-tx)}
.cf-m{margin:0 0 4px;color:var(--mut);font-size:14px}
.cf .dact{margin-top:16px}
button.btn.dangerfill{background:var(--bd-tx);color:var(--bd-bg)}
/* --- avatar karakter --- */
.av-pick{margin:14px 0 4px}.av-pick>b{display:block;font-size:13px;margin-bottom:8px}
.av-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:10px}
.av-b{padding:0;border:0;width:52px;height:52px;border-radius:50%;overflow:hidden;background:var(--bg);box-shadow:var(--raise-s)}
.av-b:hover,.av-b:focus-visible{box-shadow:var(--inset-s)}
.av-b.on{box-shadow:var(--inset-s),0 0 0 3px var(--em)}
.av-b img{width:100%;height:100%;display:block}
/* --- desktop --- */
@media(min-width:861px){#gFlt{display:none!important}}
/* --- mobile --- */
@media(max-width:860px){
 .top{display:block}.top>div:first-child{margin-bottom:10px}
 .xl{width:100%;flex-wrap:wrap}
 #ptf{flex:1 1 120px;min-width:0;width:auto}
 #addBtn{flex:1 1 auto}
 #gFlt{display:inline-flex}
 .tbar .srch{flex:1 1 0;min-width:0;max-width:none}
 .tbar>.pills[role=tablist]{flex:1 1 100%;min-width:0;max-width:100%;flex-wrap:nowrap;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
 .tbar>.pills[role=tablist]::-webkit-scrollbar{display:none}
 .tbar>.pills[role=tablist] .pill{flex:none;white-space:nowrap}
 .tw:not(.fopen) .frow{display:none}
 td{max-width:200px}
 .pgn{justify-content:center}.pgn .pg-s:last-child{display:none}
 .iom-m{right:auto;left:0}
 .bn-slide{padding:22px 54px}
}
@media(pointer:coarse){button.btn{min-height:44px}}
`;
document.head.appendChild(css);

/* ================= Dialog konfirmasi ================= */
document.body.insertAdjacentHTML("beforeend",`<div class="modal" id="v3cf" role="alertdialog" aria-modal="true" aria-labelledby="v3t" aria-describedby="v3m"><div class="card box cf"><div class="cf-h"><span class="cf-ic">${SV(P.warn)}</span><h3 id="v3t"></h3></div><p class="cf-m" id="v3m"></p><div class="dact"><button class="btn" type="button" id="v3n">Batal</button><button class="btn dangerfill" type="button" id="v3y">Hapus</button></div></div></div>`);
let RES=null,PREV=null,BYP=false;
const ask=({title,msg,ok="Hapus"})=>new Promise(r=>{RES=r;PREV=document.activeElement;$("#v3t").textContent=title;$("#v3m").textContent=msg;$("#v3y").textContent=ok;$("#v3cf").classList.add("open");setTimeout(()=>$("#v3n").focus(),30)});
function done(v){$("#v3cf").classList.remove("open");const r=RES;RES=null;if(r)r(v);if(PREV&&PREV.isConnected&&PREV.focus)PREV.focus()}
$("#v3n").onclick=()=>done(false);$("#v3y").onclick=()=>done(true);
$("#v3cf").addEventListener("click",e=>{if(e.target.id==="v3cf")done(false)});
document.addEventListener("keydown",e=>{if(!$("#v3cf").classList.contains("open"))return;
 if(e.key==="Escape"){e.stopImmediatePropagation();done(false)}
 else if(e.key==="Tab"){e.preventDefault();e.stopImmediatePropagation();const a=$("#v3n"),b=$("#v3y");(document.activeElement===a?b:a).focus()}},true);

/* Semua tombol Hapus lewat konfirmasi (baris, pengguna, folder, berkas, agenda, tugas, menu kustom) */
const GUARD=[
 ["button.del","Hapus data ini?","Baris yang dipilih akan dihapus permanen dan tidak bisa dikembalikan."],
 ["[data-udel]","Hapus pengguna ini?","Pengguna akan dihapus dari daftar."],
 ["[data-fdel]","Hapus folder ini?","Folder beserta seluruh berkas di dalamnya akan dihapus."],
 ["[data-ffd]","Hapus berkas ini?","Berkas akan dihapus permanen dari perangkat ini."],
 ["[data-evdel]","Hapus agenda ini?","Agenda akan dihapus dari kalender."],
 ["[data-del]","Hapus tugas ini?","Tugas akan dihapus dari daftar."],
 ["#cmd","Hapus menu kustom?","Menu beserta seluruh datanya akan dihapus dan tidak bisa dibatalkan."]];
document.addEventListener("click",async e=>{
 if(BYP||!e.target.closest)return;
 for(const [sel,title,msg] of GUARD){
  const el=e.target.closest(sel);if(!el)continue;
  e.preventDefault();e.stopImmediatePropagation();
  if(await ask({title,msg})){BYP=true;const oc=window.confirm;window.confirm=()=>true;try{el.click()}finally{window.confirm=oc;BYP=false}}
  return}
},true);

/* ================= Clear Data ================= */
async function clearData(){
 const k=window.cur;if(!k||!M[k])return;
 const idx=window.rowsOf(k).map(([r,i])=>i);
 if(!idx.length)return toast("Tidak ada data untuk dikosongkan");
 const scope=(AR?" di area "+AR:"")||"";
 if(!await ask({title:"Kosongkan semua data?",msg:`${idx.length} baris${scope} pada “${M[k].t}” akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,ok:"Kosongkan"}))return;
 try{
  if(ONLINE){lastOwn=Date.now();toast("⏳ Menghapus "+idx.length+" baris…");
   for(const i of idx){const r=D[k][i];if(r&&r._id)await api(`/data?c=${k}&id=${r._id}`,{method:"DELETE"})}
   await pull(true,true)}
  else idx.sort((a,b)=>b-a).forEach(i=>D[k].splice(i,1));
  route();toast(`✔ ${idx.length} baris dihapus`)
 }catch(err){werr(err)}}

/* ================= Dropdown Data (Import / Export / Template / Kosongkan) ================= */
const iom=document.createElement("div");iom.className="iom";
iom.innerHTML=`<button class="btn" type="button" id="ioBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="ioMenu">${SV(P.data)}<span>Data</span>${SV(P.chev)}</button><div class="iom-m" id="ioMenu" role="menu" hidden></div>`;
$(".xl").insertBefore(iom,$("#addBtn"));
const shown=id=>{const b=$(id);return !!b&&b.style.display!=="none"};
const lbl=(id,fb)=>{const b=$(id);return((b&&b.textContent)||"").replace(/^[\s\u2190-\u2BFF\u{1F000}-\u{1FFFF}\uFE0F]+/u,"").trim()||fb};
let MSIG="";
function buildMenu(){
 const it=[];
 if(shown("#imBtn"))it.push(["imp",P.imp,lbl("#imBtn","Import Excel")]);
 if(shown("#exBtn"))it.push(["exp",P.exp,lbl("#exBtn","Export Excel")]);
 if(shown("#tpBtn"))it.push(["tpl",P.tpl,lbl("#tpBtn","Template")]);
 const k=window.cur,isT=!!(k&&M[k]),m=$("#ioMenu");
 const h=it.map(([a,p,l])=>`<button type="button" class="iom-i" role="menuitem" data-io="${a}">${SV(p)}<span>${l}</span></button>`).join("")+(isT?`<div class="iom-sep" role="separator"></div><button type="button" class="iom-i dg" role="menuitem" data-io="clr">${SV(P.trash)}<span>Kosongkan Data</span></button>`:"");
 if(h!==MSIG&&m.hidden){m.innerHTML=h;MSIG=h}
 iom.hidden=window.pg==="dashboard"||(!it.length&&!isT)}
const closeIO=()=>{$("#ioMenu").hidden=true;$("#ioBtn").setAttribute("aria-expanded","false")};
const ACT={imp:()=>$("#imBtn").click(),exp:()=>$("#exBtn").click(),tpl:()=>$("#tpBtn").click(),clr:clearData};
document.addEventListener("click",e=>{
 if(e.target.closest("#ioBtn")){const m=$("#ioMenu"),o=m.hidden;m.hidden=!o;$("#ioBtn").setAttribute("aria-expanded",String(o));if(o){const f=m.querySelector(".iom-i");f&&f.focus()}return}
 const it=e.target.closest("[data-io]");if(it){closeIO();ACT[it.dataset.io]&&ACT[it.dataset.io]();return}
 if(!e.target.closest(".iom"))closeIO()});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!$("#ioMenu").hidden){closeIO();$("#ioBtn").focus()}
 const m=$("#ioMenu");if(m.hidden||!["ArrowDown","ArrowUp"].includes(e.key))return;
 e.preventDefault();const L=[...m.querySelectorAll(".iom-i")],i=L.indexOf(document.activeElement);L[(i+(e.key==="ArrowDown"?1:-1)+L.length)%L.length].focus()});

/* ================= Import Excel: teks + gambar ================= */
const val=(v,t)=>{if(v instanceof Date)v=dObj(v);if(t==="number")return numP(v);v=String(v??"").trim();if(t==="date")v=dateP(v);if(Array.isArray(t)&&v)v=t.find(x=>x.toLowerCase()===v.toLowerCase())||v;return v};
/* Dekode TANPA URL blob: (diblokir CSP di sebagian preview/hosting). createImageBitmap dulu, data: URL sebagai cadangan. */
const loadImg=async blob=>{
 try{return await createImageBitmap(blob)}catch(e){}
 return new Promise(ok=>{const fr=new FileReader();fr.onerror=()=>ok(null);fr.onload=()=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=fr.result};fr.readAsDataURL(blob)})};
const shrink=async(buf,ext)=>{
 const im=await loadImg(new Blob([buf],{type:"image/"+(ext==="jpg"?"jpeg":ext||"png")}));if(!im)return null;
 const k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
 const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);if(im.close)im.close();return c.toDataURL("image/jpeg",.7)};
/* Gambar tertanam: pembaca sendiri (js/excel/image-reader.js) dulu; ExcelJS sebagai cadangan. */
async function excelJsImages(buf,sheet){
 if(!window.ExcelJS)return[];
 const eb=new ExcelJS.Workbook();await eb.xlsx.load(buf);
 const ws=eb.getWorksheet(sheet);if(!ws)return[];
 return ws.getImages().map(im=>{const med=eb.getImage(im.imageId),tl=im.range.tl;
  return med&&med.buffer?{r:Math.floor(tl.nativeRow??tl.row),c:tl.nativeCol??tl.col,buffer:med.buffer,extension:med.extension}:null}).filter(Boolean)}
async function xlImages(buf,sheet){
 let list=[];try{list=await GA_xlsxImages.read(buf,sheet)}catch(e){console.warn("Pembaca gambar gagal",e)}
 if(!list.length)try{list=await excelJsImages(buf,sheet)}catch(e){console.warn("ExcelJS gagal membaca gambar",e)}
 const out=new Map();
 for(const im of list){const url=await shrink(im.buffer,im.extension);
  if(url){if(!out.has(im.r))out.set(im.r,[]);out.get(im.r).push({c:im.c,url})}}
 out.forEach((a,r)=>out.set(r,a.sort((x,y)=>x.c-y.c).map(x=>x.url)));
 out.total=list.length;return out}
window.GA_xlImages=xlImages;
const nzs=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,"");
/* judul kolom lain yang artinya sama (daftar kendaraan operasional) */
const ALIAS={kendaraan:{plat:["nopol"],pemakai:["namapengguna"],tahun:["thpembuatan"],pajak:["updatestnk"]}};
/* penyesuaian baris kendaraan: merk tidak hilang, kolom tanpa tempat masuk Keterangan */
function fixKendaraan(o,hdr,row){
 const get=h=>{const i=hdr.indexOf(h);return i<0?"":String(row[i]instanceof Date?dObj(row[i]):row[i]??"").trim()};
 const jn=get("jeniskendaraan"),opts=["mobil","motor","mobilbox"];
 if(jn&&!opts.includes(nzs(jn))){o.tipe=[jn,get("merkkendaraan")||get("type")].filter(Boolean).join(" ");o.jenis=""}
 const extra=[];
 [["bpkb","BPKB"],["gantiplat","Ganti plat"],["ptpengguna","PT pengguna"],["norangka","No rangka (kolom 2)"]].forEach(([h,l])=>{const v=get(h);if(v)extra.push(l+": "+(/^\d{4}-\d\d-\d\d/.test(v)?v.slice(0,10):dateP(v)))});
 /* kolom "PLAT" berisi tanggal, bukan warna plat */
 const pl=get("plat");if(/\d{4}|\d[\/-]\d/.test(pl)){o.jplat="";extra.push("Ganti plat: "+dateP(pl.slice(0,10)))}
 if(extra.length)o.ket=[o.ket,...extra].filter(Boolean).join("; ")}
const guessKey=nm=>{const n=nzs(nm);return Object.keys(M).find(k=>nzs(k)===n||nzs(M[k].t)===n)||Object.keys(M).find(k=>n.length>2&&(nzs(M[k].t).includes(n)||n.includes(nzs(k))))||""};
function pickSheets(wb,cur){return new Promise(ok=>{
 const rows=wb.SheetNames.map((nm,i)=>{const ws=wb.Sheets[nm],has=ws&&ws["!ref"]&&XLSX.utils.sheet_to_json(ws,{header:1,defval:""}).filter(r=>r.some(c=>String(c).trim()!=="")).length>1,g=guessKey(nm)||cur;
  return `<label class="shr"><input type="checkbox" data-sh="${i}"${has&&(wb.SheetNames.length===1||g!==cur||i===wb.SheetNames.findIndex(n=>(guessKey(n)||cur)===cur&&wb.Sheets[n]&&wb.Sheets[n]["!ref"]))?" checked":""}${has?"":" disabled"}><span><b>${esc(nm)}</b><small>${has?"Berisi data":"Kosong"}</small></span><select data-st="${i}" aria-label="Tujuan ${esc(nm)}">${Object.keys(M).map(k=>`<option value="${k}"${k===g?" selected":""}>${esc(M[k].t)}</option>`).join("")}</select></label>`}).join("");
 const m=document.createElement("div");m.className="modal open";m.innerHTML=`<div class="card box"><h3>Pilih Worksheet untuk Import</h3><p class="sub-t">Centang sheet yang ingin diimpor dan pilih modul tujuannya. Gambar di tiap sheet ikut terbaca.</p><div class="shl">${rows}</div><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap"><button class="btn ghost" data-x="0">Batal</button><button class="btn" data-x="1">Impor Terpilih</button></div></div>`;
 document.body.appendChild(m);m.onclick=e=>{const b=e.target.closest("[data-x]");if(!b)return;const r=b.dataset.x==="1"?[...m.querySelectorAll("[data-sh]:checked")].map(c=>({sheet:wb.SheetNames[+c.dataset.sh],key:m.querySelector(`[data-st="${c.dataset.sh}"]`).value})):null;m.remove();ok(r)}})}
async function importSheet(k,wb,buf,sheet){
 const flds=M[k].f.filter(x=>x[2]!=="img"),hasImg=M[k].f.some(x=>x[2]==="img"),ws=wb.Sheets[sheet];
 const raw=XLSX.utils.sheet_to_json(ws,{header:1,defval:"",blankrows:true}),base=XLSX.utils.decode_range(ws["!ref"]).s.r,hi=raw.findIndex(r=>r.some(c=>String(c).trim()!==""));
 if(hi<0)return{n:0,np:0};
 const nz=nzs,hdr=raw[hi].map(nz);let idx=flds.map(([key,l])=>{for(const h of [nz(l),...((ALIAS[k]||{})[key]||[]),nz(key)]){const i=hdr.indexOf(h);if(i>=0)return i}return -1});
 const hit=idx.filter(i=>i>=0).length;if(!hit)idx=flds.map((_,i)=>i);
 const imgs=hasImg?await xlImages(buf,sheet):new Map(),batch=[];let np=0;
 for(let r=hi+1;r<raw.length;r++){const row=raw[r],o={};flds.forEach(([key,l,t],c)=>{o[key]=val(idx[c]>=0?row[idx[c]]:"",t)});
  if(!Object.values(o).some(v=>v!==""&&v!==0))continue;
  if(k==="kendaraan"){fixKendaraan(o,hdr,row);if(!o.jenis)o.jenis=/vario|beat|scoopy|nmax|pcx|vespa|aerox|supra|revo|mio|cbr|ninja|scooter|xmax|lexi|genio|vixion|sonic|satria|\bmotor\b/i.test(o.tipe)?"Motor":/\bbox\b|blind ?van|losbak|pick ?up|truk|engkel|\bcdd\b|carry|grand ?max/i.test(o.tipe)?"Mobil Box":"Mobil"}
  const ph=imgs.get(base+r);if(ph&&ph.length){o.foto=ph.slice(0,MAXF).join("|");np+=Math.min(MAXF,ph.length)}
  if(AR&&k===window.cur)o.area=AR;batch.push(o)}
 await addMany(k,batch);
 /* gambar yang terbaca tetapi tidak menempel ke baris mana pun (di judul, baris kosong, melebihi batas) */
 const found=hasImg?(imgs.total||0):(await GA_xlsxImages.read(buf,sheet).catch(()=>[])).length;
 return{n:batch.length,np,hit,lost:Math.max(0,found-np)}}
async function importXL(file){
 if(typeof XLSX==="undefined")return toast("Library Excel belum termuat");
 const k=window.cur;if(!M[k])return;
 try{toast("⏳ Membaca Excel…");
  const buf=await file.arrayBuffer(),wb=XLSX.read(buf,{type:"array",cellDates:true});
  const pick=await pickSheets(wb,k);if(!pick||!pick.length)return toast(pick?"Tidak ada sheet dipilih":"Import dibatalkan");
  let tn=0,tp=0,tl=0;const done=[];
  for(const p of pick){const r=await importSheet(p.key,wb,buf,p.sheet);tn+=r.n;tp+=r.np;tl+=r.lost||0;done.push(p.sheet+"→"+M[p.key].t+" ("+r.n+")")}
  route();
  /* file punya gambar tetapi tidak satu pun terbaca (mis. "Place in Cell" / gambar WPS) */
  const unread=!tp&&!tl&&await GA_xlsxImages.mediaCount(buf)>0;
  const note=tl?` ⚠ ${tl} foto tidak terpasang ke baris.`:unread?" ⚠ File berisi gambar tetapi tidak ada yang terpasang.":"";
  toast(tn?`✔ ${tn} baris + ${tp} foto diimpor.${note} ${done.join(", ").slice(0,120)}`:"0 baris terbaca dari sheet terpilih");
  if(note)alert("Periksa hasil impor:"+note+"\nPastikan gambar mengambang (Insert > Pictures > Place over Cells) dan pojok kiri-atasnya berada di baris datanya.")
 }catch(err){console.error(err);route();toast(err&&err.message?"Import gagal: "+err.message:"File Excel tidak bisa dibaca");
  if(err&&err.message)alert("Import gagal: "+err.message)}}
$("#xf").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)importXL(f)};

/* ================= Profil: karakter / avatar ================= */
const SK=["#f6d3b3","#e7b48f","#c68a62","#8d5a3b"];
const CHR=[
 {bg:"#0f6b4f",sk:0,hr:"#2b1b12",st:"short",sh:"#e8cf8e"},{bg:"#b08a2e",sk:1,hr:"#1c1c1c",st:"long",sh:"#0b3b2e"},
 {bg:"#2563eb",sk:2,hr:"#3a2417",st:"cap",sh:"#f6efdc"},{bg:"#be185d",sk:0,hr:"#5a3417",st:"bun",sh:"#fff"},
 {bg:"#475569",sk:3,hr:"#111",st:"curly",sh:"#e8cf8e"},{bg:"#c62828",sk:1,hr:"#f6efdc",st:"hijab",sh:"#0f6b4f"},
 {bg:"#0a4a37",sk:2,hr:"#222",st:"glasses",sh:"#b08a2e"},{bg:"#7c3aed",sk:0,hr:"#8a4b1f",st:"long",sh:"#fff"},
 {bg:"#0891b2",sk:3,hr:"#111",st:"beard",sh:"#f6efdc"},{bg:"#ea580c",sk:1,hr:"#2b1b12",st:"short",sh:"#0b3b2e"},
 {bg:"#16a34a",sk:2,hr:"#6b3a1b",st:"bun",sh:"#fbf5e6"},{bg:"#111827",sk:0,hr:"#d9b45a",st:"cap",sh:"#6fd1a6"}];
const chSVG=c=>{
 const s=SK[c.sk],h=c.hr,st=c.st;
 const back=st==="long"?`<path d="M30 60c0-24 12-36 30-36s30 12 30 36v34H30z" fill="${h}"/>`:st==="hijab"?`<path d="M26 100c-2-42 8-72 34-72s36 30 34 72z" fill="${h}"/>`:"";
 const arch=`<path d="M35 58c-2-22 10-34 25-34s27 12 25 34c-5-10-13-15-25-15S40 48 35 58z" fill="${h}"/>`;
 const front={short:arch,glasses:arch,long:arch,
  cap:`<path d="M33 54c0-20 12-30 27-30s27 10 27 30z" fill="${h}"/><path d="M30 55h46" stroke="${h}" stroke-width="6" stroke-linecap="round"/>`,
  bun:`<circle cx="60" cy="21" r="9" fill="${h}"/>`+arch,
  curly:`<g fill="${h}"><circle cx="38" cy="45" r="10"/><circle cx="48" cy="33" r="11"/><circle cx="62" cy="30" r="11"/><circle cx="76" cy="34" r="11"/><circle cx="83" cy="47" r="9"/></g>`,
  hijab:`<path d="M34 62c0-20 10-32 26-32s26 12 26 32c-6-8-14-12-26-12s-20 4-26 12z" fill="${h}"/><path d="M34 64c2 24 12 32 26 32s24-8 26-32" fill="none" stroke="${h}" stroke-width="7"/>`,
  beard:`<path d="M36 68c2 22 12 28 24 28s22-6 24-28c-6 8-14 10-24 10S42 76 36 68z" fill="${h}"/>`}[st]||"";
 const gl=st==="glasses"?`<g fill="none" stroke="#1f1f1f" stroke-width="2"><circle cx="51" cy="60" r="6.5"/><circle cx="69" cy="60" r="6.5"/><path d="M57.5 60h5"/></g>`:"";
 return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 120 120"><rect width="120" height="120" fill="${c.bg}"/>${back}<path d="M16 120c3-22 20-30 44-30s41 8 44 30z" fill="${c.sh}"/><rect x="52" y="78" width="16" height="16" fill="${s}"/><circle cx="60" cy="60" r="25" fill="${s}"/>${front}<circle cx="51" cy="60" r="2.6" fill="#1f1f1f"/><circle cx="69" cy="60" r="2.6" fill="#1f1f1f"/><circle cx="45" cy="67" r="3.5" fill="#e88" opacity=".35"/><circle cx="75" cy="67" r="3.5" fill="#e88" opacity=".35"/><path d="M52 70q8 7 16 0" fill="none" stroke="#1f1f1f" stroke-width="2.4" stroke-linecap="round"/>${gl}</svg>`};
const SVGS=CHR.map(chSVG);
const avURL=i=>"data:image/svg+xml,"+encodeURIComponent(SVGS[i]);
const stored=()=>{try{return(JSON.parse(localStorage.getItem("ga_profile")||"{}")).avatar||""}catch(e){return""}};
function markAv(){const a=stored();$$(".av-b").forEach((b,i)=>{const on=a===avURL(i);b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))})}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-av]");
 if(b){const i=+b.dataset.av;
  if(window.GA_setAvatar)window.GA_setAvatar(avURL(i));
  else{const f=new File([SVGS[i]],"avatar.svg",{type:"image/svg+xml"}),dt=new DataTransfer(),inp=$("#pf-file");if(inp){dt.items.add(f);inp.files=dt.files;inp.dispatchEvent(new Event("change",{bubbles:true}))}}
  markAv();toast("✔ Karakter dipilih");return}
 if(e.target.closest("#pf-rm"))setTimeout(markAv,60)});
document.addEventListener("change",e=>{if(e.target.id==="pf-file")setTimeout(markAv,700)});

/* ================= Post-render (setiap route) ================= */
const FO={};
function post(){
 const k=window.cur,isT=!!(k&&M[k]),pt=$("#ptf");
 if(pt)pt.style.display=isT?"":"none";           /* satu filter PT, hanya di halaman data */
 buildMenu();
 if(isT&&$("#gtable")){
  const vt=$("#vtb"),tb=$("#view .tbar");
  if(vt){["#vco","#vImp","#vExp","#vAdd"].forEach(s=>{const n=vt.querySelector(s);n&&n.remove()});   /* duplikat PT / Import / Export / Tambah */
   const vf=$("#vFlt");FO[k]=!!vf&&vf.getAttribute("aria-expanded")==="true"}
  else if(tb&&!$("#gFlt"))tb.insertAdjacentHTML("beforeend",`<button class="btn" type="button" id="gFlt" aria-expanded="${!!FO[k]}" aria-controls="gtable">${SV(P.filter)}<span>Filter</span></button>`);
  const tw=$(".card.tw");if(tw)tw.classList.toggle("fopen",!!FO[k])}
 if(window.pg==="akun-profil"&&!$("#av-pick")&&$(".pf-top"))
  $(".pf-top").insertAdjacentHTML("afterend",`<div class="av-pick" id="av-pick"><b>Pilih karakter</b><div class="av-grid">${SVGS.map((s,i)=>`<button type="button" class="av-b" data-av="${i}" aria-label="Karakter ${i+1}"><img src="data:image/svg+xml,${encodeURIComponent(s)}" alt="" width="52" height="52"></button>`).join("")}</div></div>`)}
document.addEventListener("click",e=>{
 const f=e.target.closest("#gFlt,#vFlt");if(!f)return;const k=window.cur;
 if(f.id==="gFlt"){FO[k]=!FO[k];f.setAttribute("aria-expanded",String(!!FO[k]))}else FO[k]=f.getAttribute("aria-expanded")==="true";
 const tw=$(".card.tw");if(tw)tw.classList.toggle("fopen",!!FO[k])});

const _route=window.route;
window.route=()=>{_route();post();markAv()};
route();
})();

