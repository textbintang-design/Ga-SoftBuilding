
/* MENU KUSTOM dari Excel — dan titik start aplikasi (route + boot) */
let CMS=null;
function registerMenu(d){let c=[];try{c=JSON.parse(d.cols||"[]")}catch(e){}
 M[d.cid]={t:d.name||"Menu",s:"Data dari file Excel · judul kolom sama persis dengan file asli",custom:true,f:[["foto","Foto","img"],...c.map(x=>[x[0],x[1],x[2]||undefined,x[3]||undefined])]};if(!D[d.cid])D[d.cid]=[]}
function renderCNav(){const c=$("#clist");if(!c)return;c.innerHTML=(D.menus||[]).map(m=>`<a href="#${m.cid}" data-r="${m.cid}"><i>${esc(m.icon||"📑")}</i>${esc(m.name)}</a>`).join("")||'<div class="sub-t" style="margin:4px 12px">Belum ada menu kustom</div>';document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.r===(window.cur||"")))}
function syncMenus(){const ids=new Set((D.menus||[]).map(m=>m.cid));Object.keys(M).forEach(k=>{if(M[k].custom&&!ids.has(k))delete M[k]});(D.menus||[]).forEach(registerMenu);renderCNav()}
function loadSheet(name){
 const raw=XLSX.utils.sheet_to_json(CMS.wb.Sheets[name],{header:1,defval:""}).filter(r=>r.some(c=>String(c).trim()!==""));
 const head=raw[0]||[],body=raw.slice(1,5001);
 let n=head.length;while(n>0&&String(head[n-1]).trim()===""&&!body.some(r=>String(r[n-1]??"").trim()!==""))n--;n=Math.min(n,60);
 /* nomor baris asli (0-based) tiap isi, untuk mencocokkan gambar */
 const all=XLSX.utils.sheet_to_json(CMS.wb.Sheets[name],{header:1,defval:"",blankrows:true}),ref=CMS.wb.Sheets[name]["!ref"],base=ref?XLSX.utils.decode_range(ref).s.r:0;
 CMS.rowNo=all.map((r,i)=>r.some(c=>String(c).trim()!=="")?base+i:-1).filter(i=>i>=0).slice(1,5001);
 CMS.sheet=name;CMS.body=body;CMS.cut=raw.length-1>5000;
 CMS.cols=Array.from({length:n},(_,i)=>{const vals=body.map(r=>r[i]).filter(v=>v!==""&&v!=null),lab=String(head[i]).trim()||("Kolom "+(i+1));return{label:lab,fmt:detect(vals,lab),ex:vals.length?String(vals[0] instanceof Date?dObj(vals[0]):vals[0]).slice(0,40):""}})}
function renderCols(){
 $("#cmc").innerHTML=CMS.cols.map((c,i)=>`<div class="cmr"><input data-l="${i}" value="${esc(c.label)}" aria-label="Judul kolom ${i+1}"><select data-f="${i}" aria-label="Format kolom ${i+1}">${[["","Teks"],["n","Angka"],["rp","Rupiah"],["d","Tanggal"]].map(([v,l])=>`<option value="${v}"${c.fmt===v?" selected":""}>${l}</option>`).join("")}</select>${c.ex?`<small>Contoh isi: ${esc(c.ex)}</small>`:""}</div>`).join("");
 $("#cmin").textContent=CMS.mode==="edit"?CMS.cols.length+" kolom data":`${CMS.cols.length} kolom · ${CMS.body.length} baris${CMS.cut?" (dibatasi 5.000 baris pertama)":""}`}
function openCM(){
 const e=CMS.mode==="edit";$("#cmt").textContent=e?"Ubah Menu":"Menu Baru dari Excel";$("#cmn").value=CMS.name||"";$("#cmi").value=CMS.icon||"";
 $("#cmd").style.display=e?"":"none";$("#cms").textContent=e?"Simpan Perubahan":"Buat Menu";
 $("#cmsw").innerHTML=!e&&CMS.wb.SheetNames.length>1?`<label>Sheet yang dipakai</label><select id="cmsh">${CMS.wb.SheetNames.map(n=>`<option${n===CMS.sheet?" selected":""}>${esc(n)}</option>`).join("")}</select>`:"";
 renderCols();$("#cm").classList.add("open")}
