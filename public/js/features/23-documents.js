
/* DOKUMEN — daftar dokumen (Tambah/Edit/Hapus), editor Word dengan foto, zoom, pengaturan kertas,
   tanggal dokumen / dibuat / diperbarui, cetak berskala, dan ekspor .docx asli (ukuran & margin ikut pengaturan).
   Data: online -> koleksi "dokumen" di API; mode lokal -> localStorage. Rute: #dok-word */
(()=>{
const PAPER={A4:[210,297],A5:[148,210],F4:[215,330],Letter:[215.9,279.4]};
const MARG={Normal:20,Sempit:10,Sedang:15,Lebar:30};
const MM=96/25.4,TW=56.6929,EMU=36000;
const DEF=()=>({size:"A4",orient:"portrait",margin:20,scale:100});
/* VER!=="0" berarti data server sudah ditarik (pull) walau ONLINE belum sempat di-set */
const online=()=>(typeof ONLINE!=="undefined"&&ONLINE)||(typeof VER!=="undefined"&&VER!=="0");
const LSK="ga_dokumen";
const lsGet=()=>{try{return JSON.parse(localStorage.getItem(LSK)||"[]")}catch(e){return[]}};
const lsSet=a=>{try{localStorage.setItem(LSK,JSON.stringify(a));return true}catch(e){toast("Penyimpanan browser penuh — hapus foto/dokumen lama");return false}};
let LOCAL=lsGet();
D.dokumen=D.dokumen||[];
const list=()=>online()?D.dokumen:LOCAL;
const nowIso=()=>new Date().toISOString();
const fDT=v=>{if(!v)return"—";const d=new Date(v);return isNaN(d)?"—":d.toLocaleString("id-ID",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})};
const fD=v=>v?fmtD(String(v).slice(0,10)):"—";
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const busy=l=>(window.GA_busy?GA_busy(l):()=>{});

/* ---------- konfirmasi (promise) ---------- */
const ask=(title,msg,okLabel)=>new Promise(res=>{const m=document.createElement("div");m.className="modal open";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");
 m.innerHTML=`<div class="card box"><h3>${esc(title)}</h3><p style="margin:8px 0 0">${esc(msg)}</p><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:18px"><button class="btn ghost" data-x="0">Batal</button><button class="btn danger" data-x="1">${esc(okLabel||"Ya")}</button></div></div>`;
 document.body.appendChild(m);const done=v=>{m.remove();res(v)};m.onclick=e=>{const b=e.target.closest("[data-x]");if(b)done(b.dataset.x==="1");else if(e.target===m)done(false)};
 m.addEventListener("keydown",e=>{if(e.key==="Escape")done(false)});m.querySelector("[data-x='1']").focus()});

/* ---------- penyimpanan ---------- */
async function persist(doc){
 const t=nowIso(),body=online()?await GA_photos.html(doc.html):doc.html,row={judul:doc.judul,tgl:doc.tgl,html:body,page:doc.page,dibuat:doc.dibuat||t,diperbarui:t};
 if(online()){
  lastOwn=Date.now();
  if(doc._id){await api(`/data?c=dokumen&id=${doc._id}`,{method:"PUT",body:JSON.stringify({row})})}
  else{const r=await api("/data",{method:"POST",body:JSON.stringify({c:"dokumen",rows:[row]})});doc._id=r.ids&&r.ids[0]}
  await pull(true,true);
 }else{
  if(doc._id){const i=LOCAL.findIndex(x=>x._id===doc._id);if(i>=0)LOCAL[i]={...LOCAL[i],...row}}
  else{doc._id="l"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);LOCAL.unshift({_id:doc._id,...row})}
  if(!lsSet(LOCAL))throw new Error("storage");
 }
 doc.dibuat=row.dibuat;doc.diperbarui=t;return doc}
async function remove(id){
 if(online()){lastOwn=Date.now();await api(`/data?c=dokumen&id=${id}`,{method:"DELETE"});await pull(true,true)}
 else{LOCAL=LOCAL.filter(x=>x._id!==id);lsSet(LOCAL)}}

/* ---------- state ---------- */
const S={mode:"list",q:"",page:1,size:10,doc:null,dirty:false,zoom:1,sel:null,range:null,fit:true,lastHash:""};
const view=()=>$("#view");

