
/* INTERAKSI — upload & kompres foto, galeri, filter tabel, hitung otomatis di form */
const readImg=f=>new Promise(ok=>{const rd=new FileReader();rd.onerror=()=>ok(null);rd.onload=()=>{const im=new Image();im.onerror=()=>ok(null);im.onload=()=>{
 /* Optimasi: sisi terpanjang 480px, JPEG kualitas .7 (JPEG dipilih agar tetap bisa masuk Excel) */
 const k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.7))};im.src=rd.result};rd.readAsDataURL(f)});
function setExp1y(){const ex=document.querySelector('#mf [data-k="exp"]');if(!ex)return;const t=new Date();t.setFullYear(t.getFullYear()+1);ex.value=t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")}
document.addEventListener("change",e=>{if(cur==="apar"&&e.target.matches('#mf [data-k="status"]')&&e.target.value==="Sudah Isi Ulang")setExp1y()});
function renderPv(){const p=$("#pvs");if(!p)return;p.innerHTML=pend.map((x,i)=>`<div class="pvi"><img src="${x}" alt="Pratinjau foto ${i+1}" width="96" height="96" loading="lazy" decoding="async"><button type="button" class="pvx" data-x="${i}" aria-label="Hapus foto ${i+1}">✕</button></div>`).join("");$("#pvc").textContent=pend.length+"/"+MAXF+" foto"+(pend.length>=MAXF?" (maksimal)":"")}
document.addEventListener("change",async e=>{if(e.target.id!=="fi")return;const fs=[...e.target.files];e.target.value="";for(const f of fs){if(pend.length>=MAXF){toast("Maksimal "+MAXF+" foto per data");break}const d=await readImg(f);if(d)pend.push(d)}renderPv()});
function openGal(id){const a=GAL[id];if(!a||!a.length)return;$("#lbg").innerHTML=`<img id="lbi" class="lbi" src="${a[0]}" alt="Foto diperbesar">`+(a.length>1?`<div class="lbt">${a.map((x,n)=>`<img src="${x}" class="${n?"":"on"}" alt="Foto ${n+1} dari ${a.length}" loading="lazy" decoding="async">`).join("")}</div>`:"");$("#lb").classList.add("open")}
document.addEventListener("click",e=>{
 const x=e.target.closest(".pvx");if(x){pend.splice(+x.dataset.x,1);renderPv();return}
 const t=e.target.closest(".th");if(t){openGal(+t.dataset.g);return}
 const q=e.target.closest(".lbt img");if(q){$("#lbi").src=q.src;document.querySelectorAll(".lbt img").forEach(i=>i.classList.toggle("on",i===q));return}
 if(e.target.id==="lb"||e.target.id==="lbi")$("#lb").classList.remove("open")});
document.addEventListener("input",e=>{
 const t=e.target;
 if(t.classList&&t.classList.contains("fi")){const k=cur+"|"+t.dataset.fk;(FL[k]=FL[k]||{})[t.dataset.fp]=t.value;$("#tb").innerHTML=bodyHTML(cur,false);$("#fcnt").textContent=FC;return}
 if(!t.dataset||!t.dataset.k||t.type!=="number")return;
 const n=document.querySelector(`[data-nf="${t.dataset.k}"]`);if(n)n.textContent=t.value===""?"":(isMoney(t.dataset.k)?rp(t.value):Number(t.value).toLocaleString("id-ID"));
 if(cur==="askend"&&t.dataset.k==="tahun"){const u=document.querySelector('#mf [data-k="umur"]');if(u&&t.value)u.value=Math.max(0,new Date().getFullYear()-Number(t.value))}
 if(cur==="asuransi"&&(t.dataset.k==="stok"||t.dataset.k==="rata")){const g=q=>document.querySelector(`#mf [data-k="${q}"]`),sl=g("selisih");if(sl&&g("stok").value!==""&&g("rata").value!==""){sl.value=Number(g("stok").value)-Number(g("rata").value);sl.dispatchEvent(new Event("input",{bubbles:true}))}}});
document.addEventListener("click",e=>{if(e.target.id==="fres"){FL={};route();return}const b=e.target.closest(".ed");if(b){const i=+b.dataset.i;if(D[cur]&&D[cur][i])openForm(D[cur][i],i)}});

