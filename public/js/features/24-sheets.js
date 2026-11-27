
/* LEMBAR KERJA (SHEET TAB) — tab ala Excel per Area + Modul.
   - Setiap tab = satu "sheet" milik modul tertentu (opsional di area tertentu).
   - Tambah (+), ganti nama (dobel-klik / F2 / ikon pensil), hapus (ikon silang / Delete).
   - Baris data menyimpan field `sh` (id sheet). Tab "Semua" menampilkan semua baris.
   - Import Excel: dialog tujuan Area / Sheet / Nama sumber sebelum memilih worksheet.
   - Definisi sheet: online -> koleksi "lembar" di API; mode lokal -> localStorage. */
(()=>{
"use strict";
const $=s=>document.querySelector(s);
const LSK="ga_lembar";
const lsGet=()=>{try{return JSON.parse(localStorage.getItem(LSK)||"[]")}catch(e){return[]}};
let LOCAL=lsGet();
const lsSet=()=>{try{localStorage.setItem(LSK,JSON.stringify(LOCAL))}catch(e){toast("Penyimpanan browser penuh")}};
D.lembar=D.lembar||[];
const online=()=>(typeof ONLINE!=="undefined"&&ONLINE)||(typeof VER!=="undefined"&&VER!=="0");
const defs=()=>online()?(D.lembar||[]):LOCAL;
const GL="αβγδεζηθικλμνξπρστφχψω";
const newSid=()=>"λ"+Array.from({length:7},()=>GL[Math.floor(Math.random()*GL.length)]).join("");
const strip=o=>{const r={};Object.keys(o).forEach(k=>{if(k[0]!=="_")r[k]=o[k]});return r};
const busy=l=>(window.GA_busy?GA_busy(l):()=>{});
const isData=()=>!!(window.cur&&M[window.cur]);
const area=()=>AR||"";
const hasArea=k=>!!(M[k]&&M[k].f.some(f=>f[0]==="area"));
const scopeKey=()=>window.cur+"|"+area();
const SEL={};let EDIT="",IMP=null;
const vis=()=>{const k=window.cur,a=area();return defs().filter(d=>d.mod===k&&(!a||(d.area||"")===a))};
const act=()=>{const id=SEL[scopeKey()]||"";return id&&vis().some(d=>d.sid===id)?id:""};

/* ---------- validasi nama (aturan mirip Excel) ---------- */
function nameErr(v,mod,ar,except){
 if(!v)return"Nama sheet tidak boleh kosong";
 if(v.length>31)return"Nama sheet maksimal 31 karakter";
 if(/[\\\/?*\[\]:]/.test(v))return"Nama sheet tidak boleh memuat \\ / ? * [ ] :";
 if(defs().some(d=>d.mod===mod&&(d.area||"")===(ar||"")&&d.sid!==except&&String(d.name).toLowerCase()===v.toLowerCase()))return"Nama sheet sudah ada di area & modul ini";
 return""}

/* ---------- penyimpanan definisi ---------- */
async function createDef(o,quiet){
 if(online()){lastOwn=Date.now();await api("/data",{method:"POST",body:JSON.stringify({c:"lembar",rows:[o]})});if(!quiet)await pull(true,true)}
 else{LOCAL.push(o);lsSet();if(!quiet)route()}}
async function updDef(d,patch){
 const done=busy("Menyimpan…");
 try{
  if(online()&&d._id){lastOwn=Date.now();await api(`/data?c=lembar&id=${d._id}`,{method:"PUT",body:JSON.stringify({row:{...strip(d),...patch}})});await pull(true,true)}
  else{Object.assign(d,patch);lsSet();route()}
  toast("✔ Sheet diganti nama")
 }catch(e){werr(e)}finally{done()}}
async function delDef(d,withData){
 const rows=(D[d.mod]||[]).filter(r=>r.sh===d.sid),done=busy("Menghapus sheet…");
 try{
  if(online()){lastOwn=Date.now();
   for(const r of rows){if(!r._id)continue;
    if(withData)await api(`/data?c=${d.mod}&id=${r._id}`,{method:"DELETE"});
    else await api(`/data?c=${d.mod}&id=${r._id}`,{method:"PUT",body:JSON.stringify({row:{...strip(r),sh:""}})})}
   if(d._id)await api(`/data?c=lembar&id=${d._id}`,{method:"DELETE"});
   await pull(true,true)}
  else{
   if(withData)D[d.mod]=(D[d.mod]||[]).filter(r=>r.sh!==d.sid);else rows.forEach(r=>{r.sh=""});
   LOCAL=LOCAL.filter(x=>x.sid!==d.sid);lsSet();route()}
  Object.keys(SEL).forEach(k=>{if(SEL[k]===d.sid)delete SEL[k]});
  toast(withData?`✔ Sheet dan ${rows.length} baris dihapus`:"✔ Sheet dihapus, data dipindah ke “Semua”");draw()
 }catch(e){werr(e)}finally{done()}}
async function ensureDef(k,ar,name,src){
 const key=k+"|"+ar+"|"+name.toLowerCase();
 if(IMP.cache.has(key))return IMP.cache.get(key);
 const d=defs().find(x=>x.mod===k&&(x.area||"")===ar&&String(x.name).toLowerCase()===name.toLowerCase());
 let sid=d?d.sid:null;
 if(!sid){sid=newSid();await createDef({sid,mod:k,area:ar,name,src:src||""},true)}
 IMP.cache.set(key,sid);return sid}

/* ---------- dialog kecil ---------- */
function modal(html){
 const m=document.createElement("div");m.className="modal open";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");
 m.innerHTML=`<div class="card box">${html}</div>`;document.body.appendChild(m);
 m.close=()=>{m.remove()};
 m.addEventListener("click",e=>{if(e.target===m)m.close()});
 m.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();m.close()}});
 setTimeout(()=>{const f=m.querySelector("input:not([readonly]),select,button");if(f)f.focus()},40);return m}