/* ---------- DAFTAR ---------- */
function listHTML(){
 const q=S.q.trim().toLowerCase(),all=list().slice().sort((a,b)=>String(b.diperbarui||"").localeCompare(String(a.diperbarui||""))),
  rows=all.filter(d=>!q||String(d.judul||"").toLowerCase().includes(q)),pages=Math.max(1,Math.ceil(rows.length/S.size));
 S.page=Math.min(Math.max(1,S.page),pages);const pg=rows.slice((S.page-1)*S.size,S.page*S.size);
 const body=pg.length?pg.map(d=>`<tr><td><b>${esc(d.judul||"(Tanpa judul)")}</b></td><td>${fD(d.tgl)}</td><td>${fDT(d.dibuat)}</td><td>${fDT(d.diperbarui)}</td><td class="dk-act"><button class="chip" data-dk-edit="${esc(d._id)}" aria-label="Edit ${esc(d.judul)}">✎ Edit</button><button class="chip" data-dk-dl="${esc(d._id)}" aria-label="Unduh ${esc(d.judul)}">⬇ .docx</button><button class="chip dk-del" data-dk-del="${esc(d._id)}" aria-label="Hapus ${esc(d.judul)}">🗑 Hapus</button></td></tr>`).join("")
  :`<tr><td colspan="5" class="fempty">${all.length?"Tidak ada dokumen yang cocok":"Belum ada dokumen. Tekan “Tambah Dokumen” untuk membuat."}</td></tr>`;
 return `<div class="tbar"><div class="srch"><label class="sr" for="dk-q">Cari dokumen</label><input id="dk-q" type="search" placeholder="Cari judul dokumen…" value="${esc(S.q)}"></div>
  <div class="xl"><button class="btn ghost" id="dk-imp">📂 Impor .docx</button><button class="btn" id="dk-new">＋ Tambah Dokumen</button><input type="file" id="dk-impf" accept=".docx" hidden></div></div>
  <div class="card tw"><table class="keep"><thead><tr><th>Judul</th><th>Tanggal Dokumen</th><th>Dibuat</th><th>Terakhir Diperbarui</th><th><span class="sr">Aksi</span></th></tr></thead><tbody id="dk-tb">${body}</tbody></table></div>
  <div class="dk-pgn"><span role="status">${rows.length} dokumen</span><span class="dk-sp"></span>
   <label class="sr" for="dk-size">Baris per halaman</label><select id="dk-size">${[10,25,50].map(n=>`<option${n===S.size?" selected":""}>${n}</option>`).join("")}</select>
   <button class="chip" data-dk-p="-1"${S.page<=1?" disabled":""}>‹ Sebelumnya</button><b>Hal ${S.page}/${pages}</b><button class="chip" data-dk-p="1"${S.page>=pages?" disabled":""}>Berikutnya ›</button></div>`}
function drawList(){S.mode="list";view().innerHTML=listHTML();$("#title").textContent="Dokumen";$("#subt").textContent="Buat, edit, dan unduh dokumen Word"}

/* ---------- EDITOR ---------- */
const dims=()=>{const p=S.doc.page,b=PAPER[p.size]||PAPER.A4;return p.orient==="landscape"?[b[1],b[0]]:b};
function applyPage(){
 const pp=$("#dk-paper");if(!pp)return;const [w,h]=dims(),m=+S.doc.page.margin||0;
 pp.style.width=w+"mm";pp.style.minHeight=h+"mm";pp.style.padding=m+"mm";
 $("#dk-zoomv").textContent=Math.round(S.zoom*100)+"%";pp.style.zoom=S.zoom;
 $("#dk-info").textContent=`${S.doc.page.size} · ${w}×${h} mm · margin ${m} mm · cetak ${S.doc.page.scale}%`}
