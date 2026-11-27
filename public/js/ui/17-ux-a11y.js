
/* UX & AKSESIBILITAS — navigasi bawah (mobile), fokus, ARIA, keyboard, judul halaman */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const side=$("#side"),burger=$("#burger");

/* 1. Navigasi bawah untuk ponsel */
const bn=document.createElement("nav");bn.className="bnav";bn.setAttribute("aria-label","Navigasi cepat");
bn.innerHTML=[["dashboard","🪐","Beranda"],["kendaraan","🚗","Aset"],["pengajuan","🧾","Pengajuan"]].map(([r,i,l])=>`<a href="#${r}" data-bn="${r}"><i aria-hidden="true">${i}</i><span>${l}</span></a>`).join("")+`<button type="button" id="bnMenu" aria-controls="side" aria-expanded="false"><i aria-hidden="true">☰</i><span>Menu</span></button>`;
document.body.appendChild(bn);
const syncMenu=()=>{const o=side.classList.contains("open");burger.setAttribute("aria-expanded",o);burger.setAttribute("aria-label",o?"Tutup menu":"Buka menu");$("#bnMenu").setAttribute("aria-expanded",o)};
$("#bnMenu").onclick=()=>{side.classList.toggle("open");syncMenu()};
document.addEventListener("click",()=>requestAnimationFrame(syncMenu));

/* 2. Label <-> input (label di form dibuat dinamis tanpa atribut for) */
let n=0;const linkLabels=root=>root.querySelectorAll("label:not([for])").forEach(l=>{const c=l.nextElementSibling;if(c&&/^(INPUT|SELECT|TEXTAREA)$/.test(c.tagName)){c.id=c.id||"fld"+(++n);l.htmlFor=c.id}});
linkLabels(document);

/* 3. Dialog: role, fokus masuk/keluar, jebakan Tab, Esc */
const modals=["#modal","#cm","#lb","#login"].map($).filter(Boolean);let opener=null;
modals.forEach(m=>{m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.tabIndex=-1;
 const h=m.querySelector("h3");if(h){h.id=h.id||m.id+"-h";m.setAttribute("aria-labelledby",h.id)}else m.setAttribute("aria-label","Pratinjau foto");
 new MutationObserver(()=>{if(m.classList.contains("open")){opener=document.activeElement;linkLabels(m);setTimeout(()=>{(m.querySelector("input:not([type=file]):not([type=hidden]),select,button")||m).focus()},60)}else if(opener&&opener.focus&&document.body.contains(opener)){opener.focus();opener=null}}).observe(m,{attributes:true,attributeFilter:["class"]})});
document.addEventListener("keydown",e=>{
 const m=modals.find(x=>x.classList.contains("open"));
 if(e.key==="Escape"){if(m&&m.id!=="login")m.classList.remove("open");else if(side.classList.contains("open")){side.classList.remove("open");syncMenu();burger.focus()}}
 if(e.key==="Tab"&&m){const f=[...m.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex='-1'])")].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
 if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches(".grp.tg,img.th")){e.preventDefault();e.target.click()}
});

/* 4. Pengumuman toast untuk pembaca layar */
const t=$("#toast");t.setAttribute("role","status");t.setAttribute("aria-live","polite");t.setAttribute("aria-atomic","true");

/* 5. Perkaya elemen yang dirender ulang (tabel, tombol ikon, grup menu) */
function enhance(){
 $$(".ed:not([aria-label])").forEach(b=>b.setAttribute("aria-label","Ubah baris"));
 $$(".del:not([aria-label])").forEach(b=>b.setAttribute("aria-label","Hapus baris"));
 $$("img.th:not([tabindex])").forEach(i=>{i.tabIndex=0;i.setAttribute("role","button")});
 $$("#view table").forEach(tb=>{if(!tb.querySelector("caption")){const c=document.createElement("caption");c.className="sr";c.textContent=($("#title").textContent||"Data")+": tabel data";tb.prepend(c)}});
 $$("thead tr:first-child th").forEach(th=>th.scope="col");
 $$(".frow .fi").forEach(el=>{if(el.getAttribute("aria-label"))return;const th=el.closest("th"),i=[...th.parentElement.children].indexOf(th),h=th.closest("thead").rows[0].cells[i];el.setAttribute("aria-label","Filter "+(h?h.textContent:"")+(el.dataset.fp==="a"?" dari":el.dataset.fp==="b"?" sampai":""))});
 $$(".dd-b").forEach(b=>{b.setAttribute("aria-haspopup","true");b.setAttribute("aria-expanded",b.parentElement.classList.contains("open"))});
 $$(".grp.tg").forEach(g=>{g.setAttribute("role","button");g.tabIndex=0;g.setAttribute("aria-expanded",!g.classList.contains("off"))});
 $$("aside nav a").forEach(a=>a.classList.contains("on")?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
}
let q=false;new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{enhance();q=false})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
enhance();

/* 6. Setiap pindah halaman: judul tab, nav aktif, dan fokus ke judul (pembaca layar & keyboard) */
const _r=window.route;
window.route=()=>{_r();const h=location.hash.slice(1)||"dashboard",c=h==="kasbon"?"pengajuan":h;document.title=($("#title").textContent||"")+" – GA Maju";
 $$(".bnav a").forEach(a=>a.dataset.bn===c?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"))};
addEventListener("hashchange",()=>requestAnimationFrame(()=>{const h=$("#title");h.focus({preventScroll:true});scrollTo({top:0})}));
})();