const areaOpts=(sel)=>`<option value="">Semua area / ikuti file</option>`+AREAS.map(a=>`<option${a===sel?" selected":""}>${esc(a)}</option>`).join("");
const sumHTML=(ar,mod,sh)=>`<b>Area:</b> ${esc(ar||"Semua area")} <i>›</i> <b>Modul:</b> ${esc(mod)} <i>›</i> <b>Sheet:</b> ${esc(sh||"—")}`;

/* ---------- tambah sheet ---------- */
function addDlg(){
 const k=window.cur,hA=hasArea(k),n=vis().length+1,ar0=area();
 const m=modal(`<h3>Tambah Sheet</h3><div class="sh-sum" id="shsum" role="status" aria-live="polite"></div>
 <label for="shn">Nama sheet</label><input id="shn" maxlength="31" value="Sheet ${n}" autocomplete="off">
 ${hA?`<label for="sha">Area</label>${ar0?`<input id="sha" value="${esc(ar0)}" readonly>`:`<select id="sha">${areaOpts("")}</select>`}`:""}
 <label for="shs">Sumber / nama berkas (opsional)</label><input id="shs" maxlength="120" autocomplete="off" placeholder="mis. data-armada-2026.xlsx">
 <div class="derr" id="sherr" role="alert"></div>
 <div class="dact"><button class="btn ghost" type="button" data-x="0">Batal</button><button class="btn pri" type="button" data-x="1">Buat Sheet</button></div>`);
 const sum=()=>{m.querySelector("#shsum").innerHTML=sumHTML(hA?m.querySelector("#sha").value:"",M[k].t,m.querySelector("#shn").value.trim())};
 sum();m.addEventListener("input",sum);m.addEventListener("change",sum);
 const go=async()=>{
  const v=m.querySelector("#shn").value.trim(),ar=hA?m.querySelector("#sha").value:"",err=nameErr(v,k,ar,"");
  if(err){m.querySelector("#sherr").textContent=err;return}
  const sid=newSid(),src=m.querySelector("#shs").value.trim(),done=busy("Membuat sheet…");
  try{SEL[scopeKey()]=sid;m.close();await createDef({sid,mod:k,area:ar,name:v,src});toast("✔ Sheet “"+v+"” dibuat")}
  catch(e){delete SEL[scopeKey()];werr(e)}finally{done()}};
 m.addEventListener("click",e=>{const b=e.target.closest("[data-x]");if(!b)return;if(b.dataset.x==="1")go();else m.close()});
 m.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();go()}})}