function fitZoom(){const st=$("#dk-stage");if(!st)return;const [w]=dims(),avail=st.clientWidth-24;S.zoom=Math.max(.25,Math.min(1,avail/(w*MM)));applyPage()}
function editorHTML(){
 const d=S.doc,p=d.page,opt=(o,v)=>o.map(x=>`<option${String(x)===String(v)?" selected":""}>${x}</option>`).join("");
 const mname=Object.keys(MARG).find(k=>MARG[k]===+p.margin)||"Kustom";
 const B=(c,l,t)=>`<button type="button" class="chip" data-cmd="${c}" title="${t}" aria-label="${t}">${l}</button>`;
 return `<div class="dk-head"><button class="chip" id="dk-back">← Daftar</button><span class="dk-sp"></span><button class="btn ghost" id="dk-print">🖨 Cetak</button><button class="btn ghost" id="dk-docx">⬇ Unduh .docx</button><button class="btn" id="dk-save">💾 Simpan</button></div>
 <div class="card dk-meta"><div><label for="dk-jd">Judul</label><input id="dk-jd" value="${esc(d.judul)}" placeholder="Judul dokumen" maxlength="120"></div>
  <div><label for="dk-tg">Tanggal Dokumen</label><input id="dk-tg" type="date" value="${esc(d.tgl||"")}"></div>
  <div><label>Tanggal Dibuat</label><div class="dk-ro" id="dk-cr">${d.dibuat?fDT(d.dibuat):"Otomatis saat disimpan"}</div></div>
  <div><label>Terakhir Diperbarui</label><div class="dk-ro" id="dk-up">${d.diperbarui?fDT(d.diperbarui):"Otomatis saat disimpan"}</div></div></div>
 <div class="card dk-tools" role="toolbar" aria-label="Alat dokumen">
  <div class="dk-g">${B("bold","<b>B</b>","Tebal")}${B("italic","<i>I</i>","Miring")}${B("underline","<u>U</u>","Garis bawah")}${B("insertUnorderedList","• Daftar","Daftar poin")}${B("insertOrderedList","1. Daftar","Daftar nomor")}${B("justifyLeft","⬅","Rata kiri")}${B("justifyCenter","↔","Rata tengah")}${B("justifyRight","➡","Rata kanan")}${B("undo","↶","Urungkan")}${B("redo","↷","Ulangi")}
   <select id="dk-blk" aria-label="Gaya paragraf"><option value="p">Paragraf</option><option value="h1">Judul 1</option><option value="h2">Judul 2</option><option value="h3">Judul 3</option></select></div>
  <div class="dk-g"><button type="button" class="chip" id="dk-ia">🖼 Tambah Foto</button><button type="button" class="chip" id="dk-ir">🔄 Ganti Foto</button><button type="button" class="chip dk-del" id="dk-id">🗑 Hapus Foto</button>
   <label class="sr" for="dk-iw">Lebar foto</label><select id="dk-iw" title="Lebar foto terpilih"><option value="">Lebar foto</option><option>25</option><option>50</option><option>75</option><option>100</option></select>
   <input type="file" id="dk-if" accept="image/*" multiple hidden><input type="file" id="dk-ifr" accept="image/*" hidden></div>
  <div class="dk-g"><button type="button" class="chip" id="dk-zo" aria-label="Perkecil">－</button><b id="dk-zoomv" class="dk-zv">100%</b><button type="button" class="chip" id="dk-zi" aria-label="Perbesar">＋</button><button type="button" class="chip" id="dk-zf">Pas layar</button><button type="button" class="chip" id="dk-z1">100%</button></div>
  <div class="dk-g dk-pset"><label for="dk-sz">Kertas</label><select id="dk-sz">${opt(Object.keys(PAPER),p.size)}</select>
   <label for="dk-or">Orientasi</label><select id="dk-or"><option value="portrait"${p.orient==="portrait"?" selected":""}>Potret</option><option value="landscape"${p.orient==="landscape"?" selected":""}>Lanskap</option></select>
   <label for="dk-mg">Margin</label><select id="dk-mg">${opt([...Object.keys(MARG),"Kustom"],mname)}</select><input id="dk-mgv" type="number" min="0" max="60" step="1" value="${+p.margin}" aria-label="Margin mm" title="Margin (mm)"><span>mm</span>
   <label for="dk-sc">Skala cetak</label><input id="dk-sc" type="number" min="25" max="200" step="5" value="${+p.scale}" title="Skala cetak (%)"><span>%</span></div></div>
 <div class="dk-info sub-t" id="dk-info" role="status"></div>
 <div class="dk-stage" id="dk-stage"><div class="dk-paper" id="dk-paper"><div class="dk-ed" id="dk-ed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Isi dokumen">${d.html||"<p><br></p>"}</div></div></div>`}
function drawEditor(doc){
 S.mode="edit";S.doc=doc;S.dirty=false;S.sel=null;S.range=null;S.zoom=1;view().innerHTML=editorHTML();
 $("#title").textContent=doc._id?"Edit Dokumen":"Dokumen Baru";$("#subt").textContent="Atur kertas, margin, foto, lalu simpan";
 fitZoom();const ed=$("#dk-ed");ed.querySelectorAll("img").forEach(i=>{i.loading="lazy";i.decoding="async"})}