$("#newMenu").onclick=()=>$("#cxf").click();
$("#cxf").onchange=async e=>{
 const f=e.target.files[0];e.target.value="";if(!f)return;if(!XL())return toast("Library Excel belum termuat");
 try{const buf=await f.arrayBuffer(),wb=XLSX.read(buf,{type:"array",cellDates:true});
  const has=n=>XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:""}).some(r=>r.some(c=>String(c).trim()!==""));
  const sh=wb.SheetNames.find(has);if(!sh)return toast("File kosong");
  CMS={mode:"new",wb,buf};loadSheet(sh);const base=f.name.replace(/\.[^.]+$/,"");CMS.name=/^sheet\d*$/i.test(sh)?base:sh;CMS.icon="";openCM()
 }catch(err){toast("File Excel tidak bisa dibaca")}};
document.addEventListener("change",e=>{if(e.target.id==="cmsh"&&CMS){const nm=$("#cmn").value;loadSheet(e.target.value);renderCols();$("#cmn").value=nm}});
$("#cmBtn").onclick=()=>{const d=(D.menus||[]).find(m=>m.cid===cur);if(!d)return;
 CMS={mode:"edit",cid:d.cid,name:d.name,icon:d.icon,cols:M[cur].f.filter(f=>f[2]!=="img").map(f=>({key:f[0],label:f[1],fmt:f[3]==="rp"?"rp":f[2]==="number"?"n":f[2]==="date"?"d":"",ex:""})),body:[]};openCM()};
$("#cmx").onclick=()=>$("#cm").classList.remove("open");
$("#cm").onclick=e=>{if(e.target.id==="cm")$("#cm").classList.remove("open")};
$("#cmd").onclick=()=>{const i=(D.menus||[]).findIndex(m=>m.cid===CMS.cid),d=D.menus[i];if(!d||!confirm("Hapus menu \""+d.name+"\" beserta seluruh datanya? Tindakan ini tidak bisa dibatalkan."))return;
 $("#cm").classList.remove("open");
 if(ONLINE&&d._id){api(`/data?c=menus&id=${d._id}`,{method:"DELETE"}).then(()=>{location.hash="#dashboard";return pull(true,true)}).then(()=>toast("Menu dihapus")).catch(werr)}
 else{D.menus.splice(i,1);delete D[d.cid];syncMenus();location.hash="#dashboard";route();toast("Menu dihapus")}};
async function createMenu(def,rows){
 if(!ONLINE){D.menus.push(def);D[def.cid]=rows;syncMenus();location.hash="#"+def.cid;route();toast(`✔ Menu dibuat: ${rows.length} baris`);return}
 lastOwn=Date.now();toast("⏳ Mengunggah "+rows.length+" baris…");
 try{await api("/data",{method:"POST",body:JSON.stringify({c:"menus",rows:[def]})});await addMany(def.cid,rows);location.hash="#"+def.cid;toast(`✔ Menu dibuat: ${rows.length} baris`)}catch(e){werr(e)}}
$("#cms").onclick=async()=>{
 const name=$("#cmn").value.trim();if(!name)return toast("Isi nama menu dulu");
 const icon=$("#cmi").value.trim()||"📑",ls=[...document.querySelectorAll("#cmc [data-l]")].map(x=>x.value.trim()),fs=[...document.querySelectorAll("#cmc [data-f]")].map(x=>x.value);
 const cols=CMS.cols.map((c,i)=>[c.key||keyOf(i),ls[i]||c.label,fs[i]==="n"||fs[i]==="rp"?"number":fs[i]==="d"?"date":"",fs[i]==="rp"?"rp":""]);
 if(CMS.mode==="edit"){const i=D.menus.findIndex(m=>m.cid===CMS.cid);$("#cm").classList.remove("open");updRow("menus",i,{cid:CMS.cid,name,icon,cols:JSON.stringify(cols)});if(!ONLINE){syncMenus();route()}return}
 const S0=CMS,done=window.GA_busy?GA_busy("Membaca foto…"):()=>{};let imgs=new Map();
 try{imgs=await GA_xlImages(S0.buf,S0.sheet)}finally{done()}
 let np=0;const rows=[];S0.body.forEach((r,n)=>{const o={};cols.forEach((c,i)=>{const v=conv(r[i],fs[i]);if(v!==undefined)o[c[0]]=v});
  const ph=imgs.get(S0.rowNo[n]);if(ph&&ph.length){o.foto=ph.slice(0,MAXF).join("|");np+=Math.min(MAXF,ph.length)}
  if(Object.keys(o).length)rows.push(o)});
 if((imgs.total||0)>np)alert(`⚠ ${imgs.total-np} foto tidak terpasang ke baris.`);
 const def={cid:"x"+Math.random().toString(36).slice(2,10).replace(/[^a-z0-9]/g,"a"),name,icon,cols:JSON.stringify(cols)};
 $("#cm").classList.remove("open");await createMenu(def,rows)};
syncMenus();

