
/* FITUR TAMBAHAN — area baru, kolom PT, peringatan jatuh tempo, editor Word/PDF, ikon SVG.
   Dibungkus IIFE; fungsi yang perlu dipakai modul lain diekspor lewat window (mis. GA_warns). */
(()=>{
const PTS=["Mei","MER","Trenly","Maha"];let PTF="";

/* Area baru */
["Blok C","Medan","Jogja"].forEach(a=>{if(!AREAS.includes(a))AREAS.push(a)});
const ar=M.asuransi.f.find(f=>f[0]==="area");if(ar)ar[2].push("Blok C","Medan","Jogja");
$("#alist").innerHTML=AREAS.map(a=>`<a href="#area-${slug(a)}" data-r="area-${slug(a)}"><i>📍</i>${a}</a>`).join("");

/* Kolom PT / Entitas di semua aset, pengajuan, kasbon */
Object.keys(M).forEach(k=>{if(M[k].f.some(f=>f[0]==="pt"))return;M[k].f.splice(M[k].f[0][0]==="foto"?1:0,0,["pt","PT / Entitas",PTS])});
const _ro=window.rowsOf;window.rowsOf=k=>{let r=_ro(k);if(PTF&&M[k].f.some(f=>f[0]==="pt"))r=r.filter(([x])=>x.pt===PTF);return r};
const _of=window.openForm;window.openForm=(row,i)=>{_of(row,i);if(!row&&PTF){const s=document.querySelector('#mf [data-k="pt"]');if(s)s.value=PTF}};

/* Peringatan <= 3 bulan (KIR, pajak, APAR) */
const dd=t=>Math.ceil((new Date(t)-new Date())/864e5);
const warns=()=>{const o=[],add=(l,t,h)=>{if(!t)return;const d=dd(t);if(d<=90)o.push({l,t,d,h})};
 D.kendaraan.forEach(r=>{add("KIR "+(r.plat||r.tipe||""),r.kir,"#kendaraan");add("Pajak "+(r.plat||r.tipe||""),r.pajak,"#kendaraan")});
 D.apar.forEach(r=>add(`APAR ${r.lantai||""} (${r.jenis||""})`,r.exp,"#apar"));return o.sort((a,b)=>a.d-b.d)};
window.GA_warns=warns;
const _cell=window.cell;window.cell=(k,v,r,t,fm)=>{
 if(k==="pt")return `<span class="badge">${esc(v||"—")}</span>`;
 if((k==="kir"||k==="pajak"||k==="exp")&&v){const d=dd(v);if(d<=90)return `<div class="dl"><b>${fmtD(v)}</b><span class="badge ${d<0?"bad":"warn"}">⚠ ${d<0?"Lewat "+(-d)+" hr":"Proses · "+d+" hr"}</span></div>`}
 return _cell(k,v,r,t,fm)};
setTimeout(()=>{const n=warns().length;if(n)toast(`⚠ ${n} item jatuh tempo ≤ 3 bulan`)},1800);

/* Ubah nama file saat export */
const _sf=window.saveFile;window.saveFile=(name,buf)=>new Promise(res=>{const base=name.replace(/\.xlsx$/i,""),m=document.createElement("div");m.className="modal open";m.setAttribute("role","dialog");
 m.innerHTML=`<div class="card box"><h3>Simpan File Excel</h3><label for="sfn">Nama file</label><input id="sfn" value="${esc(base)}" autocomplete="off"><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px"><button class="btn ghost" data-x="0">Batal</button><button class="btn" data-x="1">Unduh</button></div></div>`;
 document.body.appendChild(m);const i=m.querySelector("#sfn");i.focus();i.select();
 const go=ok=>{const n=(i.value.trim()||base||"data").replace(/[\\\/:*?"<>|]/g,"-").replace(/\.xlsx$/i,"");m.remove();if(ok)_sf(n+".xlsx",buf);res()};
 m.onclick=e=>{const b=e.target.closest("[data-x]");if(b)go(b.dataset.x==="1")};i.onkeydown=e=>{if(e.key==="Enter")go(true);if(e.key==="Escape")go(false)}});

/* Dropdown filter PT di bar atas */
const sel=document.createElement("select");sel.id="ptf";sel.setAttribute("aria-label","Filter PT / Entitas");
sel.innerHTML='<option value="">Semua PT</option>'+PTS.map(p=>`<option>${p}</option>`).join("");
document.querySelector(".xl").prepend(sel);sel.onchange=()=>{PTF=sel.value;route()};

/* Sidebar: grup baru */
const mk=(title,links,before)=>{const g=document.createElement("div");g.className="grp tg";g.innerHTML=title+" <span>▾</span>";const w=document.createElement("div");w.className="alist";w.innerHTML=links;before.before(g,w);g.onclick=()=>{w.classList.toggle("off");g.classList.toggle("off")}};
const bf=[...document.querySelectorAll("nav .grp")].find(g=>/Menu Kustom/.test(g.textContent));
mk("Entitas / PT",PTS.map(p=>`<a href="#" data-pt="${p}" data-r="pt-${slug(p)}"><i>🏢</i>${p}</a>`).join("")+`<a href="#" data-pt="" data-r="pt-all"><i>🌐</i>Semua PT</a>`,bf);
mk("Dokumen",`<a href="#dok-word" data-r="dok-word"><i>📝</i>Edit Word</a><a href="#dok-pdf" data-r="dok-pdf"><i>📕</i>Edit PDF</a>`,bf);
document.querySelectorAll("nav a[data-pt]").forEach(a=>a.onclick=e=>{e.preventDefault();PTF=a.dataset.pt;sel.value=PTF;location.hash==="#kendaraan"?route():location.hash="#kendaraan"});

/* Accordion: hanya satu grup terbuka */
const GR=()=>[...document.querySelectorAll("nav .grp.tg")];
GR().forEach(g=>{g.classList.add("off");g.nextElementSibling.classList.add("off");
 g.addEventListener("click",()=>{if(g.classList.contains("off"))return;GR().forEach(o=>{if(o!==g){o.classList.add("off");o.nextElementSibling.classList.add("off")}})})});
const openG=a=>{const w=a&&a.closest(".alist");if(!w)return;GR().forEach(o=>{const x=o.nextElementSibling===w;o.classList.toggle("off",!x);o.nextElementSibling.classList.toggle("off",!x)})};

/* Sidebar bisa diciutkan (desktop) + scrim (mobile) */
const cb=document.createElement("button");cb.id="coll";cb.title="Ciutkan menu";cb.setAttribute("aria-label","Ciutkan atau lebarkan menu");cb.innerHTML='<svg class="ic-svg" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>';document.body.appendChild(cb);
cb.onclick=()=>{const m=document.body.classList.toggle("mini");try{localStorage.setItem("ga_mini",m?"1":"")}catch(e){}};
try{if(localStorage.getItem("ga_mini"))document.body.classList.add("mini")}catch(e){}
const sc2=document.createElement("div");sc2.id="scrim";document.body.appendChild(sc2);sc2.onclick=()=>$("#side").classList.remove("open");

/* Word & PDF */
const libs={},lib=u=>libs[u]||(libs[u]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no();document.head.appendChild(s)}));
const dl=(n,b)=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove()};
function docView(h){
 const v=$("#view");v.classList.remove("view");void v.offsetWidth;v.classList.add("view");$("#side").classList.remove("open");
 document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.r===h));openG(document.querySelector("nav a.on"));
 ["#addBtn","#imBtn","#tpBtn","#exBtn","#cmBtn"].forEach(s=>$(s).style.display="none");window.cur="";window.pg=h;
 if(h==="dok-word"){$("#title").textContent="Edit Word";$("#subt").textContent="Buka .docx, edit, lalu simpan";
  v.innerHTML=`<div class="card"><div class="xl"><button class="btn ghost" id="wo">📂 Buka .docx</button><input type="file" id="wf" accept=".docx" hidden>${[["bold","<b>B</b>","Tebal"],["italic","<i>I</i>","Miring"],["underline","<u>U</u>","Garis bawah"],["insertUnorderedList","• Daftar","Daftar poin"],["undo","↶","Urungkan"]].map(([c,l,t])=>`<button class="chip" data-cmd="${c}" aria-label="${t}">${l}</button>`).join("")}<button class="btn" id="ws">⬇ Simpan</button></div><div class="wed" id="wed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Editor dokumen"><p>Ketik di sini atau buka file .docx…</p></div></div>`;
  const ed=$("#wed");v.querySelectorAll("[data-cmd]").forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>document.execCommand(b.dataset.cmd)});
  $("#wo").onclick=()=>$("#wf").click();
  $("#wf").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{await lib("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js");ed.innerHTML=(await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()})).value;toast("✔ Dokumen dibuka")}catch(x){toast("Gagal membuka .docx")}};
  $("#ws").onclick=()=>{const n=prompt("Nama file:","dokumen");if(n===null)return;dl((n.trim()||"dokumen")+".doc",new Blob(["<html><head><meta charset='utf-8'></head><body>"+ed.innerHTML+"</body></html>"],{type:"application/msword"}))};
 }else{$("#title").textContent="Edit PDF";$("#subt").textContent="Tambah teks, hapus halaman, gabung PDF";
  v.innerHTML=`<div class="card"><div class="xl"><button class="btn ghost" id="po">📂 Buka PDF</button><button class="btn ghost" id="pm">➕ Gabung PDF</button><button class="btn" id="ps">⬇ Simpan</button><input type="file" id="pf" accept=".pdf" hidden><input type="file" id="pf2" accept=".pdf" hidden></div><div class="sub-t" id="pi" role="status">Belum ada PDF</div>
  <div class="pfg"><div><label>Halaman</label><input id="pg" type="number" value="1" min="1"></div><div><label>Teks</label><input id="pt"></div><div><label>X</label><input id="px" type="number" value="50"></div><div><label>Y (dari bawah)</label><input id="py" type="number" value="50"></div><div><label>Ukuran</label><input id="pz" type="number" value="14"></div></div>
  <div class="xl" style="margin-top:10px"><button class="btn" id="pa">✍ Tambah Teks</button><button class="btn ghost" id="pd">🗑 Hapus Halaman</button></div><iframe id="pfr" title="Pratinjau PDF"></iframe></div>`;
  let pdf=null,url="";const need=()=>pdf||(toast("Buka PDF dulu"),false);
  const prev=async()=>{const b=await pdf.save();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([b],{type:"application/pdf"}));$("#pfr").src=url;$("#pi").textContent=pdf.getPageCount()+" halaman"};
  const L=async()=>{await lib("https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js")};
  $("#po").onclick=()=>$("#pf").click();$("#pm").onclick=()=>need()&&$("#pf2").click();
  $("#pf").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{await L();pdf=await PDFLib.PDFDocument.load(await f.arrayBuffer());prev()}catch(x){toast("PDF tidak bisa dibuka")}};
  $("#pf2").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{const o=await PDFLib.PDFDocument.load(await f.arrayBuffer());(await pdf.copyPages(o,o.getPageIndices())).forEach(p=>pdf.addPage(p));prev();toast("✔ PDF digabung")}catch(x){toast("Gagal menggabung")}};
  $("#pa").onclick=async()=>{if(!need())return;const n=+$("#pg").value;if(n<1||n>pdf.getPageCount())return toast("Halaman tidak valid");const t=$("#pt").value;if(!t)return toast("Isi teks");pdf.getPage(n-1).drawText(t,{x:+$("#px").value,y:+$("#py").value,size:+$("#pz").value||14,font:await pdf.embedFont(PDFLib.StandardFonts.Helvetica)});prev()};
  $("#pd").onclick=()=>{if(!need())return;const n=+$("#pg").value;if(pdf.getPageCount()<2)return toast("Minimal 1 halaman");if(n<1||n>pdf.getPageCount())return toast("Halaman tidak valid");pdf.removePage(n-1);prev()};
  $("#ps").onclick=async()=>{if(!need())return;const n=prompt("Nama file:","dokumen");if(n===null)return;dl((n.trim()||"dokumen")+".pdf",new Blob([await pdf.save()],{type:"application/pdf"}))};
 }}
