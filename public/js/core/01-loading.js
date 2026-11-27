
/* LOADING — bar progres tipis untuk semua permintaan /api, splash saat pertama kali dibuka,
   dan GA_busy(label) untuk overlay spinner pada proses lama (simpan, ekspor, proses foto). Dimuat sebelum modul lain. */
(()=>{
const bar=document.createElement("div");bar.id="gaload";bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","Memuat");bar.hidden=true;bar.innerHTML="<i></i>";document.body.appendChild(bar);
let pend=0,t=0;
const show=()=>{clearTimeout(t);bar.hidden=false;bar.classList.add("on")};
const hide=()=>{t=setTimeout(()=>{bar.classList.remove("on");setTimeout(()=>{if(!pend)bar.hidden=true},250)},150)};
const _f=window.fetch.bind(window);
window.fetch=function(input,init){const u=typeof input==="string"?input:(input&&input.url)||"";const api=/^\/api(\/|$|\?)/.test(u)||u.includes("/api/")&&u.startsWith(location.origin);
 if(!api)return _f(input,init);pend++;show();
 return _f(input,init).finally(()=>{pend=Math.max(0,pend-1);if(!pend)hide()})};
/* overlay spinner */
let ov=null,cnt=0;
window.GA_busy=label=>{cnt++;if(!ov){ov=document.createElement("div");ov.id="gabusy";ov.setAttribute("role","status");ov.setAttribute("aria-live","polite");ov.innerHTML='<div class="gab"><span class="spin" aria-hidden="true"></span><b></b></div>';document.body.appendChild(ov)}
 ov.querySelector("b").textContent=label||"Memuat…";ov.classList.add("on");let d=false;
 return()=>{if(d)return;d=true;cnt=Math.max(0,cnt-1);if(!cnt&&ov)ov.classList.remove("on")}};
/* splash awal: hilang setelah permintaan /api awal selesai (maks 6 dtk) */
const sp=document.getElementById("splash");
if(sp){const off=()=>{if(sp.classList.contains("off"))return;sp.classList.add("off");setTimeout(()=>sp.remove(),400)};
 const chk=()=>{if(!pend)off();else setTimeout(chk,200)};setTimeout(chk,500);setTimeout(off,6000)}
})();

