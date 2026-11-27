
/* PEMBACA GAMBAR XLSX (cadangan) — membaca zip + drawing XML langsung, tanpa library.
   Dipakai bila ExcelJS belum termuat, gagal membuka file, atau tidak menemukan gambar. */
(()=>{
"use strict";
async function unzip(buf){
 const u=new Uint8Array(buf),v=new DataView(u.buffer,u.byteOffset,u.byteLength);
 let e=u.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw new Error("bukan zip");
 const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const files=new Map(),dec=new TextDecoder();
 for(let i=0;i<n;i++){
  const method=v.getUint16(p+10,true),csize=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true);
  files.set(dec.decode(u.subarray(p+46,p+46+nl)),{method,csize,off});p+=46+nl+xl+cl}
 const read=async name=>{const f=files.get(name);if(!f)return null;
  const start=f.off+30+v.getUint16(f.off+26,true)+v.getUint16(f.off+28,true),data=u.slice(start,start+f.csize);
  if(f.method===0)return data;
  return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer())};
 return{files,read}}
const resolve=(from,t)=>{if(t[0]==="/")return t.slice(1);const a=from.split("/").slice(0,-1);for(const s of t.split("/")){if(s==="..")a.pop();else if(s!==".")a.push(s)}return a.join("/")};
const tags=(node,name)=>[...node.getElementsByTagNameNS("*",name)];
const rid=(el,name)=>el.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships",name);
async function xml(z,path){const b=await z.read(path);return b?new DOMParser().parseFromString(new TextDecoder().decode(b),"application/xml"):null}
async function rels(z,path){
 const a=path.split("/"),f=a.pop(),d=await xml(z,[...a,"_rels",f+".rels"].join("/")),m=new Map();
 if(d)tags(d,"Relationship").forEach(r=>m.set(r.getAttribute("Id"),{type:r.getAttribute("Type")||"",path:resolve(path,r.getAttribute("Target")||"")}));
 return m}
/* hasil: [{r,c,buffer,extension}] — r dan c berbasis 0, sesuai pojok kiri-atas gambar */
async function read(buf,sheet){
 const z=await unzip(buf),wb=await xml(z,"xl/workbook.xml");if(!wb)return[];
 const s=tags(wb,"sheet").find(x=>x.getAttribute("name")===sheet);if(!s)return[];
 const ws=(await rels(z,"xl/workbook.xml")).get(rid(s,"id"));if(!ws)return[];
 const out=[];
 for(const dr of (await rels(z,ws.path)).values()){
  if(!/\/drawing$/.test(dr.type))continue;
  const d=await xml(z,dr.path);if(!d)continue;const map=await rels(z,dr.path);
  for(const a of [...tags(d,"twoCellAnchor"),...tags(d,"oneCellAnchor")]){
   const from=tags(a,"from")[0],blip=tags(a,"blip")[0];if(!from||!blip)continue;
   const med=map.get(rid(blip,"embed"));if(!med)continue;const buffer=await z.read(med.path);if(!buffer)continue;
   out.push({r:+tags(from,"row")[0].textContent,c:+tags(from,"col")[0].textContent,buffer,extension:med.path.split(".").pop().toLowerCase()})}}
 return out}
/* jumlah berkas gambar di dalam workbook — untuk mendeteksi gambar yang tidak terbaca */
async function mediaCount(buf){try{return[...(await unzip(buf)).files.keys()].filter(n=>/^xl\/media\/.+/.test(n)).length}catch(e){return 0}}
window.GA_xlsxImages={read,mediaCount};
})();