const _route=window.route;
window.route=()=>{const h=location.hash.slice(1);if(h==="dok-word"||h==="dok-pdf")return docView(h);
 _route();document.querySelectorAll("nav a[data-pt]").forEach(a=>a.classList.toggle("on",a.dataset.pt===PTF&&PTF!==""));sel.value=PTF;openG(document.querySelector("nav a.on"))};

/* Ikon SVG garis menggantikan emoji (dibaca otomatis lewat MutationObserver) */
const IC={"🏷":'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1"/>',"🔌":'<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"/>',"📅":'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',"👁":'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',"📷":'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',"🪐":'<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
"🚗":'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
"🔧":'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>',
"🧯":'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
"🛡":'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
"💻":'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>',
"📦":'<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
"📍":'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
"💸":'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
"🧾":'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
"🚀":'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
"📊":'<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
"📑":'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/>',
"📕":'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
"🏢":'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
"🌐":'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
"⎋":'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
"📂":'<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
"⬇":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
"⬆":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
"＋":'<path d="M5 12h14"/><path d="M12 5v14"/>',
"✎":'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
"✕":'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
"🗑":'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
"⚠":'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
"✔":'<path d="M20 6 9 17l-5-5"/>',
"⚙":'<circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
"🔒":'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
"🔄":'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
"⏳":'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
"🛒":'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
"☰":'<path d="M4 6h16M4 12h16M4 18h16"/>'};
[["🚘","🚗"],["📝","📑"],["📄","📑"],["➕","＋"],["✍","✎"],["🌌","🌠"]].forEach(([a,b])=>{if(IC[b])IC[a]=IC[b]});
IC["🌠"]='<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>';
IC["🛰"]='<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>';
IC["🛠"]='<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>';
const rs=Object.keys(IC).join("|"),rt=new RegExp(rs),rg=new RegExp("("+rs+")\\uFE0F?","g");
const svgI=p=>`<svg class="ic-svg" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
function modern(){const L=[],tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>rt.test(n.data)&&n.parentElement&&!n.parentElement.closest("script,style,option,textarea,title,.wed,.bn-q")?1:3});
 while(tw.nextNode())L.push(tw.currentNode);
 L.forEach(n=>{const t=document.createElement("template");t.innerHTML=n.data.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])).replace(rg,(m,k)=>svgI(IC[k]));n.replaceWith(t.content)})}
let mb=false;new MutationObserver(()=>{if(mb)return;mb=true;setTimeout(()=>requestAnimationFrame(()=>{modern();mb=false}),90)}).observe(document.body,{childList:true,subtree:true,characterData:true});
modern();
})();