/* ---------- hapus sheet ---------- */
function delDlg(d){
 const n=(D[d.mod]||[]).filter(r=>r.sh===d.sid).length;
 const m=modal(`<h3>Hapus sheet “${esc(d.name)}”?</h3>
 <div class="sh-sum">${sumHTML(d.area,(M[d.mod]||{}).t||d.mod,d.name)}</div>
 <p style="margin:10px 0 0;font-size:14px">Sheet ini berisi <b>${n}</b> baris data. Pilih tindakan:</p>
 <div class="sh-dl"><button class="btn" type="button" data-x="keep">Hapus tab saja (data dipindah ke “Semua”)</button><button class="btn dangerfill" type="button" data-x="all">Hapus tab + ${n} baris datanya</button><button class="btn ghost" type="button" data-x="no">Batal</button></div>`);
 m.addEventListener("click",e=>{const b=e.target.closest("[data-x]");if(!b)return;const x=b.dataset.x;m.close();if(x==="keep")delDef(d,false);else if(x==="all")delDef(d,true)})}

/* ---------- ganti nama inline ---------- */
function startEdit(sid){if(!sid)return;EDIT=sid;draw()}
function endEdit(commit){
 const inp=$("#sh-in");if(!EDIT||!inp)return;
 const sid=EDIT,v=inp.value.trim();EDIT="";
 const d=defs().find(x=>x.sid===sid);
 if(commit&&d&&v!==d.name){const err=nameErr(v,d.mod,d.area||"",sid);if(err){toast(err);draw();return}updDef(d,{name:v})}
 else draw()}

/* ---------- bar tab ---------- */
function ensureBar(){let b=$("#shbar");if(!b){b=document.createElement("div");b.id="shbar";b.setAttribute("role","region");b.setAttribute("aria-label","Lembar kerja (sheet)");b.hidden=true;$("#view").after(b)}return b}
function draw(){
 const bar=ensureBar();
 if(!isData()){bar.hidden=true;return}
 bar.hidden=false;
 const k=window.cur,a=area(),ds=vis(),sel=act(),rows=D[k]||[],hadFocus=bar.contains(document.activeElement);
 const cnt=id=>rows.filter(r=>r.sh===id&&(!AF||r.area===AF)).length;
 const old=$("#shtabs"),sl=old?old.scrollLeft:0,cd=sel?ds.find(d=>d.sid===sel):null;
 const tab=d=>{
  const on=d.sid===sel;
  if(EDIT===d.sid)return `<div class="sh-t on"><input class="sh-in" id="sh-in" value="${esc(d.name)}" maxlength="31" autocomplete="off" aria-label="Nama sheet"></div>`;
  const tt=`Area: ${d.area||"Semua"} · Modul: ${M[k].t} · Sheet: ${d.name}${d.src?" · Sumber: "+d.src:""}`;
  return `<div class="sh-t${on?" on":""}"><button type="button" class="sh-b" role="tab" data-sid="${esc(d.sid)}" aria-selected="${on}" tabindex="${on?0:-1}" title="${esc(tt)}">${esc(d.name)}${!a&&d.area?`<em>${esc(d.area)}</em>`:""}<small>${cnt(d.sid)}</small></button>${on?`<button type="button" class="sh-x" data-shren aria-label="Ganti nama sheet ${esc(d.name)}" title="Ganti nama (F2)">✎</button><button type="button" class="sh-x dg" data-shdel aria-label="Hapus sheet ${esc(d.name)}" title="Hapus sheet (Delete)">✕</button>`:""}</div>`};
 bar.innerHTML=`<span class="sh-loc">${sumHTML(a,M[k].t,cd?cd.name:"Semua data")}</span>
 <button type="button" class="sh-nav" data-shscroll="-1" aria-label="Geser tab ke kiri">‹</button>
 <div class="sh-tabs" id="shtabs" role="tablist" aria-label="Daftar sheet"><div class="sh-t${sel?"":" on"}"><button type="button" class="sh-b" role="tab" data-sid="" aria-selected="${!sel}" tabindex="${sel?-1:0}" title="Semua data pada modul ini">Semua<small>${window.rowsOf(k).length}</small></button></div>${ds.map(tab).join("")}</div>
 <button type="button" class="sh-nav" data-shscroll="1" aria-label="Geser tab ke kanan">›</button>
 <button type="button" class="sh-add" id="shadd" title="Tambah sheet baru" aria-label="Tambah sheet baru">＋</button>`;
 const tabs=$("#shtabs");tabs.scrollLeft=sl;
 if(EDIT){const i=$("#sh-in");if(i){i.focus();i.select()}}
 else{const s=tabs.querySelector('[aria-selected="true"]');if(s){if(hadFocus)s.focus({preventScroll:true});s.scrollIntoView({inline:"nearest",block:"nearest"})}}}

