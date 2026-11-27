
/* RENDER — sel tabel, filter, rekap, dan router berbasis hash (#kendaraan, #area-bandung, ...) */
const photos=v=>v?String(v).split("|").filter(x=>x.startsWith("data:")||x.startsWith("/api/photo/")||/^https?:/.test(x)):[];let GAL=[];
function cell(k,v,r,t,fm){
 if(k==="jplat")return v?`<span class="badge ${({Merah:"bad",Kuning:"warn",Hijau:"ok"})[v]||""}">${({Merah:"🔴",Kuning:"🟡",Hijau:"🟢",Hitam:"⚫"})[v]||""} ${esc(v)}</span>`:"—";
 if(k==="area")return v?`<span class="badge">${esc(v)}</span>`:"—";
 /* Foto: lazy + async decode + ukuran tetap => tidak ada layout shift */
 if(k==="foto"){const a=photos(v);if(!a.length)return '<span class="noimg">—</span>';const g=GAL.push(a)-1;return `<div class="thw"><img class="th" data-g="${g}" src="${a[0]}" alt="Foto, tekan untuk memperbesar" width="46" height="46" loading="lazy" decoding="async">${a.length>1?`<b class="thn">${a.length}</b>`:""}</div>`}
 if(k==="link"||k==="pdf"){const u=/^https?:\/\//i.test(v||"")?v.replace(/"/g,"%22"):"";return u?`<a class="lnk" href="${u}" target="_blank" rel="noopener noreferrer">${k==="pdf"?"📄 Buka PDF":"🛒 Buka"} ↗</a>`:'<span class="noimg">—</span>'}
 if(k==="exp"&&v){const dy=Math.ceil((new Date(v)-new Date())/864e5);return `<span class="badge ${dy<0?"bad":dy<=30?"warn":"ok"}">${fmtD(v)}${dy<0?" · Expired":""}</span>`}
 if(k==="status"||k==="kondisi"||k==="milik")return `<span class="badge ${sc(v)}">${esc(v)}</span>`;
 if(k==="umur"&&(v===undefined||v===null||v==="")&&r&&r.tahun)return String(Math.max(0,new Date().getFullYear()-Number(r.tahun)));
 if(t==="number"&&(v===undefined||v===null||v===""))return "—";
 if(fm==="rp")return rp(v);
 if(k==="selisih"){const n=Number(v||0);return `<span style="color:var(--${n<0?"bad":n>0?"ok":"mut"})">${rp(n)}</span>`}
 if(MONEY.includes(k))return rp(v);
 if(t==="date")return v?fmtD(v):"—";
 if(t==="number"&&!NOFMT.includes(k))return Number(v||0).toLocaleString("id-ID");
 if(k==="prog")return `<div class="bar" role="progressbar" aria-valuenow="${esc(v)}" aria-valuemin="0" aria-valuemax="100"><i data-w="${esc(v)}"></i></div><small>${esc(v)}%</small>`;
 return esc(v);
}
let FL={},lastCur="",FC="";
function rowsOf(key){
 const m=M[key],hasA=m.f.some(f=>f[0]==="area");
 let rows=D[key].map((r,i)=>[r,i]);
 if(hasA&&AF)rows=rows.filter(([r])=>r.area===AF);
 return rows}
function passF(key,r){
 for(const [k,l,t] of M[key].f){
  if(t==="img")continue;
  const f=FL[key+"|"+k];if(!f)continue;const v=r[k];
  if(t==="date"){if(f.a&&!(v&&v>=f.a))return false;if(f.b&&!(v&&v<=f.b))return false}
  else if(t==="number"){const n=Number(v||0);if(f.a!==""&&f.a!=null&&n<Number(f.a))return false;if(f.b!==""&&f.b!=null&&n>Number(f.b))return false}
  else if(Array.isArray(t)){if(f.v&&v!==f.v)return false}
  else if(f.v&&!String(v??"").toLowerCase().includes(f.v.toLowerCase()))return false}
 return true}
function bodyHTML(key,anim){
 GAL=[];const m=M[key],all=rowsOf(key),rows=all.filter(([r])=>passF(key,r));
 FC=rows.length===all.length?all.length+" data":`${rows.length} dari ${all.length} data`;
 if(!rows.length)return `<tr><td class="fempty" colspan="${m.f.length+1}">Tidak ada data yang cocok dengan filter</td></tr>`;
 return rows.map(([r,i],n)=>`<tr style="${anim?"animation-delay:"+Math.min(n,15)*40+"ms":"animation:none"}">${m.f.map(f=>`<td>${cell(f[0],r[f[0]],r,f[2],f[3])}</td>`).join("")}<td class="act"><button class="ed" data-i="${i}" title="Ubah">✎</button><button class="del" data-i="${i}" title="Hapus">✕</button></td></tr>`).join("")}
function filt(key,[k,l,t]){
 if(t==="img")return "";
 const f=FL[key+"|"+k]||{},e=x=>String(x??"").replace(/"/g,"&quot;");
 if(t==="date"||t==="number"){const d=t==="date";return `<div class="rng"><input class="fi" type="${t}" data-fk="${k}" data-fp="a" value="${e(f.a)}" ${d?"":'placeholder="min"'} title="${d?"Dari tanggal":"Minimum"}"><input class="fi" type="${t}" data-fk="${k}" data-fp="b" value="${e(f.b)}" ${d?"":'placeholder="maks"'} title="${d?"Sampai tanggal":"Maksimum"}"></div>`}
 if(Array.isArray(t))return `<select class="fi" data-fk="${k}" data-fp="v"><option value="">Semua</option>${t.map(o=>`<option${f.v===o?" selected":""}>${o}</option>`).join("")}</select>`;
 return `<input class="fi" data-fk="${k}" data-fp="v" value="${e(f.v)}" placeholder="Cari…">`}
function table(key){
 const m=M[key];
 if(!rowsOf(key).length)return `<div class="card empty"><b>Belum ada data${AF?" untuk area "+AF:""}.</b><br>Tekan “Tambah Data” untuk mulai mencatat.</div>`;
 const body=bodyHTML(key,true);
 return `<div class="fbar"><span id="fcnt" role="status">${FC}</span><button class="chip" id="fres">✕ Reset filter</button></div><div class="card tw"><table${m.custom?' class="keep"':""}><thead><tr>${m.f.map(f=>`<th>${esc(f[1])}</th>`).join("")}<th><span class="sr">Aksi</span></th></tr><tr class="frow">${m.f.map(f=>`<th>${filt(key,f)}</th>`).join("")}<th></th></tr></thead><tbody id="tb">${body}</tbody></table></div>`}
function sum(a,k){return a.reduce((s,x)=>s+Number(x[k]||0),0)}
function recap(){
 const by={};D.pengeluaran.forEach(x=>by[x.kat]=(by[x.kat]||0)+Number(x.jml));
 const tot=sum(D.pengeluaran,"jml"),mx=Math.max(1,...Object.values(by));
 return `<div class="grid" style="margin-bottom:18px"><div class="card stat"><span class="ic">🌠</span><b>${rp(tot)}</b><span>Total Pengeluaran</span></div><div class="card stat"><span class="ic">🧾</span><b>${rp(sum(D.kasbon.filter(k=>k.status!=="Lunas"),"jml"))}</b><span>Kasbon Belum Lunas</span></div><div class="card stat"><span class="ic">🛰️</span><b>${rp(sum(D.proyek,"budget"))}</b><span>Total Budget Proyek</span></div></div>
 <div class="card"><h3>Pengeluaran per Kategori</h3><div class="rc">${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="rr"><span>${k}</span><div class="bar"><i data-w="${v/mx*100}"></i></div><b>${rp(v)}</b></div>`).join("")||'<div class="empty">Belum ada data</div>'}</div></div>`;
}
function countUp(){
 document.querySelectorAll("[data-c]").forEach(el=>{
  const t=+el.dataset.c,m=el.dataset.m==="1",t0=performance.now();
  (function f(n){const p=Math.min(1,(n-t0)/900),e=1-Math.pow(1-p,3),v=Math.round(t*e);el.textContent=m?rp(v):v;if(p<1)requestAnimationFrame(f)})(t0);
 });
}
function route(){
 const r=(location.hash.slice(1)||"dashboard");
 const arN=r.startsWith("area-")?AREAS.find(a=>slug(a)===r.slice(5)):null;
 const key=arN?r:(M[r]?r:(r==="recap"?"recap":"dashboard"));
 AR=arN||"";AF=AR;if(!AKEYS.includes(AT))AT="kendaraan";
 {const nc=arN?AT:key;if(nc!==lastCur){FL={};lastCur=nc}}
 document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.r===(key==="kasbon"?"pengajuan":key)));
 {const al=document.querySelector("nav a.on"),w=al&&al.closest(".alist");if(w&&w.classList.contains("off")){w.classList.remove("off");w.previousElementSibling.classList.remove("off")}}
 const v=$("#view");v.classList.remove("view");void v.offsetWidth;v.classList.add("view");
 $("#side").classList.remove("open");
 if(key==="dashboard"){$("#title").textContent="Dashboard";$("#subt").textContent="Ringkasan aset, tugas, dan operasional GA";v.innerHTML=dash();$("#addBtn").style.display="none";countUp()}
 else if(key==="recap"){$("#title").textContent="Recap Pengeluaran";$("#subt").textContent="Ringkasan biaya per kategori";v.innerHTML=recap();$("#addBtn").style.display="none"}
 else if(arN){$("#title").textContent="Area "+arN;$("#subt").textContent="Seluruh aset di area "+arN;v.innerHTML=`<div class="dd"><button class="dd-b">${AICON[AT]} ${M[AT].t}<small>${D[AT].filter(r=>r.area===arN).length}</small><span>▾</span></button><div class="dd-m">${AKEYS.map((k,i)=>`<button class="dd-i ${AT===k?"on":""}" data-t="${k}" style="transition-delay:${i*45}ms">${AICON[k]} ${M[k].t}<small>${D[k].filter(r=>r.area===arN).length}</small></button>`).join("")}</div></div>`+table(AT);$("#addBtn").style.display=""}
 else if(key==="pengajuan"||key==="kasbon"){$("#title").textContent="Pengajuan";$("#subt").textContent="Ajukan kebutuhan GA dan kasbon karyawan";const PJ=[["pengajuan","📝","Pengajuan"],["kasbon","🧾","Kasbon"]],cu=PJ.find(x=>x[0]===key);v.innerHTML=`<div class="dd"><button class="dd-b">${cu[1]} ${cu[2]}<small>${D[key].length}</small><span>▾</span></button><div class="dd-m">${PJ.map((x,i)=>`<button class="dd-i ${key===x[0]?"on":""}" data-h="${x[0]}" style="transition-delay:${i*45}ms">${x[1]} ${x[2]}<small>${D[x[0]].length}</small></button>`).join("")}</div></div>`+table(key);$("#addBtn").style.display=""}
 else{$("#title").textContent=M[key].t;$("#subt").textContent=M[key].s;v.innerHTML=table(key);$("#addBtn").style.display="";}
 requestAnimationFrame(()=>setTimeout(()=>document.querySelectorAll("[data-w]").forEach(b=>b.style.width=Math.min(100,b.dataset.w)+"%"),60));
 window.cur=arN?AT:key;window.pg=key==="kasbon"?"pengajuan":key;setPres();{const isM=!!M[window.cur];$("#imBtn").style.display=isM?"":"none";$("#tpBtn").style.display=isM?"":"none";$("#exBtn").textContent=isM?"⬇ Export Excel":"⬇ Export Semua";$("#cmBtn").style.display=isM&&M[window.cur].custom?"":"none"}
}
addEventListener("hashchange",()=>{AT="kendaraan";route()});

