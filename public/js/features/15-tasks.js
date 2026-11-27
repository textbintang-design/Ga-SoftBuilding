
/* TUGAS — daftar tugas pribadi (disimpan di localStorage perangkat ini) + tenggat otomatis dari data */
window.GA_TASKS=(()=>{
 const K="ga_tasks";
 const load=()=>{try{const v=localStorage.getItem(K);if(v===null)return[{id:"s1",t:"Periksa jadwal servis kendaraan",d:false},{id:"s2",t:"Rekap pengeluaran bulan ini",d:false}];return JSON.parse(v)||[]}catch(e){return[]}};
 const save=a=>{try{localStorage.setItem(K,JSON.stringify(a))}catch(e){}};
 const dueHTML=()=>{const w=(window.GA_warns?window.GA_warns():[]).slice(0,6);
  return w.length?`<ul class="tk-due">${w.map(x=>`<li><a href="${x.h}">${esc(x.l)}</a><span class="badge ${x.d<0?"bad":"warn"}">${x.d<0?"Lewat "+(-x.d)+" hari":x.d+" hari lagi"}</span></li>`).join("")}</ul>`:'<div class="tk-empty">Tidak ada KIR, pajak, atau APAR yang jatuh tempo dalam 3 bulan.</div>'};
 function html(){const a=load(),open=a.filter(x=>!x.d).length;
  return `<h3 id="tkh">Tugas hari ini <span class="badge" aria-label="${open} belum selesai">${open}</span></h3>
  <form class="tk-add" id="tkForm"><label class="sr" for="tkIn">Tugas baru</label><input id="tkIn" maxlength="120" autocomplete="off" placeholder="Tulis tugas, lalu tekan Enter"><button class="btn" type="submit">Tambah</button></form>
  ${a.length?`<ul class="tk-list">${a.map(x=>`<li><label class="tk"><input type="checkbox" data-tk="${x.id}"${x.d?" checked":""}><span>${esc(x.t)}</span></label><button class="tk-x" type="button" data-del="${x.id}" aria-label="Hapus tugas: ${esc(x.t)}">✕</button></li>`).join("")}</ul>`:'<div class="tk-empty">Belum ada tugas. Tulis satu di atas.</div>'}
  <h4 class="dsh-sub">Jatuh tempo ≤ 3 bulan</h4>${dueHTML()}`}
 const redraw=(focus)=>{const b=document.getElementById("tkBox");if(!b)return;b.innerHTML=html();if(focus)document.getElementById("tkIn").focus()};
 document.addEventListener("submit",e=>{if(e.target.id!=="tkForm")return;e.preventDefault();const i=document.getElementById("tkIn"),t=i.value.trim();if(!t)return;const a=load();a.unshift({id:"t"+Date.now().toString(36),t,d:false});save(a);redraw(true)});
 document.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.tk;if(!id)return;const a=load();const x=a.find(y=>y.id===id);if(x){x.d=e.target.checked;save(a);redraw(false);const c=document.querySelector(`[data-tk="${id}"]`);if(c)c.focus()}});
 document.addEventListener("click",e=>{const b=e.target.closest("[data-del]");if(!b)return;save(load().filter(x=>x.id!==b.dataset.del));redraw(true)});
 return{html,open:()=>load().filter(x=>!x.d).length}
})();