const nav=()=>{S.dirty=false;drawList()};
async function leave(){if(S.mode==="edit"&&S.dirty&&!(await ask("Perubahan belum disimpan","Tinggalkan editor tanpa menyimpan?","Tinggalkan")))return;nav()}
function newDoc(html,judul){return{judul:judul||"",tgl:today(),html:html||"<p><br></p>",page:DEF()}}

/* ---------- ambil isi bersih ---------- */
function cleanHTML(){const c=$("#dk-ed").cloneNode(true);c.querySelectorAll(".dk-sel").forEach(i=>i.classList.remove("dk-sel"));c.querySelectorAll("img").forEach(i=>{i.removeAttribute("loading");i.removeAttribute("decoding")});return c.innerHTML}
function readMeta(){S.doc.judul=$("#dk-jd").value.trim();S.doc.tgl=$("#dk-tg").value;S.doc.html=cleanHTML()}
async function save(){
 readMeta();if(!S.doc.judul){toast("Isi judul dokumen");$("#dk-jd").focus();return false}
 const done=busy("Menyimpan dokumen…");
 try{await persist(S.doc);S.dirty=false;$("#dk-cr").textContent=fDT(S.doc.dibuat);$("#dk-up").textContent=fDT(S.doc.diperbarui);$("#title").textContent="Edit Dokumen";toast("✔ Dokumen disimpan");return true}
 catch(e){if(!(e&&e.message==="storage"))werr(e);return false}finally{done()}}

/* ---------- foto ---------- */
const readImgBig=f=>new Promise(ok=>{const rd=new FileReader();rd.onerror=()=>ok(null);rd.onload=()=>{const im=new Image();im.onerror=()=>ok(null);im.onload=()=>{
 const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
 const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.82))};im.src=rd.result};rd.readAsDataURL(f)});
