
/* FORM — modal tambah/ubah data, klik global (ripple, hapus baris) */
document.addEventListener("click",e=>{
 const b=e.target.closest("button.btn");
 if(b){const r=document.createElement("span"),rc=b.getBoundingClientRect(),s=Math.max(rc.width,rc.height);r.className="rip";r.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-rc.left-s/2}px;top:${e.clientY-rc.top-s/2}px`;b.appendChild(r);setTimeout(()=>r.remove(),600)}
 const d=e.target.closest(".del");
 if(d){const tr=d.closest("tr");tr.style.transition="all .4s";tr.style.opacity=0;tr.style.transform="translateX(40px)";setTimeout(()=>delRow(cur,+d.dataset.i),380)}
});
$("#burger").onclick=()=>$("#side").classList.toggle("open");
let EDIT=null;
function openForm(row,idx){
 const m=M[cur];EDIT=row?{i:idx}:null;$("#mt").textContent=(row?"Ubah ":"Tambah ")+m.t;pend=row?photos(row.foto):[];
 $("#mf").innerHTML=m.f.map(([k,l,t])=>`<label>${esc(l)}</label>`+(t==="img"?`<input type="file" accept="image/*" id="fi" multiple><div class="pvs" id="pvs"></div><div class="sub-t" id="pvc">0/${MAXF} foto</div>`:Array.isArray(t)?`<select data-k="${k}">${t.map(o=>`<option>${o}</option>`).join("")}</select>`:`<input data-k="${k}" type="${t||"text"}"${t==="number"?' step="any"':""}>${t==="number"&&!NOFMT.includes(k)?`<small class="nf" data-nf="${k}"></small>`:""}`)).join("");
 if(row){document.querySelectorAll("#mf [data-k]").forEach(el=>{const v=row[el.dataset.k];if(v===undefined||v===null)return;if(el.tagName==="SELECT"&&![...el.options].some(o=>o.value===String(v))){const o=document.createElement("option");o.textContent=v;el.appendChild(o)}el.value=v;const n=document.querySelector(`[data-nf="${el.dataset.k}"]`);if(n&&v!=="")n.textContent=isMoney(el.dataset.k)?rp(v):Number(v).toLocaleString("id-ID")})}
 else{
  {const sel=document.querySelector('#mf [data-k="area"]');if(sel&&AR)sel.value=AR}
  {const no=document.querySelector('#mf [data-k="no"]');if(no)no.value=D[cur].length+1}
  if(cur==="apar")setExp1y();
 }
 renderPv();$("#ms").textContent=row?"Simpan Perubahan":"Simpan";$("#modal").classList.add("open")}
$("#addBtn").onclick=()=>openForm(null,-1);
$("#mc").onclick=()=>$("#modal").classList.remove("open");
$("#modal").onclick=e=>{if(e.target.id==="modal")$("#modal").classList.remove("open")};
$("#ms").onclick=()=>{
 const o={};document.querySelectorAll("#mf [data-k]").forEach(i=>o[i.dataset.k]=i.value);
 if(EDIT){if(document.querySelector("#fi"))o.foto=pend.join("|");updRow(cur,EDIT.i,o);EDIT=null;$("#modal").classList.remove("open");return}
 if(pend.length)o.foto=pend.join("|");if(!Object.values(o).some(v=>v))return;
 addRow(cur,o);$("#modal").classList.remove("open");
};

