
/* DROPDOWN, daftar area, accordion sidebar (versi dasar) */
document.addEventListener("click",e=>{const di=e.target.closest(".dd-i");if(di){document.querySelectorAll(".dd.open").forEach(d=>d.classList.remove("open"));if(di.dataset.h)location.hash=di.dataset.h;else{AT=di.dataset.t;route()}return}const b=e.target.closest(".dd-b");document.querySelectorAll(".dd.open").forEach(d=>{if(!b||d!==b.parentElement)d.classList.remove("open")});if(b)b.parentElement.classList.toggle("open")});
const slug=a=>a.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),AKEYS=["kendaraan","laptop","asettambahan","peralatan"],AICON={kendaraan:"🚗",laptop:"💻",asettambahan:"📦",peralatan:"🛠️"};
$("#alist").innerHTML=AREAS.map(a=>`<a href="#area-${slug(a)}" data-r="area-${slug(a)}"><i>📍</i>${a}</a>`).join("");
document.querySelectorAll("nav .grp").forEach(g=>{
 if(!g.querySelector("span")){g.classList.add("tg");g.insertAdjacentHTML("beforeend","<span>▾</span>")}
 let w=g.nextElementSibling;
 if(!(w&&w.classList.contains("alist"))){w=document.createElement("div");w.className="alist";g.after(w);while(w.nextElementSibling&&!w.nextElementSibling.classList.contains("grp"))w.appendChild(w.nextElementSibling)}
 g.onclick=()=>{w.classList.toggle("off");g.classList.toggle("off")}
});
let pend=[],AF="",AR="",AT="kendaraan";

