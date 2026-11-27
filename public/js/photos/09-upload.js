
/* FOTO — unggah ke Netlify Blobs sebelum baris disimpan.
   Satu foto = satu request, sehingga request data tetap kecil (batas Netlify Functions 6 MB). */
(()=>{
"use strict";
const DATA_RE=/^data:image\/(jpeg|png|gif|webp);base64,/;
const DOC_RE=/data:image\/(?:jpeg|png|gif|webp);base64,[A-Za-z0-9+\/=]+/g;
const cache=new Map(); /* dataURL -> url server: foto yang sama tidak diunggah dua kali */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function send(data){
 if(cache.has(data))return cache.get(data);
 for(let n=1;;n++){
  try{const r=await api("/photo",{method:"POST",body:JSON.stringify({data})});cache.set(data,r.url);return r.url}
  catch(e){
   /* 4xx (selain 429) tidak akan berhasil walau diulang */
   const fatal=e&&(e.code==="unauthorized"||(typeof e.code==="number"&&e.code<500&&e.code!==429));
   if(fatal||n>=4)throw e;await wait(600*2**(n-1))}}}
async function pool(items,size,fn){
 let i=0,fail=null;
 await Promise.all(Array.from({length:Math.min(size,items.length)},async()=>{
  while(i<items.length&&!fail){const x=items[i++];try{await fn(x)}catch(e){fail=e}}}));
 if(fail)throw fail}
/* Mengembalikan SALINAN baris dengan foto base64 diganti URL /api/photo/<id>. Gagal satu = lempar error. */
async function rows(list,onProgress){
 const todo=[...new Set(list.flatMap(o=>o.foto?String(o.foto).split("|").filter(x=>DATA_RE.test(x)):[]))],map=new Map();let done=0;
 await pool(todo,4,async d=>{map.set(d,await send(d));done++;if(onProgress)onProgress(done,todo.length)});
 return list.map(o=>o.foto?{...o,foto:String(o.foto).split("|").map(x=>map.get(x)||x).join("|")}:o)}
/* Foto yang tertanam di HTML dokumen */
async function html(src){
 const map=new Map();
 await pool([...new Set(String(src||"").match(DOC_RE)||[])],4,async d=>{map.set(d,await send(d))});
 return String(src||"").replace(DOC_RE,d=>map.get(d)||d)}
/* Pecah baris per maks 100 baris DAN maks ~1 MB per request */
function batches(list,maxRows=100,maxBytes=1e6){
 const out=[];let cur=[],size=0;
 for(const o of list){const n=new Blob([JSON.stringify(o)]).size;
  if(cur.length&&(cur.length>=maxRows||size+n>maxBytes)){out.push(cur);cur=[];size=0}
  cur.push(o);size+=n}
 if(cur.length)out.push(cur);return out}
window.GA_photos={rows,html,batches};
})();

