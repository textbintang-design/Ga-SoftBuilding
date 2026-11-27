
/* DASHBOARD — sapaan, banner kutipan dengan panah ‹ ›, statistik, tugas, aksi cepat.
   Menggantikan window.dash() bawaan; route() memanggilnya lewat nama global. */
(()=>{
const ARW={l:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',r:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
 pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>',play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 4 13 8-13 8z"/></svg>'};
const greet=()=>{const h=new Date().getHours();return h<11?"Selamat pagi":h<15?"Selamat siang":h<18?"Selamat sore":"Selamat malam"};
const who=()=>{try{const n=(typeof ME!=="undefined"&&ME)||"";return n.split(/[\s-]/)[0]}catch(e){return""}};
const reduce=matchMedia("(prefers-reduced-motion:reduce)");
let idx=0,playing=!reduce.matches,tm=null;

function bannerHTML(){const Q=window.GA_QUOTES,n=Q.length;
 return `<section class="bn" id="banner" role="group" aria-roledescription="carousel" aria-label="Kata motivasi">
 <button class="bn-nav bn-prev" type="button" aria-label="Kutipan sebelumnya">${ARW.l}</button>
 <div class="bn-view"><div class="bn-track" id="bnTrack">${Q.map((q,i)=>`<article class="bn-slide${i?"":" on"}" data-k="${q.k}" role="group" aria-roledescription="slide" aria-label="${i+1} dari ${n}"><div class="bn-art" aria-hidden="true"></div><div class="bn-body"><span class="bn-q" aria-hidden="true">“</span><blockquote>${esc(q.t)}</blockquote><footer><span class="bn-mono" aria-hidden="true">${esc(q.i)}</span><div><b>${esc(q.a)}</b><small>${esc(q.r)}</small></div></footer></div></article>`).join("")}</div></div>
 <button class="bn-nav bn-next" type="button" aria-label="Kutipan berikutnya">${ARW.r}</button>
 <div class="bn-ctl"><div class="bn-dots">${Q.map((q,i)=>`<button class="bn-dot" type="button" data-i="${i}" aria-label="Kutipan ${i+1}: ${esc(q.a)}" aria-current="${i===0}"></button>`).join("")}</div><button class="bn-pp" type="button" aria-label="Jeda pergantian otomatis">${ARW.pause}</button></div></section>`}

function initBanner(){clearInterval(tm);const b=document.getElementById("banner");if(!b)return;
 const sl=[...b.querySelectorAll(".bn-slide")],dots=[...b.querySelectorAll(".bn-dot")],tr=b.querySelector(".bn-track"),pp=b.querySelector(".bn-pp"),n=sl.length;
 const go=i=>{idx=(i+n)%n;tr.style.transform=`translateX(${-idx*100}%)`;sl.forEach((s,k)=>{s.classList.toggle("on",k===idx);s.inert=k!==idx;s.setAttribute("aria-hidden",k!==idx)});dots.forEach((d,k)=>d.setAttribute("aria-current",k===idx))};
 const stop=()=>clearInterval(tm),run=()=>{stop();if(playing)tm=setInterval(()=>{if(!document.hidden)go(idx+1)},8000)};
 const sync=()=>{pp.innerHTML=playing?ARW.pause:ARW.play;pp.setAttribute("aria-label",playing?"Jeda pergantian otomatis":"Putar pergantian otomatis");tr.setAttribute("aria-live",playing?"off":"polite")};
 go(idx);sync();run();
 b.querySelector(".bn-prev").onclick=()=>{go(idx-1);run()};b.querySelector(".bn-next").onclick=()=>{go(idx+1);run()};
 dots.forEach(d=>d.onclick=()=>{go(+d.dataset.i);run()});
 pp.onclick=()=>{playing=!playing;sync();run()};
 b.addEventListener("mouseenter",stop);b.addEventListener("mouseleave",run);b.addEventListener("focusin",stop);b.addEventListener("focusout",run);
 b.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){go(idx-1);run()}else if(e.key==="ArrowRight"){go(idx+1);run()}});
 let x0=null;b.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});
 b.addEventListener("touchend",e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>45){go(idx+(dx<0?1:-1));run()}});
}

window.dash=function(){
 const st=[["🚗","Kendaraan",D.kendaraan.length,0],["💻","Laptop",D.laptop.length,0],["🛠️","Peralatan (unit)",sum(D.peralatan,"qty"),0],["💸","Total Pengeluaran",sum(D.pengeluaran,"jml"),1],["🧾","Kasbon Belum Lunas",sum(D.kasbon.filter(k=>k.status!=="Lunas"),"jml"),1],["🛰️","Proyek Berjalan",D.proyek.filter(p=>p.status==="Berjalan").length,0],["📦","Aset Tambahan",D.asettambahan.length,0],["📝","Pengajuan Menunggu",D.pengajuan.filter(p=>p.status==="Menunggu").length,0]];
 const QA=[["#kendaraan","🚗","Aset kendaraan","KIR, pajak, foto"],["#pengajuan","🧾","Pengajuan","Ajukan & kasbon"],["#service","🔧","Service","Riwayat servis"],["#apar","🧯","APAR","Masa berlaku"],["#pengeluaran","💸","Pengeluaran","Catat biaya"],["#recap","📊","Recap","Ringkasan biaya"]];
 const due=(window.GA_warns?window.GA_warns().length:0),open=window.GA_TASKS.open();
 const date=new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 return `<div class="dsh-hello"><div><p>${greet()}${who()?", "+esc(who()):""}</p><h2>${open?`Ada ${open} tugas menunggu`:"Semua tugas beres"}${due?` dan ${due} tenggat dekat`:""}</h2></div><span class="dsh-date">${date}</span></div>
 ${bannerHTML()}
 <div class="grid">${st.map((s,i)=>`<div class="card stat"><span class="ic" aria-hidden="true">${s[0]}</span><b data-c="${s[2]}" data-m="${s[3]}">0</b><span>${s[1]}</span></div>`).join("")}</div>
 <div class="dsh-cols"><section class="card" id="tkBox" aria-labelledby="tkh">${window.GA_TASKS.html()}</section>
 <section class="card" aria-labelledby="qah"><h3 id="qah">Aksi cepat</h3><div class="qa-grid">${QA.map(q=>`<a class="qa" href="${q[0]}"><i aria-hidden="true">${q[1]}</i>${q[2]}<small>${q[3]}</small></a>`).join("")}</div></section></div>`};

const _r=window.route;
window.route=()=>{_r();initBanner()};
})();

