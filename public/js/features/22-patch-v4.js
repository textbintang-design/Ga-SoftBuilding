
/* GA v4: service 2 bulan, kategori otomatis kendaraan, scroll tabel atas */
(()=>{
const MOT=/vario|beat|scoopy|nmax|pcx|vespa|aerox|supra|revo|mio|cbr|ninja|scooter|xmax|lexi|genio|vixion|sonic|satria|\bmotor\b/i,BOX=/\bbox\b|blind ?van|losbak|pick ?up|truk|engkel|\bcdd\b|carry|grand ?max/i;
const catVeh=o=>{if(!o||o.jenis==="Motor"||o.jenis==="Mobil Box")return o;const t=[o.tipe,o.manufaktur,o.jenis].join(" ");
 o.jenis=MOT.test(t)?"Motor":BOX.test(t)?"Mobil Box":"Mobil";return o};
D.kendaraan.forEach(catVeh);D.askend.forEach(catVeh);
const _add=window.addRow,_upd=window.updRow,_many=window.addMany;
window.addRow=(k,o)=>_add(k,k==="kendaraan"||k==="askend"?catVeh(o):o);
window.updRow=(k,i,o)=>_upd(k,i,k==="kendaraan"||k==="askend"?catVeh(o):o);
window.addMany=(k,r)=>_many(k,k==="kendaraan"||k==="askend"?r.map(catVeh):r);
const add2m=t=>{const d=new Date(t+"T00:00:00");d.setMonth(d.getMonth()+2);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const _w=window.GA_warns;
window.GA_serviceDue=()=>{const last={};D.service.forEach(r=>{if(r.plat&&r.tgl&&(!last[r.plat]||r.tgl>last[r.plat]))last[r.plat]=r.tgl});
 return D.kendaraan.filter(v=>v.plat&&v.jenis!=="Motor"||v.plat).map(v=>{const t=last[v.plat]?add2m(last[v.plat]):"",d=t?Math.ceil((new Date(t)-new Date())/864e5):0;return{l:"Service "+v.plat+(t?"":" (belum pernah)"),t:t||"—",d,h:"#service"}}).filter(x=>x.d<=14)};
window.GA_warns=()=>[..._w(),...GA_serviceDue()].sort((a,b)=>a.d-b.d);
M.service.s="Pengajuan & riwayat service. Jadwal service otomatis setiap 2 bulan sejak service terakhir.";
let busy=0;const sync=()=>{if(busy)return;busy=1;document.querySelectorAll(".card.tw").forEach(w=>{let top=w.previousElementSibling;if(!top||!top.classList.contains("tw-top")){w.insertAdjacentHTML("beforebegin",'<div class="tw-top" aria-hidden="true"><div></div></div>');top=w.previousElementSibling;
 let src=null,t=0;const on=(a,b)=>()=>{if(src&&src!==a)return;src=a;if(Math.abs(b.scrollLeft-a.scrollLeft)>1)b.scrollLeft=a.scrollLeft;clearTimeout(t);t=setTimeout(()=>src=null,120)};
 top.addEventListener("scroll",on(top,w),{passive:true});w.addEventListener("scroll",on(w,top),{passive:true})}
 const tb=w.querySelector("table"),sw=(tb?tb.offsetWidth:0)+"px",dp=tb&&tb.offsetWidth>w.clientWidth+2?"":"none";
 if(top.firstChild.style.width!==sw)top.firstChild.style.width=sw;if(top.style.display!==dp)top.style.display=dp});requestAnimationFrame(()=>busy=0)};
const _r=window.route;window.route=()=>{_r();sync();setTimeout(sync,150)};
addEventListener("resize",sync);new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains("tw-top"))))setTimeout(sync,50)}).observe(document.getElementById("view"),{childList:true,subtree:true});
let st=0;addEventListener("scroll",()=>{const h=document.documentElement;if(!st)h.classList.add("scrolling");clearTimeout(st);st=setTimeout(()=>{h.classList.remove("scrolling");st=0},140)},{passive:true,capture:true});
route();
})();

