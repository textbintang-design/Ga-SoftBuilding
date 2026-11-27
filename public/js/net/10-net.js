
/* JARINGAN — login PIN, sinkronisasi data & presence via Netlify Functions (/api) */
let TOK="",ME="",CID=Math.random().toString(36).slice(2,12),VER="0",ONLINE=false,STARTED=false,PEERS=[],lastPg="",lastOwn=0;
const COLS=Object.keys(M);
async function api(path,opt={}){
 const r=await fetch("/api"+path,{...opt,headers:{"content-type":"application/json",...(TOK?{authorization:"Bearer "+TOK}:{}),...(opt.headers||{})}});
 if(r.status===401){logout();throw{code:"unauthorized"}}
 if(!r.ok)throw{code:r.status,message:(await r.json().catch(()=>({}))).error};
 return r.json()}
const werr=e=>toast("Tidak bisa menyimpan"+(e&&e.message?": "+e.message:""));
/* Foto selalu diunggah dulu (js/photos/upload.js), baru barisnya disimpan. */
function addRow(k,o){if(!ONLINE){D[k].push(o);route();return}lastOwn=Date.now();
 GA_photos.rows([o]).then(rows=>api("/data",{method:"POST",body:JSON.stringify({c:k,rows})})).then(()=>pull(true,true)).catch(werr)}
function updRow(k,i,o){const r=D[k][i];if(!r)return;if(ONLINE&&r._id){lastOwn=Date.now();
 GA_photos.rows([o]).then(([row])=>api(`/data?c=${k}&id=${r._id}`,{method:"PUT",body:JSON.stringify({row})})).then(()=>{toast("✔ Perubahan disimpan");return pull(true,true)}).catch(werr)}else{Object.assign(r,o);route();toast("✔ Perubahan disimpan")}}
/* Melempar error bila gagal, supaya import tidak pernah melapor "berhasil" padahal tidak tersimpan. */
async function addMany(k,rows){if(!ONLINE){rows.forEach(o=>D[k].push(o));return}lastOwn=Date.now();let saved=0;
 try{
  const ready=await GA_photos.rows(rows,(a,b)=>{lastOwn=Date.now();toast(`⏳ Mengunggah foto ${a}/${b}…`)});
  for(const part of GA_photos.batches(ready)){await api("/data",{method:"POST",body:JSON.stringify({c:k,rows:part})});saved+=part.length;lastOwn=Date.now()}
 }catch(e){await pull(true,true).catch(()=>{});
  throw{code:e&&e.code,message:`${saved} dari ${rows.length} baris tersimpan. ${(e&&e.message)||"Koneksi atau server bermasalah"}`}}
 await pull(true,true).catch(()=>{})}
function delRow(k,i){const r=D[k][i];if(!r)return;if(ONLINE&&r._id){lastOwn=Date.now();api(`/data?c=${k}&id=${r._id}`,{method:"DELETE"}).then(()=>pull(true,true)).catch(werr)}else{D[k].splice(i,1);route()}}
async function pull(force,quiet){const r=await api("/data?v="+(force?"0":VER));if(r.same)return;VER=r.version;COLS.forEach(k=>D[k]=r.data[k]||[]);Object.keys(r.data).forEach(k=>{if(!COLS.includes(k))D[k]=r.data[k]});syncMenus();if(!quiet&&Date.now()-lastOwn>5000)toast("🔄 Data diperbarui rekan");route()}
function setNet(){const e=$("#net");e.className="net"+(ONLINE?" on":"");e.innerHTML=ONLINE?`<i></i>${esc(ME||"Anda")} · ${Math.max(1,PEERS.length)} online`:"<i></i>Mode lokal · tidak dibagikan"}
async function heartbeat(){if(!ONLINE)return;try{const r=await api("/presence",{method:"POST",body:JSON.stringify({id:CID,pg:window.pg||"dashboard",name:ME})});PEERS=r.peers.map(p=>({isMe:p.id===CID,name:p.name,presence:{pg:p.pg}}));setNet();dots()}catch(e){}}
function setPres(){if(ONLINE&&window.pg&&window.pg!==lastPg){lastPg=window.pg;heartbeat()}}
function dots(){document.querySelectorAll("nav a").forEach(a=>{const ps=PEERS.filter(p=>!p.isMe&&p.presence.pg===a.dataset.r);let b=a.querySelector(".pc");if(ps.length){if(!b){b=document.createElement("b");b.className="pc";a.appendChild(b)}b.textContent=ps.length;b.title=ps.map(p=>p.name).join(", ")}else if(b)b.remove()})}
function logout(){try{localStorage.removeItem("ga_tok")}catch(e){}location.reload()}
function showLogin(m){$("#login").classList.add("open");$("#lerr").textContent=m||"";const n=$("#lname");try{n.value=localStorage.getItem("ga_name")||""}catch(e){}}
async function start(){
 if(STARTED)return;
 try{await pull(true,true);ONLINE=true}catch(e){if(e.code==="unauthorized")return;toast("API tidak terjangkau, memakai mode lokal");setNet();return}
 STARTED=true;$("#lo").style.display="";setNet();toast("🟢 Terhubung ke server");heartbeat();
 setInterval(()=>{if(!document.hidden)pull().catch(()=>{})},30000);setInterval(()=>{if(!document.hidden)heartbeat()},60000)}
async function boot(){
 try{TOK=localStorage.getItem("ga_tok")||"";ME=localStorage.getItem("ga_name")||""}catch(e){}
 if(!TOK){showLogin();return}
 start()}
$("#lgo").onclick=async()=>{
 const nm=$("#lname").value.trim(),pw=$("#lpass").value;if(!nm||!pw)return $("#lerr").textContent="Isi nama dan PIN";
 try{const r=await fetch("/api/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({pin:pw})});
  if(r.status===401)return $("#lerr").textContent="PIN salah";
  if(!r.ok){const m=await r.json().catch(()=>({}));return $("#lerr").textContent=r.status===404?"Error 404: Backend /api belum aktif di Netlify. Pastikan folder netlify/functions ikut ter-deploy.":r.status===500?"Error 500: "+(m.error||"lihat Functions log di Netlify")+" - isi ADMIN_PIN di Environment variables lalu deploy ulang.":"Error "+r.status+": "+(m.error||"gagal login")}const j=await r.json();TOK=j.token;ME=nm;
  try{localStorage.setItem("ga_tok",TOK);localStorage.setItem("ga_name",ME)}catch(e){}
  $("#login").classList.remove("open");start()
 }catch(e){$("#lerr").textContent="Jangan buka file HTML langsung. Buka lewat alamat situs Netlify Anda."}};
$("#llocal").onclick=()=>{$("#login").classList.remove("open");setNet()};
$("#lo").onclick=logout;