/* ---------- event ---------- */
function pick(sid){SEL[scopeKey()]=sid;route()}
document.addEventListener("click",e=>{
 const T=e.target;if(!T.closest)return;
 const b=T.closest("#shbar .sh-b");if(b){pick(b.dataset.sid);return}
 const r=T.closest("[data-shren]");if(r){startEdit(act());return}
 const x=T.closest("[data-shdel]");if(x){const d=defs().find(v=>v.sid===act());if(d)delDlg(d);return}
 if(T.closest("#shadd")){addDlg();return}
 const sc=T.closest("[data-shscroll]");if(sc){const t=$("#shtabs");if(t)t.scrollBy({left:+sc.dataset.shscroll*180,behavior:"smooth"})}});
document.addEventListener("dblclick",e=>{const b=e.target.closest&&e.target.closest("#shbar .sh-b");if(b&&b.dataset.sid){pick(b.dataset.sid);setTimeout(()=>startEdit(b.dataset.sid),0)}});
document.addEventListener("keydown",e=>{
 const T=e.target;if(!T.closest)return;
 if(T.id==="sh-in"){if(e.key==="Enter"){e.preventDefault();endEdit(true)}else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();endEdit(false)}return}
 const b=T.closest("#shbar .sh-b");if(!b)return;
 if(e.key==="F2"&&b.dataset.sid){e.preventDefault();startEdit(b.dataset.sid);return}
 if(e.key==="Delete"&&b.dataset.sid){e.preventDefault();const d=defs().find(v=>v.sid===b.dataset.sid);if(d)delDlg(d);return}
 if(e.key==="ArrowRight"||e.key==="ArrowLeft"){const L=[...document.querySelectorAll("#shbar .sh-b")],i=L.indexOf(b),n=L[i+(e.key==="ArrowRight"?1:-1)];if(n){e.preventDefault();n.click()}}});
document.addEventListener("focusout",e=>{if(e.target.id==="sh-in")setTimeout(()=>endEdit(true),0)});

/* ---------- filter baris per sheet ---------- */
const _pf=window.passF;
window.passF=(key,r)=>{const a=window.cur===key?act():"";if(a&&r.sh!==a)return false;return _pf(key,r)};

/* ---------- baris baru ikut sheet aktif ---------- */
const _add=window.addRow;
window.addRow=(k,o)=>{if(o&&o.sh===undefined&&k===window.cur){const a=act();if(a)o.sh=a}return _add(k,o)};