function saveRange(){const s=getSelection();if(s.rangeCount){const r=s.getRangeAt(0),ed=$("#dk-ed");if(ed&&ed.contains(r.commonAncestorContainer))S.range=r.cloneRange()}}
function restoreRange(){const ed=$("#dk-ed");ed.focus();if(S.range){const s=getSelection();s.removeAllRanges();s.addRange(S.range)}}
function selImg(i){if(S.sel)S.sel.classList.remove("dk-sel");S.sel=i||null;if(i)i.classList.add("dk-sel");const w=$("#dk-iw");if(w)w.value=i&&/%$/.test(i.style.width)?String(parseInt(i.style.width)):""}
async function addPhotos(files){
 const done=busy("Memproses foto…");let n=0;
 try{for(const f of files){if(!/^image\//.test(f.type))continue;const d=await readImgBig(f);if(!d){toast("Foto tidak bisa dibaca");continue}
  restoreRange();document.execCommand("insertHTML",false,`<img src="${d}" alt="Foto dokumen" style="max-width:100%;width:50%"> `);n++}
  if(n){S.dirty=true;toast(`✔ ${n} foto ditambahkan`)}}finally{done()}}

/* ---------- cetak ---------- */
function pageCSS(p){const [w,h]=PAPER[p.size]||PAPER.A4,W=p.orient==="landscape"?h:w,H=p.orient==="landscape"?w:h;return `@page{size:${W}mm ${H}mm;margin:${+p.margin}mm}`}
const DOCCSS="body{margin:0;font:12pt/1.5 'Segoe UI',Arial,sans-serif;color:#000}img{max-width:100%;height:auto}table{border-collapse:collapse;max-width:100%}td,th{border:1px solid #000;padding:4px 8px}h1{font-size:20pt}h2{font-size:16pt}h3{font-size:13pt}";
function printDoc(){
 readMeta();const p=S.doc.page,f=document.createElement("iframe");f.setAttribute("aria-hidden","true");f.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";document.body.appendChild(f);
 const d=f.contentWindow.document;d.open();d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(S.doc.judul||"Dokumen")}</title><style>${pageCSS(p)}${DOCCSS}.s{zoom:${(+p.scale||100)/100}}</style></head><body><div class="s">${S.doc.html}</div></body></html>`);d.close();
 const go=()=>{try{f.contentWindow.focus();f.contentWindow.print()}finally{setTimeout(()=>f.remove(),2000)}};
 const imgs=[...d.images];Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>setTimeout(go,50))}

/* ---------- DOCX writer (tanpa library; ZIP "store") ---------- */
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
const U8=s=>new TextEncoder().encode(s);
function zip(files){
 const parts=[],cen=[];let off=0;
 for(const [name,data] of files){const nb=U8(name),c=crc(data),h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,0,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nb.length,true);h.setUint16(28,0,true);
  parts.push(new Uint8Array(h.buffer),nb,data);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,0,true);e.setUint16(12,0,true);e.setUint16(14,0x21,true);e.setUint32(16,c,true);e.setUint32(20,data.length,true);e.setUint32(24,data.length,true);e.setUint16(28,nb.length,true);e.setUint32(42,off,true);
  cen.push(new Uint8Array(e.buffer),nb);off+=30+nb.length+data.length}
 const cl=cen.reduce((a,b)=>a+b.length,0),end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cl,true);end.setUint32(16,off,true);
 return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})}
const X=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
async function imgBytes(src){
 const im=new Image();im.crossOrigin="anonymous";await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=src});
 const c=document.createElement("canvas");c.width=im.naturalWidth||1;c.height=im.naturalHeight||1;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);
 const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.9));return{bytes:new Uint8Array(await blob.arrayBuffer()),w:c.width,h:c.height}}
async function buildDocx(doc){
 const p=doc.page,[bw,bh]=PAPER[p.size]||PAPER.A4,W=p.orient==="landscape"?bh:bw,H=p.orient==="landscape"?bw:bh,m=+p.margin||0,cW=(W-2*m)*EMU;
 const root=new DOMParser().parseFromString("<body>"+doc.html+"</body>","text/html").body,media=[],rels=[];let pid=1;
 const imgRun=async el=>{try{const {bytes,w,h}=await imgBytes(el.getAttribute("src"));const n=media.length+1;media.push(["word/media/image"+n+".jpg",bytes]);rels.push(`<Relationship Id="rIdImg${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${n}.jpg"/>`);
  const st=el.style.width||"",cw=/%$/.test(st)?parseFloat(st)/100*cW:Math.min(w*9525,cW),cx=Math.round(Math.min(cw,cW)),cy=Math.round(cx*h/w),id=pid++;
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Foto ${id}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="image${n}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdImg${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`}catch(e){return `<w:r><w:t>[foto tidak dapat dimuat]</w:t></w:r>`}};
 const runs=async(node,f)=>{let o="";for(const c of node.childNodes){
  if(c.nodeType===3){const t=c.nodeValue.replace(/\s+/g," ");if(t)o+=`<w:r><w:rPr>${f.b?"<w:b/>":""}${f.i?"<w:i/>":""}${f.s?"<w:strike/>":""}${f.sz?`<w:sz w:val="${f.sz}"/>`:""}${f.u?'<w:u w:val="single"/>':""}</w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;continue}
  if(c.nodeType!==1)continue;const t=c.tagName,g={...f};
  if(t==="BR"){o+="<w:r><w:br/></w:r>";continue}if(t==="IMG"){o+=await imgRun(c);continue}
  if(t==="B"||t==="STRONG")g.b=1;if(t==="I"||t==="EM")g.i=1;if(t==="U")g.u=1;if(t==="S"||t==="STRIKE"||t==="DEL")g.s=1;
  if(c.style){if(/bold|[6-9]00/.test(c.style.fontWeight))g.b=1;if(c.style.fontStyle==="italic")g.i=1;if(/underline/.test(c.style.textDecoration))g.u=1}
  if(["UL","OL","TABLE"].includes(t))continue;
  o+=await runs(c,g)}return o};
 const jc=el=>{const a=(el.style&&el.style.textAlign)||el.getAttribute("align")||"";return({center:"center",right:"right",justify:"both",left:"left"})[a]?`<w:jc w:val="${({center:"center",right:"right",justify:"both",left:"left"})[a]}"/>`:""};
 const para=(inner,ppr="",extra="")=>`<w:p><w:pPr>${ppr}</w:pPr>${extra}${inner}</w:p>`;
 const blocks=async(node,lvl=0)=>{let o="",buf=null;
  const flush=async()=>{if(buf&&buf.childNodes.length){const r=await runs(buf,{});if(r.trim())o+=para(r)}buf=null};
  for(const c of node.childNodes){
   if(c.nodeType===3&&!buf&&!/\S/.test(c.nodeValue))continue;
   if(c.nodeType===3||(c.nodeType===1&&!/^(P|DIV|H[1-6]|UL|OL|TABLE|BLOCKQUOTE|PRE|HR)$/.test(c.tagName))){(buf=buf||document.createElement("div")).appendChild(c.cloneNode(true));continue}
   await flush();const t=c.tagName;
   if(/^H[1-6]$/.test(t)){const sz={H1:40,H2:32,H3:26}[t]||24;o+=para(await runs(c,{b:1,sz}),'<w:keepNext/><w:spacing w:before="200" w:after="80"/>'+jc(c))}
   else if(t==="UL"||t==="OL"){let n=0;for(const li of c.children){if(li.tagName!=="LI")continue;n++;const mk=t==="UL"?"•\u00A0":n+".\u00A0";const sub=[...li.children].filter(x=>/^(UL|OL)$/.test(x.tagName));const lc=li.cloneNode(true);lc.querySelectorAll("ul,ol").forEach(x=>x.remove());
     o+=para(await runs(lc,{}),`<w:ind w:left="${720+lvl*360}" w:hanging="360"/>`,`<w:r><w:t xml:space="preserve">${mk}</w:t></w:r>`);for(const s of sub)o+=await blocks({childNodes:[s]},lvl+1)}}
   else if(t==="TABLE"){const rows=[...c.querySelectorAll("tr")];let tb='<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>'+["top","left","bottom","right","insideH","insideV"].map(s=>`<w:${s} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`).join("")+"</w:tblBorders></w:tblPr>";
     const nc=Math.max(1,...rows.map(r=>r.cells.length));tb+="<w:tblGrid>"+Array.from({length:nc},()=>`<w:gridCol w:w="${Math.round((W-2*m)*TW/nc)}"/>`).join("")+"</w:tblGrid>";
     for(const r of rows){tb+="<w:tr>";for(const cell of r.cells){const inner=await blocks(cell,lvl);tb+=`<w:tc><w:tcPr><w:tcW w:w="${Math.round((W-2*m)*TW/nc)}" w:type="dxa"/></w:tcPr>${inner||"<w:p/>"}</w:tc>`}tb+="</w:tr>"}o+=tb+"</w:tbl><w:p/>"}
   else if(t==="HR")o+=para("",'<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="808080"/></w:pBdr>');
   else if(t==="P"||t==="DIV"||t==="BLOCKQUOTE"||t==="PRE"){
    const hasBlock=[...c.children].some(x=>/^(P|DIV|H[1-6]|UL|OL|TABLE)$/.test(x.tagName));
    if(hasBlock)o+=await blocks(c,lvl);else{const r=await runs(c,{});o+=para(r,(t==="BLOCKQUOTE"?'<w:ind w:left="720"/>':"")+jc(c))}}}
  await flush();return o};
 let body=await blocks(root);if(!body)body="<w:p/>";
 const tw=Math.round(W*TW),th=Math.round(H*TW),mg=Math.round(m*TW);
 const sect=`<w:sectPr><w:pgSz w:w="${tw}" w:h="${th}"${p.orient==="landscape"?' w:orient="landscape"':""}/><w:pgMar w:top="${mg}" w:right="${mg}" w:bottom="${mg}" w:left="${mg}" w:header="${Math.min(mg,708)}" w:footer="${Math.min(mg,708)}" w:gutter="0"/></w:sectPr>`;
 const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
 const XH='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const cr=doc.dibuat||nowIso(),up=doc.diperbarui||nowIso();
 return zip([
  ["[Content_Types].xml",U8(`${XH}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`)],
  ["_rels/.rels",U8(`${XH}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`)],
  ["docProps/core.xml",U8(`${XH}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(doc.judul||"Dokumen")}</dc:title><dc:creator>GA Maju</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date(cr).toISOString().slice(0,19)}Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${new Date(up).toISOString().slice(0,19)}Z</dcterms:modified></cp:coreProperties>`)],
  ["word/_rels/document.xml.rels",U8(`${XH}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join("")}</Relationships>`)],
  ["word/document.xml",U8(`${XH}<w:document ${NS}><w:body>${body}${sect}</w:body></w:document>`)],
  ...media])}
window.GA_buildDocx=buildDocx;
const dlBlob=(n,b)=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
const fname=d=>(d.judul||"dokumen").replace(/[\\\/:*?"<>|]/g,"-").trim()+".docx";
async function exportDocx(doc){const done=busy("Menyusun file .docx…");try{dlBlob(fname(doc),await buildDocx(doc));toast("✔ File .docx diunduh")}catch(e){console.error(e);toast("Gagal membuat .docx")}finally{done()}}

/* ---------- impor .docx ---------- */
const libP={};const lib=u=>libP[u]||(libP[u]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>{delete libP[u];no()};document.head.appendChild(s)}));
async function importDocx(f){const done=busy("Membuka .docx…");try{await lib("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js");
 const r=await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()});drawEditor(newDoc(r.value,f.name.replace(/\.docx$/i,"")));S.dirty=true;toast("✔ Dokumen dibuka — tekan Simpan untuk menyimpan")}catch(e){toast("Gagal membuka .docx")}finally{done()}}

/* ---------- event ---------- */
const byId=id=>list().find(x=>x._id===id);
const openDoc=d=>drawEditor({_id:d._id,judul:d.judul||"",tgl:d.tgl||"",html:d.html||"<p><br></p>",page:Object.assign(DEF(),d.page||{}),dibuat:d.dibuat,diperbarui:d.diperbarui});
document.addEventListener("click",async e=>{
 if(window.pg!=="dok-word")return;const T=e.target;
 if(S.mode==="list"){
  if(T.closest("#dk-new"))return drawEditor(newDoc());
  if(T.closest("#dk-imp"))return $("#dk-impf").click();
  const ed=T.closest("[data-dk-edit]");if(ed){const d=byId(ed.dataset.dkEdit);if(d)openDoc(d);return}
  const dl=T.closest("[data-dk-dl]");if(dl){const d=byId(dl.dataset.dkDl);if(d)exportDocx(d);return}
  const dx=T.closest("[data-dk-del]");if(dx){const d=byId(dx.dataset.dkDel);if(d&&await ask("Hapus dokumen",`Hapus “${d.judul||"Tanpa judul"}”? Tindakan ini tidak dapat dibatalkan.`,"Hapus")){const done=busy("Menghapus…");try{await remove(d._id);toast("✔ Dokumen dihapus");drawList()}catch(x){werr(x)}finally{done()}}return}
  const pg=T.closest("[data-dk-p]");if(pg){S.page+=+pg.dataset.dkP;drawList();return}
  return}
 /* editor */
 if(T.closest("#dk-back"))return leave();
 if(T.closest("#dk-save"))return save();
 if(T.closest("#dk-print"))return printDoc();
 if(T.closest("#dk-docx")){readMeta();return exportDocx(S.doc)}
 if(T.closest("#dk-ia"))return $("#dk-if").click();
 if(T.closest("#dk-ir")){if(!S.sel)return toast("Klik foto di dokumen dulu, lalu tekan Ganti Foto");return $("#dk-ifr").click()}
 if(T.closest("#dk-id")){if(!S.sel)return toast("Klik foto di dokumen dulu, lalu tekan Hapus Foto");if(await ask("Hapus foto","Hapus foto terpilih dari dokumen?","Hapus")){S.sel.remove();S.sel=null;S.dirty=true;toast("✔ Foto dihapus")}return}
 if(T.closest("#dk-zi")){S.zoom=Math.min(3,+(S.zoom+.1).toFixed(2));return applyPage()}
 if(T.closest("#dk-zo")){S.zoom=Math.max(.25,+(S.zoom-.1).toFixed(2));return applyPage()}
 if(T.closest("#dk-z1")){S.zoom=1;return applyPage()}
 if(T.closest("#dk-zf"))return fitZoom();
 const im=T.closest("#dk-ed img");if(im)return selImg(im);
 if(T.closest("#dk-ed"))selImg(null)});
document.addEventListener("mousedown",e=>{if(window.pg==="dok-word"&&e.target.closest&&e.target.closest("[data-cmd]"))e.preventDefault()});
document.addEventListener("click",e=>{const b=window.pg==="dok-word"&&S.mode==="edit"&&e.target.closest&&e.target.closest("[data-cmd]");if(!b)return;restoreRange();document.execCommand(b.dataset.cmd);saveRange();S.dirty=true});
document.addEventListener("selectionchange",()=>{if(window.pg==="dok-word"&&S.mode==="edit")saveRange()});
document.addEventListener("input",e=>{if(window.pg!=="dok-word")return;const T=e.target;
 if(T.id==="dk-q"){S.q=T.value;S.page=1;const p=T.selectionStart;drawList();const i=$("#dk-q");i.focus();i.setSelectionRange(p,p);return}
 if(S.mode!=="edit")return;
 if(T.id==="dk-ed"||T.id==="dk-jd"||T.id==="dk-tg"){S.dirty=true;return}
 if(T.id==="dk-sc"){const v=Math.min(200,Math.max(25,+T.value||100));S.doc.page.scale=v;S.dirty=true;applyPage();return}
 if(T.id==="dk-mgv"){S.doc.page.margin=Math.min(60,Math.max(0,+T.value||0));$("#dk-mg").value=Object.keys(MARG).find(k=>MARG[k]===S.doc.page.margin)||"Kustom";S.dirty=true;applyPage()}});
document.addEventListener("change",async e=>{if(window.pg!=="dok-word")return;const T=e.target;
 if(T.id==="dk-size"){S.size=+T.value;S.page=1;return drawList()}
 if(T.id==="dk-impf"){const f=T.files[0];T.value="";if(f)importDocx(f);return}
 if(S.mode!=="edit")return;
 if(T.id==="dk-if"){const fs=[...T.files];T.value="";return addPhotos(fs)}
 if(T.id==="dk-ifr"){const f=T.files[0];T.value="";if(!f||!S.sel)return;const d=await readImgBig(f);if(d){S.sel.src=d;S.dirty=true;toast("✔ Foto diganti")}return}
 if(T.id==="dk-iw"){if(S.sel&&T.value){S.sel.style.width=T.value+"%";S.sel.style.maxWidth="100%";S.dirty=true}return}
 if(T.id==="dk-blk"){restoreRange();document.execCommand("formatBlock",false,T.value==="p"?"p":T.value);S.dirty=true;return}
 const P=S.doc.page;
 if(T.id==="dk-sz"){P.size=T.value;S.dirty=true;return fitZoom()}
 if(T.id==="dk-or"){P.orient=T.value;S.dirty=true;return fitZoom()}
 if(T.id==="dk-mg"){if(MARG[T.value]!=null){P.margin=MARG[T.value];$("#dk-mgv").value=P.margin}S.dirty=true;return applyPage()}});
document.addEventListener("wheel",e=>{if(window.pg==="dok-word"&&S.mode==="edit"&&(e.ctrlKey||e.metaKey)&&e.target.closest&&e.target.closest("#dk-stage")){e.preventDefault();S.zoom=Math.min(3,Math.max(.25,+(S.zoom+(e.deltaY<0?.1:-.1)).toFixed(2)));applyPage()}},{passive:false});
document.addEventListener("keydown",e=>{if(window.pg!=="dok-word"||S.mode!=="edit")return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();save()}});
addEventListener("beforeunload",e=>{if(S.mode==="edit"&&S.dirty){e.preventDefault();e.returnValue=""}});
addEventListener("resize",()=>{if(window.pg==="dok-word"&&S.mode==="edit"&&S.fit&&innerWidth<720)fitZoom()});

/* ---------- router ---------- */
const _r=window.route;
window.route=()=>{const h=location.hash.slice(1);
 if(h==="dok-word"&&S.mode==="edit"&&S.lastHash==="dok-word"&&window.pg==="dok-word"&&$("#dk-ed"))return; /* sinkron data tidak boleh menimpa editor */
 if(h!=="dok-word"&&S.mode==="edit"&&S.dirty&&S.lastHash==="dok-word"){/* pindah menu dengan perubahan belum disimpan: tetap lanjut, ada peringatan */toast("⚠ Perubahan dokumen belum disimpan")}
 _r();S.lastHash=h;
 if(h==="dok-word"){if(S.mode==="edit"&&!S.doc)S.mode="list";if(S.mode==="edit"){drawEditor(S.doc)}else drawList()}
 else if(S.mode==="edit"){S.mode="list";S.dirty=false}};
const _sn=window.setNet;window.setNet=function(){_sn.apply(this,arguments);if(window.pg==="dok-word"&&S.mode==="list"&&$("#dk-tb"))drawList()};
/* label menu */
if(location.hash==="#dok-word")setTimeout(()=>window.route(),0);
document.querySelectorAll('nav a[data-r="dok-word"]').forEach(a=>{a.innerHTML='<i>📝</i>Dokumen Word'});
})();