/* ---------- form: pilihan sheet untuk tambah / pindah baris ---------- */
const _of=window.openForm;
window.openForm=(row,i)=>{
 _of(row,i);
 if(!isData())return;const ds=vis();if(!ds.length&&!(row&&row.sh))return;
 const sel=row?(row.sh||""):act(),a=area();
 let h=`<label for="fsh">Sheet (tab)</label><select id="fsh" data-k="sh"><option value="">(Semua / tanpa sheet)</option>${ds.map(d=>`<option value="${esc(d.sid)}"${d.sid===sel?" selected":""}>${esc(d.name)}${!a&&d.area?" · "+esc(d.area):""}</option>`).join("")}`;
 if(row&&row.sh&&!ds.some(d=>d.sid===row.sh)){const o=defs().find(d=>d.sid===row.sh);h+=`<option value="${esc(row.sh)}" selected>${esc(o?o.name:"(sheet lain)")}</option>`}
 $("#mf").insertAdjacentHTML("beforeend",h+"</select>")};

/* ---------- import Excel: tujuan Area / Sheet / Nama ---------- */
const orig=$("#xf").onchange;
function importDlg(f){
 const k=window.cur,hA=hasArea(k),base=f.name.replace(/\.[^.]+$/,"").slice(0,31),ex=defs().filter(d=>d.mod===k);
 const m=modal(`<h3>Tujuan Import Excel</h3>
 <p class="sub-t" style="margin:4px 0 0">Tentukan lebih dulu file ini masuk ke mana. Setelah ini kamu memilih worksheet di dalam file.</p>
 <div class="sh-sum" id="shsum" role="status" aria-live="polite"></div>
 <label for="ia">Area tujuan</label>${hA?`<select id="ia">${areaOpts(area())}</select>`:`<input id="ia" value="Modul ini tidak memakai area" readonly>`}
 <label for="in">Nama sheet (tab)</label><input id="in" list="in-l" maxlength="31" value="${esc(base)}" autocomplete="off" placeholder="kosongkan = masuk ke “Semua”"><datalist id="in-l">${[...new Set(ex.map(d=>d.name))].map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
 <label for="is">Nama berkas sumber</label><input id="is" maxlength="120" value="${esc(f.name)}" autocomplete="off">
 <div class="derr" id="sherr" role="alert"></div>
 <div class="dact"><button class="btn ghost" type="button" data-x="0">Batal</button><button class="btn pri" type="button" data-x="1">Lanjut pilih worksheet</button></div>`);
 const sum=()=>{m.querySelector("#shsum").innerHTML=sumHTML(hA?m.querySelector("#ia").value:"",M[k].t,m.querySelector("#in").value.trim()||"Semua data")};
 sum();m.addEventListener("input",sum);m.addEventListener("change",sum);
 const go=()=>{
  const ar=hA?m.querySelector("#ia").value:"",nm=m.querySelector("#in").value.trim(),src=m.querySelector("#is").value.trim();
  if(nm&&(/[\\\/?*\[\]:]/.test(nm)||nm.length>31)){m.querySelector("#sherr").textContent="Nama sheet maksimal 31 karakter dan tidak boleh memuat \\ / ? * [ ] :";return}
  IMP={area:ar,name:nm,src,cache:new Map(),t:Date.now()};m.close();
  orig({target:{files:[f],value:""}})};
 m.addEventListener("click",e=>{const b=e.target.closest("[data-x]");if(!b)return;if(b.dataset.x==="1")go();else m.close()});
 m.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();go()}})}
$("#xf").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;if(!isData())return orig({target:{files:[f],value:""}});importDlg(f)};
const _many=window.addMany;
window.addMany=async(k,rows)=>{
 const T=IMP&&Date.now()-IMP.t<9e5?IMP:null;
 if(T&&M[k]){
  const hA=hasArea(k),ar=hA?(T.area||""):"";
  if(ar)rows.forEach(o=>{o.area=ar});
  if(T.name){const da=ar||(hA&&k===window.cur?area():""),sid=await ensureDef(k,da,T.name,T.src);rows.forEach(o=>{o.sh=sid})}}
 return _many(k,rows)};
const _t=window.toast;
window.toast=m=>{if(IMP&&!/Membaca/.test(String(m))&&/diimpor|Import gagal|^0 baris|dibatalkan|Tidak ada sheet|tidak bisa dibaca|kosong/i.test(String(m)))IMP=null;return _t(m)};

/* ---------- router ---------- */
const _r=window.route;
window.route=()=>{_r();draw()};
draw();
})();

