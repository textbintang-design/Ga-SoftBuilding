
/* GA Maju v2 — add-on (sudah digabung ke halaman ini) */
(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const p2=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
const initials=n=>(String(n).trim().split(/\s+/).slice(0,2).map(w=>w[0]||"").join("")||"?").toUpperCase();
const opts=(a,v)=>a.map(o=>`<option${o===v?" selected":""}>${esc(o)}</option>`).join("");
const fsize=b=>b<1024?b+" B":b<1048576?(b/1024).toFixed(1)+" KB":(b/1048576).toFixed(1)+" MB";

/* ---------- Preferensi & profil ---------- */
const PF=Object.assign({theme:"system",scheme:"emerald",density:"comfortable",lang:"id",pref:true,taskNotif:true,secAlert:true,digest:false},LS.get("ga_prefs",{}));
const PROF=Object.assign({name:(typeof ME!=="undefined"&&ME)||"Admin GA",email:"",bio:"",avatar:""},LS.get("ga_profile",{}));
const LOC={id:"id-ID",es:"es-ES",en:"en-US",zh:"zh-CN"},LI={es:0,en:1,zh:2};

/* ---------- Kamus bahasa (kunci = teks Indonesia) ---------- */
const DICT={
"Dashboard":["Panel","Dashboard","仪表板"],"Aset":["Activos","Assets","资产"],"Aset Kendaraan":["Vehículos","Vehicle Assets","车辆资产"],"Service Kendaraan":["Servicio de vehículos","Vehicle Service","车辆保养"],"Asset APAR":["Extintores","Fire Extinguishers","灭火器"],"Asuransi":["Seguros","Insurance","保险"],"Asuransi Kendaraan":["Seguro de vehículos","Vehicle Insurance","车辆保险"],"Laptop":["Portátiles","Laptops","笔记本电脑"],"Aset Tambahan":["Activos adicionales","Additional Assets","其他资产"],"Peralatan":["Equipos","Equipment","设备"],"Area":["Áreas","Areas","区域"],"Keuangan":["Finanzas","Finance","财务"],"Pengeluaran":["Gastos","Expenses","支出"],"Pengajuan":["Solicitudes","Requests","申请"],"Pengajuan & Kasbon":["Solicitudes y anticipos","Requests & Cash Advance","申请与预支"],"Operasional":["Operaciones","Operations","运营"],"Proyek":["Proyectos","Projects","项目"],"Recap Pengeluaran":["Resumen de gastos","Expense Recap","支出汇总"],"Menu Kustom":["Menú personalizado","Custom Menu","自定义菜单"],"Entitas / PT":["Entidades / PT","Entities / PT","实体 / PT"],"Dokumen":["Documentos","Documents","文档"],
"Akun":["Cuenta","Account","账户"],"Pengguna":["Usuarios","Users","用户"],"Profil Saya":["Mi perfil","My Profile","我的资料"],"Agenda & Folder":["Agenda y carpetas","Agenda & Folders","日程与文件夹"],"Kalender":["Calendario","Calendar","日历"],"Folder":["Carpetas","Folders","文件夹"],
"Tambah Data":["Añadir datos","Add Data","添加数据"],"Import Excel":["Importar Excel","Import Excel","导入 Excel"],"Export Excel":["Exportar Excel","Export Excel","导出 Excel"],"Template":["Plantilla","Template","模板"],
"Beranda":["Inicio","Home","首页"],"Semua":["Todos","All","全部"],"Aktif":["Activo","Active","启用"],"Nonaktif":["Inactivo","Inactive","停用"],"Diundang":["Invitado","Invited","已邀请"],
"Cari nama atau email…":["Buscar nombre o correo…","Search name or email…","搜索姓名或邮箱…"],"Cari…":["Buscar…","Search…","搜索…"],"Tambah Pengguna":["Añadir usuario","Add User","添加用户"],"Ubah pengguna":["Editar usuario","Edit user","编辑用户"],
"Nama":["Nombre","Name","姓名"],"Departemen":["Departamento","Department","部门"],"Terakhir aktif":["Última actividad","Last active","最近活跃"],"Aksi":["Acciones","Actions","操作"],"Simpan":["Guardar","Save","保存"],"Batal":["Cancelar","Cancel","取消"],"Hapus":["Eliminar","Delete","删除"],"Ubah":["Editar","Edit","编辑"],
"Kelola pengguna, role, dan status akses":["Gestiona usuarios, roles y acceso","Manage users, roles and access","管理用户、角色与权限"],"Pengaturan profil, preferensi, dan tampilan":["Perfil, preferencias y apariencia","Profile, preferences and appearance","资料、偏好与外观"],
"Profil":["Perfil","Profile","资料"],"Foto profil":["Foto de perfil","Avatar","头像"],"Unggah foto":["Subir foto","Upload photo","上传照片"],"Simpan profil":["Guardar perfil","Save profile","保存资料"],
"Preferensi":["Preferencias","Preferences","偏好设置"],"Preferensi umum":["Preferencias generales","General preferences","常规偏好"],"Notifikasi tugas":["Notificaciones de tareas","Task notifications","任务通知"],"Peringatan keamanan":["Alertas de seguridad","Security alerts","安全提醒"],"Ringkasan mingguan":["Resumen semanal","Weekly digest","每周摘要"],
"Tampilan":["Apariencia","Appearance","外观"],"Tema":["Tema","Theme","主题"],"Terang":["Claro","Light","浅色"],"Gelap":["Oscuro","Dark","深色"],"Sistem":["Sistema","System","跟随系统"],"Skema warna":["Esquema de color","Color scheme","配色方案"],"Kepadatan":["Densidad","Density","密度"],"Kompak":["Compacto","Compact","紧凑"],"Nyaman":["Cómodo","Comfortable","舒适"],"Lega":["Espacioso","Spacious","宽松"],"Bahasa":["Idioma","Language","语言"],
"Kalender":["Calendario","Calendar","日历"],"Tanggal dipilih":["Fecha seleccionada","Selected date","所选日期"],"Daftar agenda":["Lista de eventos","Event list","日程列表"],"Agenda mendatang":["Próximos eventos","Upcoming events","即将到来"],"Tambah Agenda":["Añadir evento","Add Event","添加日程"],"Tidak ada agenda":["Sin eventos","No events","暂无日程"],"Hari ini":["Hoy","Today","今天"],"Lihat tugas":["Ver tareas","View tasks","查看任务"],
"Folder Baru":["Nueva carpeta","New Folder","新建文件夹"],"Unggah berkas":["Subir archivos","Upload files","上传文件"],"Tambah Kendaraan":["Añadir vehículo","Add Vehicle","添加车辆"],"Filter":["Filtros","Filters","筛选"],"Reset":["Restablecer","Reset","重置"],"Lengkapi profil":["Completa tu perfil","Complete your profile","请完善资料"]};
const t=s=>{const e=DICT[s];return(PF.lang==="id"||!e)?s:e[LI[PF.lang]]};

/* ---------- Ikon ---------- */
const IP={
user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
folder:'<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>',
bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
up:'<path d="m18 15-6-6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',l:'<path d="m15 18-6-6 6-6"/>',r:'<path d="m9 18 6-6-6-6"/>',
edit:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
plus:'<path d="M5 12h14M12 5v14"/>',
dl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
up2:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
filter:'<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>'};
const ic=n=>`<svg class="ic-svg" viewBox="0 0 24 24" aria-hidden="true">${IP[n]}</svg>`;

/* ---------- Tema / skema warna / density ---------- */
const STL="--ok-bg:#cfe6d6;--ok-tx:#0a4a37;--wn-bg:#f1de9c;--wn-tx:#5e4200;--bd-bg:#f0c7bf;--bd-tx:#7a1f14";
const STD="--ok-bg:#1d4a39;--ok-tx:#bff0d6;--wn-bg:#4d3f17;--wn-tx:#f6df9a;--bd-bg:#55231d;--bd-tx:#ffc9c0";
/* urutan: bg, nl, nd, ink, mut, em, em2, gold, on-em */
const PAL={
emerald:{sw:"#0f6b4f",L:["#ece1c9","#fbf5e6","#c7b68e","#0b3b2e","#3d594e","#0f6b4f","#0a4a37","#b08a2e","#f6efdc"],D:["#0f2b23","#173d32","#071a14","#f1e6c8","#b9c9bb","#6fd1a6","#3fae83","#e0c07a","#06241b"]},
blue:{sw:"#1d4ed8",L:["#dde6f3","#f5f9ff","#b3c0d8","#0e2a52","#475a78","#1d4ed8","#1e3a8a","#b08a2e","#eef4ff"],D:["#0f1a2e","#182945","#070d1a","#e4ecfa","#aebbd2","#7fb0ff","#4f8be8","#e0c07a","#071327"]},
rose:{sw:"#be185d",L:["#f3dfe3","#fff3f5","#d3b3ba","#4a1626","#6e4452","#be185d","#831843","#b08a2e","#fff1f5"],D:["#2a131b","#3a1c27","#14070b","#fbe5ec","#d6b3bf","#fb7aa8","#e0457f","#e0c07a","#2a0713"]},
white:{sw:"#111827",L:["#eef0f3","#ffffff","#c5cad3","#1f2937","#4b5563","#111827","#000000","#92701f","#f9fafb"],D:["#1b1f26","#262c36","#0e1116","#eef1f5","#aab2bf","#e5e7eb","#9ca3af","#e0c07a","#0f172a"]},
slate:{sw:"#52627f",L:["#dfe4ea","#f4f7fa","#b5bec9","#1e293b","#475569","#52627f","#334155","#92701f","#f1f5f9"],D:["#18202c","#222c3b","#0b1018","#e6ecf4","#a9b6c8","#9db2d6","#7189b3","#e0c07a","#0d1520"]},
red:{sw:"#c62828",L:["#f1dcd6","#fff3ef","#cfb0a8","#4a1410","#6e443e","#c62828","#8e1b1b","#b08a2e","#fff2ef"],D:["#2a1311","#3a1c19","#130707","#fbe6e1","#d6b3ad","#ff7a6e","#e0483a","#e0c07a","#2a0805"]}};
const KEYS=["--bg","--nl","--nd","--ink","--mut","--em","--em2","--gold","--on-em"];
let themeCSS="";
for(const [name,p] of Object.entries(PAL))for(const [mode,arr,st] of [["light",p.L,STL],["dark",p.D,STD]])
 themeCSS+=`:root[data-mode=${mode}]${name==="emerald"?"":"[data-scheme="+name+"]"}{color-scheme:${mode};${KEYS.map((k,i)=>k+":"+arr[i]).join(";")};${st};--line:color-mix(in srgb,var(--ink) 16%,transparent)}\n`;
const mq=matchMedia("(prefers-color-scheme:dark)");
function applyPrefs(){const r=document.documentElement;r.dataset.mode=PF.theme==="system"?(mq.matches?"dark":"light"):PF.theme;r.dataset.scheme=PF.scheme;r.dataset.density=PF.density;r.lang=PF.lang}
mq.addEventListener("change",()=>{if(PF.theme==="system")applyPrefs()});
const savePF=()=>LS.set("ga_prefs",PF);
applyPrefs();

/* ---------- CSS ---------- */
const css=document.createElement("style");css.id="ga-v2-css";
css.textContent=themeCSS+`
/* kursor: bawaan sistem, tanpa efek */
*,*::before,*::after{cursor:default!important}
input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]),textarea{cursor:text!important}
/* kepadatan */
:root[data-density=compact] td{padding:6px 12px}:root[data-density=compact] th{padding:8px 12px}:root[data-density=compact] .card{padding:12px}
:root[data-density=compact] nav a{padding:6px 10px;margin:1px 0}:root[data-density=compact] main{padding-top:16px}:root[data-density=compact] .grid{gap:12px}:root[data-density=compact] .stat b{font-size:22px}
:root[data-density=spacious] td{padding:18px 16px}:root[data-density=spacious] th{padding:16px}:root[data-density=spacious] .card{padding:26px}
:root[data-density=spacious] nav a{padding:13px 14px;margin:5px 0}:root[data-density=spacious] .grid{gap:26px}
/* banner mengikuti skema warna */
:root:not([data-scheme=emerald]) .bn-slide[data-k=emerald]{--fg:var(--on-em);--ac:color-mix(in srgb,var(--on-em) 70%,var(--gold));--g:radial-gradient(120% 140% at 85% 0%,var(--em) 0%,var(--em2) 55%,color-mix(in srgb,var(--em2) 45%,#000) 100%)}
:root:not([data-scheme=emerald]) .bn-slide[data-k=ink]{--ac:#fff;--g:linear-gradient(135deg,color-mix(in srgb,var(--em2) 40%,#000) 0%,var(--em2) 70%,var(--em) 130%)}
.bn-pic{position:absolute;right:clamp(78px,10vw,130px);top:50%;transform:translateY(-50%);width:min(26%,210px);aspect-ratio:1;color:var(--ac);pointer-events:none}
.bn-pic svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;opacity:.9}
@media(max-width:1100px){.bn-pic{display:none}}
/* sidebar hybrid: rail ikon, melebar saat hover, tombol pin = #coll */
@media(min-width:861px){
body.mini aside{transition:width .25s,box-shadow .25s}
body.mini aside:hover{width:260px;margin-right:-188px;padding:20px 14px;z-index:42;box-shadow:var(--raise)}
body.mini aside:hover nav a{font-size:14px;justify-content:flex-start;padding:10px 12px}
body.mini aside:hover .grp{display:flex!important}
body.mini aside:hover .logo div,body.mini aside:hover .acct-t{display:block!important}
body.mini aside:hover .net{display:flex!important}
body.mini aside:hover #newMenu{display:block!important}
body.mini aside:not(:hover) .acct-t,body.mini aside:not(:hover) .nb{display:none!important}
body.mini aside:not(:hover) .acct{justify-content:center;padding:6px 0}}
.acct{display:flex;align-items:center;gap:10px;margin:0 6px 10px;padding:8px 10px;border-radius:16px;box-shadow:var(--inset-s);text-decoration:none;color:var(--ink)}
.acct-t{min-width:0}.acct-t b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.acct-t small{display:block;color:var(--mut);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.av{flex:none;width:36px;height:36px;border-radius:50%;display:inline-grid;place-items:center;font:700 13px var(--serif);background:var(--bg);box-shadow:var(--inset-s);color:var(--em);overflow:hidden}
.av img{width:100%;height:100%;object-fit:cover;display:block}.av.big{width:84px;height:84px;font-size:26px}
.nb{margin-left:auto;font-size:11px;border-radius:99px;padding:1px 8px;background:var(--em);color:var(--on-em)}
/* breadcrumb */
.crumb ol{list-style:none;margin:0 0 6px;padding:0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12.5px;color:var(--mut)}
.crumb li{display:inline-flex;align-items:center;gap:6px}.crumb li+li::before{content:"/";opacity:.5}
.crumb a{color:var(--mut);text-decoration:none;display:inline-flex;align-items:center;gap:4px}.crumb a:hover{color:var(--em);text-decoration:underline}.crumb [aria-current]{color:var(--em);font-weight:700}
/* pill tabs (flexbox) + toolbar */
.pills{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.pill{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:99px;padding:8px 14px;font-size:13px;font-weight:600;background:var(--bg);color:var(--ink);box-shadow:var(--raise-s)}
.pill small{border-radius:99px;padding:0 8px;font-size:11.5px;background:var(--line)}
.pill[aria-selected=true],.pill[aria-checked=true]{box-shadow:var(--inset-s);color:var(--em)}
.pill[aria-selected=true] small{background:var(--em);color:var(--on-em)}
.pill .dot-c{width:12px;height:12px;border-radius:50%;display:inline-block}
.tbar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:14px}.tbar .grow{flex:1}
.tbar select{width:auto;min-width:150px}
.srch{position:relative;flex:1 1 220px;max-width:360px}.srch input{padding-left:40px}
.srch svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--mut);pointer-events:none}
.sort{all:unset;display:inline-flex;gap:6px;align-items:center;font:inherit;font-weight:700;letter-spacing:inherit;color:inherit}
.sort:focus-visible{outline:3px solid var(--em);outline-offset:3px;border-radius:6px}
.sa{display:inline-flex;flex-direction:column;gap:0;line-height:0}.sa svg{width:11px;height:11px;stroke:currentColor;fill:none;stroke-width:3;opacity:.3}.sa svg.on{opacity:1;color:var(--em)}
.pgn{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:14px;font-size:13px}
.pg-ctl{display:flex;flex-wrap:wrap;gap:14px;align-items:center}.pg-n{display:flex;gap:6px;align-items:center}
.pg-s{display:inline-flex;align-items:center;gap:8px;margin:0;font-weight:600;font-size:13px}.pgn select,.pgn input{width:auto;padding:7px 10px;min-width:0}.pgn input{width:68px}
.pg-b{min-width:38px;height:38px;border:0;border-radius:12px;background:var(--bg);color:var(--ink);box-shadow:var(--raise-s);display:inline-grid;place-items:center;font-weight:600}
.pg-b.on{box-shadow:var(--inset-s);color:var(--em)}.pg-b:disabled{opacity:.4}.pg-e{padding:0 4px;color:var(--mut)}
/* filter bar kendaraan (collapsible) */
.vfp{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s;margin-bottom:14px}.vfp.open{grid-template-rows:1fr}.vfp>div{overflow:hidden;min-height:0}
.vfi{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));padding:16px;align-items:end}
.vfi .rg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.vfi label{margin:0 0 6px}
/* user table */
.un{display:flex;align-items:center;gap:12px}.un small{display:block;color:var(--mut);font-size:12px}
.ib{background:none;border:0;padding:8px;border-radius:50%;color:var(--mut);min-width:38px;min-height:38px;display:inline-grid;place-items:center}
.ib:hover{color:var(--em);box-shadow:var(--inset-s)}.ib.dg:hover{color:var(--bd-tx)}
.derr{color:var(--bd-tx);font-size:13px;min-height:18px;margin-top:8px}.dact{display:flex;gap:10px;justify-content:flex-end;margin-top:14px}
button.btn.pri{background:linear-gradient(145deg,var(--em),var(--em2));color:var(--on-em)}
textarea{width:100%;padding:11px 14px;border-radius:12px;border:0;color:var(--ink);background:var(--bg);box-shadow:var(--inset-s);font:inherit;min-height:92px;resize:vertical}
textarea:focus{outline:none;box-shadow:var(--inset-s),0 0 0 3px var(--em)}
/* notifikasi */
.ntf{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:18px}
.ntf-ic{position:relative;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;box-shadow:var(--inset-s);color:var(--em)}.ntf-ic .ic-svg{width:1.4em;height:1.4em}
.ntf-ic b{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:99px;display:grid;place-items:center;padding:0 6px;font-size:12px;background:var(--em);color:var(--on-em)}
.ntf-t{flex:1;min-width:180px}.ntf-t small{display:block;color:var(--mut);font-size:13px}
/* switch + profil */
.sw{display:inline-block;position:relative;width:48px;height:28px;margin:0;flex:none}
.sw input{position:absolute;opacity:0;width:100%;height:100%;margin:0;padding:0;z-index:1;box-shadow:none}
.sw span{position:absolute;inset:0;border-radius:99px;background:var(--bg);box-shadow:var(--inset-s);transition:background .25s}
.sw span::after{content:"";position:absolute;top:4px;left:4px;width:20px;height:20px;border-radius:50%;background:var(--mut);transition:transform .25s,background .25s}
.sw input:checked+span{background:var(--em)}.sw input:checked+span::after{transform:translateX(20px);background:var(--on-em)}
.sw input:focus-visible+span{outline:3px solid var(--em);outline-offset:3px}
.prof{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));align-items:start}
.pf-top{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:6px}
.prow{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--line)}.prow:last-child{border:0}.prow small{display:block;color:var(--mut);font-size:12px}
.pg{margin:14px 0}.pg>b{display:block;font-size:13px;margin-bottom:8px}
/* kalender */
.cal{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(280px,1fr);gap:18px;align-items:start}
.cal-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap}.cal-h h3{margin:0;text-transform:capitalize}
.cal-g{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.cal-w{font-size:12px;font-weight:700;text-align:center;color:var(--mut);padding:6px 0}
.cal-d{aspect-ratio:1;min-height:44px;border:0;border-radius:14px;background:var(--bg);color:var(--ink);box-shadow:var(--raise-s);font-weight:600;position:relative;display:grid;place-items:center}
.cal-d.t{color:var(--em);outline:2px solid var(--em);outline-offset:-2px}.cal-d.s{box-shadow:var(--inset-s);color:var(--em)}
.cal-d i{position:absolute;bottom:5px;display:flex;gap:3px}.cal-d i s{width:5px;height:5px;border-radius:50%;background:var(--em)}.cal-d i s.a{background:var(--bd-tx)}
.cal-side{display:grid;gap:18px}.cal-big{font:700 22px var(--serif);text-transform:capitalize}
.evl{display:grid;gap:10px;margin-top:12px}
.evc{display:flex;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:16px;box-shadow:var(--raise-s);border-left:5px solid var(--em)}
.evc[data-cat=Servis]{border-left-color:var(--gold)}.evc[data-cat=Tenggat]{border-left-color:var(--bd-tx)}.evc[data-cat=Lainnya]{border-left-color:var(--mut)}
.evc b{display:block}.evc small{color:var(--mut);font-size:12.5px}.evc p{margin:4px 0 0;font-size:13px}
.upl{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px}.upl button{width:100%;display:flex;justify-content:space-between;gap:10px;text-align:left;border:0;border-radius:12px;padding:10px 12px;background:var(--bg);color:var(--ink);box-shadow:var(--raise-s);font-size:13.5px}
.evf{display:grid;gap:2px;margin-top:12px}
@media(max-width:860px){.cal{grid-template-columns:1fr}}
/* folder */
.fgrid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}.fgrid.list{grid-template-columns:1fr}
.fcard{padding:16px;border-radius:20px;box-shadow:var(--raise-s);display:flex;flex-direction:column;gap:10px;background:var(--bg);color:var(--ink)}
.fgrid.list .fcard{flex-direction:row;align-items:center}.fgrid.list .fthumb{width:56px;flex:none;aspect-ratio:1}
.fcard:hover{box-shadow:var(--inset-s)}.fcard .fm{color:var(--mut);font-size:12.5px}.fcard b{word-break:break-word}
.fic{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;color:#fff;flex:none}
.fact{display:flex;gap:4px;margin-top:auto}.fgrid.list .fact{margin:0 0 0 auto}
.fthumb{aspect-ratio:4/3;border-radius:14px;overflow:hidden;display:grid;place-items:center;box-shadow:var(--inset-s);font:700 18px var(--serif);color:var(--em)}.fthumb img{width:100%;height:100%;object-fit:cover}
.fzone{border:2px dashed var(--line);border-radius:20px;padding:16px;margin-bottom:16px;text-align:center;color:var(--mut);font-size:13.5px}.fzone.drag{border-color:var(--em);color:var(--em)}
.fnew{align-items:center;justify-content:center;border:2px dashed var(--line);box-shadow:none;min-height:130px;color:var(--em);font-weight:700}
`;
document.head.appendChild(css);

/* ---------- Dialog umum ---------- */
document.body.insertAdjacentHTML("beforeend",'<div class="modal" id="v2dlg" role="dialog" aria-modal="true"><div class="card box"></div></div>');
function dlg(html){const d=$("#v2dlg");d.querySelector(".box").innerHTML=html;d.classList.add("open");setTimeout(()=>{const f=d.querySelector("input,select,textarea");f&&f.focus()},50)}
const dlgClose=()=>$("#v2dlg").classList.remove("open");
$("#v2dlg").addEventListener("click",e=>{if(e.target.id==="v2dlg")dlgClose()});
addEventListener("keydown",e=>{if(e.key==="Escape")dlgClose()});

/* ---------- Pager bersama ---------- */
function pagerHTML(o,pg,pages,size,total){
 const a=total?(pg-1)*size+1:0,b=Math.min(total,pg*size),nums=[];
 for(let i=1;i<=pages;i++){if(i===1||i===pages||Math.abs(i-pg)<=1)nums.push(i);else if(nums[nums.length-1]!=="…")nums.push("…")}
 return `<div class="pg-info" role="status">${a}–${b} / ${total}</div><div class="pg-ctl"><label class="pg-s">Baris <select data-o="${o}" data-pgsize>${[10,25,50,100].map(n=>`<option${n===size?" selected":""}>${n}</option>`).join("")}</select></label><div class="pg-n"><button type="button" class="pg-b" data-o="${o}" data-pgto="${pg-1}"${pg<=1?" disabled":""} aria-label="Sebelumnya">${ic("l")}</button>${nums.map(n=>n==="…"?'<span class="pg-e">…</span>':`<button type="button" class="pg-b${n===pg?" on":""}" data-o="${o}" data-pgto="${n}"${n===pg?' aria-current="page"':""}>${n}</button>`).join("")}<button type="button" class="pg-b" data-o="${o}" data-pgto="${pg+1}"${pg>=pages?" disabled":""} aria-label="Berikutnya">${ic("r")}</button></div><label class="pg-s">Ke hal. <input type="number" min="1" max="${pages}" value="${pg}" data-o="${o}" data-pgjump></label></div>`}
const OWN={};
document.addEventListener("click",e=>{const b=e.target.closest("[data-pgto]");if(!b||b.disabled)return;const o=OWN[b.dataset.o];if(!o)return;o.st().page=+b.dataset.pgto;o.draw()});
document.addEventListener("change",e=>{const el=e.target,o=el.dataset&&OWN[el.dataset.o];if(!o)return;
 if(el.matches("[data-pgsize]")){o.st().size=+el.value;o.st().page=1;o.draw()}
 else if(el.matches("[data-pgjump]")){o.st().page=Math.max(1,Math.floor(+el.value)||1);o.draw()}});

/* ---------- Tabel data GA: search, pill tabs, sort, pagination, grid kendaraan ---------- */
const RB=window.rowsOf;
const ST={},S=k=>ST[k]||(ST[k]={q:"",tab:"",page:1,size:10,sk:"",dir:1});
const VF={kir:"",ka:"",kb:"",pa:"",pb:"",plat:""};let VOPEN=false,PGH="";
const TABF=["status","kondisi","milik","jenis","kat","jplat"];
const tabField=key=>{for(const k of TABF){const f=M[key].f.find(x=>x[0]===k&&Array.isArray(x[2]));if(f)return f}return null};
const kirStat=r=>{if(!r.kir)return"none";const d=Math.ceil((new Date(r.kir)-new Date())/864e5);return d<0?"exp":d<=90?"soon":"ok"};
function mine(key,r,s,tf){
 if(s.tab&&tf&&r[tf[0]]!==s.tab)return false;
 if(s.da||s.db){const df=s.df||(M[key].f.find(x=>x[2]==="date")||[])[0],v=df?r[df]:"";if(!v||(s.da&&v<s.da)||(s.db&&v>s.db))return false}
 if(s.q){const q=s.q.toLowerCase();if(!Object.entries(r).some(([k,v])=>k!=="foto"&&k[0]!=="_"&&String(v??"").toLowerCase().includes(q)))return false}
 if(key==="kendaraan"){
  if(VF.kir&&kirStat(r)!==VF.kir)return false;
  if(VF.ka&&!(r.kir&&r.kir>=VF.ka))return false;if(VF.kb&&!(r.kir&&r.kir<=VF.kb))return false;
  if(VF.pa&&!(r.pajak&&r.pajak>=VF.pa))return false;if(VF.pb&&!(r.pajak&&r.pajak<=VF.pb))return false;
  if(VF.plat&&r.jplat!==VF.plat)return false}
 return true}
window.bodyHTML=function(key,anim){
 GAL=[];const m=M[key],s=S(key),tf=tabField(key),all=RB(key);
 let rows=all.filter(([r])=>passF(key,r)&&mine(key,r,s,tf));
 if(s.sk){const f=m.f.find(x=>x[0]===s.sk),num=f&&f[2]==="number";
  rows.sort((a,b)=>{const x=a[0][s.sk],y=b[0][s.sk],ex=x==null||x==="",ey=y==null||y==="";if(ex||ey)return ex&&ey?0:ex?1:-1;return(num?Number(x)-Number(y):String(x).localeCompare(String(y),"id",{numeric:true}))*s.dir})}
 const total=rows.length,pages=Math.max(1,Math.ceil(total/s.size));s.page=Math.min(Math.max(1,s.page),pages);
 FC=total===all.length?all.length+" data":`${total} dari ${all.length} data`;
 PGH=pagerHTML("ga",s.page,pages,s.size,total);
 rows=rows.slice((s.page-1)*s.size,s.page*s.size);
 if(!rows.length)return `<tr><td class="fempty" colspan="${m.f.length+1}">Tidak ada data yang cocok dengan filter</td></tr>`;
 return rows.map(([r,i],n)=>`<tr style="${anim?"animation-delay:"+Math.min(n,15)*40+"ms":"animation:none"}">${m.f.map(f=>`<td>${cell(f[0],r[f[0]],r,f[2],f[3])}</td>`).join("")}<td class="act"><button class="ed" data-i="${i}" title="Ubah">✎</button><button class="del" data-i="${i}" title="Hapus">✕</button></td></tr>`).join("")};
function pillsGA(key){
 const tf=tabField(key);if(!tf)return"";const s=S(key),base=RB(key);
 return `<div class="pills" role="tablist" id="gpills"><button type="button" class="pill" role="tab" data-gtab="" aria-selected="${!s.tab}">${t("Semua")} <small>${base.length}</small></button>${tf[2].map(o=>`<button type="button" class="pill" role="tab" data-gtab="${esc(o)}" aria-selected="${s.tab===o}">${esc(o)} <small>${base.filter(([r])=>r[tf[0]]===o).length}</small></button>`).join("")}</div>`}
const sortBtn=(attr,k,label,sk,dir)=>`<button type="button" class="sort" title="Urutkan A–Z / Z–A" ${attr}="${k}">${esc(label)}<span class="sa" aria-hidden="true"><svg class="${sk===k&&dir===1?"on":""}" viewBox="0 0 24 24">${IP.up}</svg><svg class="${sk===k&&dir===-1?"on":""}" viewBox="0 0 24 24">${IP.down}</svg></span></button>`;
function vehicleBar(){
 const co=$("#ptf")?[...$("#ptf").options].map(o=>`<option value="${esc(o.value)}"${$("#ptf").value===o.value?" selected":""}>${esc(o.textContent)}</option>`).join(""):"";
 const sel=(id,arr,v)=>`<select id="${id}" data-vf="${id.slice(3)}"><option value="">${t("Semua")}</option>${arr.map(([a,b])=>`<option value="${a}"${v===a?" selected":""}>${b}</option>`).join("")}</select>`;
 return `<div class="tbar" id="vtb"><select id="vco" aria-label="Perusahaan">${co}</select><div class="srch"><label class="sr" for="gq">Cari</label>${ic("search")}<input id="gq" type="search" placeholder="${t("Cari…")}" value="${esc(S("kendaraan").q)}"></div><span class="grow"></span>
 <button class="btn" type="button" id="vFlt" aria-expanded="${VOPEN}" aria-controls="vfp">${ic("filter")} ${t("Filter")}</button><button class="btn" type="button" id="vImp">${ic("up2")} Import</button><button class="btn" type="button" id="vExp">${ic("dl")} Export</button><button class="btn pri" type="button" id="vAdd">${ic("plus")} ${t("Tambah Kendaraan")}</button></div>
 <div class="vfp${VOPEN?" open":""}" id="vfp"${VOPEN?"":" inert"}><div><div class="card vfi">
  <div><label for="vf-kir">Status KIR</label>${sel("vf-kir",[["ok","Aktif (> 90 hari)"],["soon","Segera (≤ 90 hari)"],["exp","Lewat"],["none","Belum diisi"]],VF.kir)}</div>
  <div><label for="vf-ka">Rentang tanggal KIR</label><div class="rg"><input id="vf-ka" type="date" data-vf="ka" value="${VF.ka}" aria-label="KIR dari"><input id="vf-kb" type="date" data-vf="kb" value="${VF.kb}" aria-label="KIR sampai"></div></div>
  <div><label for="vf-pa">Rentang tanggal pajak</label><div class="rg"><input id="vf-pa" type="date" data-vf="pa" value="${VF.pa}" aria-label="Pajak dari"><input id="vf-pb" type="date" data-vf="pb" value="${VF.pb}" aria-label="Pajak sampai"></div></div>
  <div><label for="vf-plat">Warna plat</label>${sel("vf-plat",["Merah","Kuning","Hijau","Hitam"].map(x=>[x,x]),VF.plat)}</div>
  <div><button class="btn" type="button" id="vfr">${t("Reset")}</button></div></div></div></div>`}
const dateBar=(key,s)=>{const ds=M[key].f.filter(x=>x[2]==="date");if(!ds.length)return"";const cur=s.df||ds[0][0];return `<div class="tbar dbar"><span class="dl">📅 Filter tanggal</span>${ds.length>1?`<select data-dq="df" aria-label="Kolom tanggal">${ds.map(f=>`<option value="${f[0]}"${f[0]===cur?" selected":""}>${esc(f[1])}</option>`).join("")}</select>`:`<b class="dn">${esc(ds[0][1])}</b>`}<input type="date" data-dq="da" value="${s.da||""}" aria-label="Dari tanggal"><span>s/d</span><input type="date" data-dq="db" value="${s.db||""}" aria-label="Sampai tanggal"></div>`};
document.addEventListener("input",e=>{const q=e.target.dataset&&e.target.dataset.dq;if(!q)return;const s=S(window.cur);s[q]=e.target.value;s.page=1;redraw(window.cur)});
window.table=function(key){
 const m=M[key],s=S(key),base=RB(key);
 if(!base.length)return `<div class="card empty"><b>Belum ada data${AF?" untuk area "+AF:""}.</b><br>Tekan “Tambah Data” untuk mulai mencatat.</div>`;
 const body=bodyHTML(key,true),isV=key==="kendaraan";
 const bar=isV?vehicleBar():`<div class="tbar"><div class="srch"><label class="sr" for="gq">Cari</label>${ic("search")}<input id="gq" type="search" placeholder="${t("Cari…")}" value="${esc(s.q)}"></div></div>`;
 return `${bar}<div class="tbar">${pillsGA(key)}</div>${dateBar(key,s)}<div class="fbar"><span id="fcnt" role="status">${FC}</span><button class="chip" id="fres">✕ Reset filter</button></div>
 <div class="card tw"><table id="gtable"${m.custom?' class="keep"':""}><thead><tr>${m.f.map(f=>f[2]==="img"?`<th>${esc(f[1])}</th>`:`<th>${sortBtn("data-gsk",f[0],f[1],s.sk,s.dir)}</th>`).join("")}<th><span class="sr">Aksi</span></th></tr><tr class="frow">${m.f.map(f=>`<th>${filt(key,f)}</th>`).join("")}<th></th></tr></thead><tbody id="tb">${body}</tbody></table></div><div class="pgn" id="pgn">${PGH}</div>`};
function redraw(key){
 const tb=$("#tb");if(!tb)return;const s=S(key);
 tb.innerHTML=bodyHTML(key,false);$("#fcnt").textContent=FC;$("#pgn").innerHTML=PGH;
 $$("#gtable .sort").forEach(b=>{const on=b.dataset.gsk===s.sk;b.querySelectorAll("svg")[0].classList.toggle("on",on&&s.dir===1);b.querySelectorAll("svg")[1].classList.toggle("on",on&&s.dir===-1)});
 $$("#gpills .pill").forEach(b=>b.setAttribute("aria-selected",b.dataset.gtab===s.tab));
 $$("#tb [data-w]").forEach(b=>b.style.width=Math.min(100,b.dataset.w)+"%")}
OWN.ga={st:()=>S(window.cur),draw:()=>redraw(window.cur)};
/* filter kolom bawaan: reset halaman lebih dulu (capture), lalu perbarui pager (bubble) */
document.addEventListener("input",e=>{if(e.target.classList&&e.target.classList.contains("fi")&&window.cur&&M[window.cur])S(window.cur).page=1},true);
document.addEventListener("input",e=>{const t=e.target;
 if(t.classList&&t.classList.contains("fi")){const p=$("#pgn");if(p)p.innerHTML=PGH;$$("#tb [data-w]").forEach(b=>b.style.width=Math.min(100,b.dataset.w)+"%");return}
 if(t.id==="gq"){const s=S(window.cur);s.q=t.value;s.page=1;redraw(window.cur);return}
 if(t.dataset&&t.dataset.vf!==undefined){VF[t.dataset.vf]=t.value;S("kendaraan").page=1;redraw("kendaraan")}});
document.addEventListener("click",e=>{
 const g=e.target.closest("[data-gtab]");if(g){const s=S(window.cur);s.tab=g.dataset.gtab;s.page=1;redraw(window.cur);return}
 const so=e.target.closest("[data-gsk]");if(so){const s=S(window.cur),k=so.dataset.gsk;if(s.sk===k)s.dir=-s.dir;else{s.sk=k;s.dir=1}redraw(window.cur);return}
 if(e.target.closest("#fres")&&window.cur&&M[window.cur]){Object.assign(S(window.cur),{q:"",tab:"",page:1,sk:"",dir:1,da:"",db:"",df:""});if(window.cur==="kendaraan")Object.keys(VF).forEach(k=>VF[k]="");return}
 if(e.target.closest("#vfr")){Object.keys(VF).forEach(k=>VF[k]="");Object.assign(S("kendaraan"),{q:"",tab:"",page:1});FL={};route();return}
 const f=e.target.closest("#vFlt");if(f){VOPEN=!VOPEN;const p=$("#vfp");p.classList.toggle("open",VOPEN);p.inert=!VOPEN;f.setAttribute("aria-expanded",VOPEN);return}
 if(e.target.closest("#vAdd"))$("#addBtn").click();if(e.target.closest("#vImp"))$("#imBtn").click();if(e.target.closest("#vExp"))$("#exBtn").click()});
document.addEventListener("change",e=>{if(e.target.id==="vco"){const p=$("#ptf");p.value=e.target.value;p.dispatchEvent(new Event("change"))}});

/* ---------- Kutipan harian + gambar ---------- */
const MOTIF={
sisyphus:'<path d="M8 108 74 40h38"/><circle cx="62" cy="36" r="11"/><path d="M8 112h104"/>',
peak:'<path d="M10 105 45 45l20 30 20-45 25 75z"/><path d="M85 8 74 24h12L78 40"/>',
column:'<path d="M30 20h60M36 28h48M42 28v70M60 28v70M78 28v70M30 104h60M36 98h48"/>',
sun:'<circle cx="60" cy="40" r="16"/><path d="M60 14v6M60 60v6M34 40h6M80 40h6M42 22l4 4M74 54l4 4M78 22l-4 4M46 54l-4 4"/><path d="M15 105c10-30 20-35 45-35s35 5 45 35"/>',
tree:'<path d="M60 108V60"/><path d="M60 80c-20 0-30-14-30-28 18 0 30 8 30 28zM60 66c18 0 28-12 28-26-16 0-28 8-28 26z"/><path d="M30 108h60"/>',
windmill:'<path d="m52 108 8-48 8 48z"/><path d="M60 60 22 30M60 60l38 30M60 60 90 24M60 60 30 96"/><circle cx="60" cy="60" r="4"/>',
candle:'<rect x="48" y="55" width="24" height="50" rx="3"/><path d="M60 55V46"/><path d="M60 14c10 10 10 20 0 30-10-10-10-20 0-30z"/><path d="M40 108h40"/>',
spiral:'<path d="M60 60a4 4 0 0 1 8 0 12 12 0 0 1-24 0 20 20 0 0 1 40 0 28 28 0 0 1-56 0"/>',
bamboo:'<path d="M44 110V18M76 110V30"/><path d="M38 40h12M38 70h12M70 52h12M70 84h12"/><path d="M44 28c14-4 22 0 28 6M76 44c12-2 18 2 22 8"/>',
dawn:'<path d="M10 100h100"/><path d="M30 100a30 30 0 0 1 60 0"/><path d="M60 54V40M32 66l-8-8M88 66l8-8M20 84l-12-4M100 84l12-4"/>',
wave:'<path d="M8 70c12-14 24-14 36 0s24 14 36 0 24-14 32-6"/><path d="M8 92c12-14 24-14 36 0s24 14 36 0 24-14 32-6"/>'};
/* teks = parafrase bertema, bukan kutipan harfiah */
const QS=[
["Albert Camus","Absurdisme · Penulis Prancis","AC","sisyphus","Di dunia yang tak selalu masuk akal, perjuangan itu sendiri sudah cukup untuk mengisi hati manusia."],
["Friedrich Nietzsche","Eksistensialisme · Filsuf Jerman","FN","peak","Orang yang tahu untuk apa ia hidup akan sanggup menanggung hampir segala cara hidupnya."],
["Marcus Aurelius","Stoikisme · Kaisar Romawi","MA","column","Kejadian di luar sana bukan kuasamu, tetapi cara kamu menilainya selalu menjadi milikmu."],
["Seneca","Kebijaksanaan · Filsuf Romawi","SE","column","Kita lebih sering tersiksa oleh bayangan di kepala daripada oleh kenyataan di depan mata."],
["Plato","Filsafat · Filsuf Yunani","PL","sun","Pengetahuan bermula dari rasa heran, dan bertanya adalah langkah pertama menuju kebijaksanaan."],
["Aristotle","Kehidupan · Filsuf Yunani","AR","tree","Watak dibentuk oleh apa yang kita ulang setiap hari, sehingga keunggulan adalah soal kebiasaan."],
["Miguel de Cervantes","Idealisme · Penulis Spanyol","MC","windmill","Siapa yang banyak membaca dan berjalan jauh akan melihat banyak hal dan mengerti lebih banyak."],
["Don Quixote","Idealisme · Tokoh novel Cervantes","DQ","windmill","Mimpi yang dikejar dengan tulus tetap berharga, sekalipun orang lain menyebutnya kincir angin."],
["Fyodor Dostoevsky","Kehidupan & manusia · Novelis Rusia","FD","candle","Manusia adalah teka-teki yang layak ditekuni seumur hidup; waktu untuk memahaminya tidak terbuang."],
["Rumi","Refleksi hidup · Penyair Persia","RU","spiral","Bagian dirimu yang retak sering menjadi celah tempat cahaya masuk."],
["Confucius","Kebijaksanaan · Filsuf Tiongkok","CF","bamboo","Seberapa pelan kamu melangkah tidak penting, asalkan kamu tidak berhenti."],
["Viktor E. Frankl","Psikiater & penyintas kamp, Wina","VF","dawn","Saat keadaan tak lagi bisa diubah, kita ditantang untuk mengubah diri sendiri."],
["Epictetus","Stoikisme · Filsuf Yunani","EP","column","Yang menyusahkan manusia bukan peristiwanya, melainkan pendapat mereka tentang peristiwa itu."],
["Lao Tzu","Taoisme · Filsuf Tiongkok","LT","wave","Perjalanan sejauh apa pun dimulai dari satu langkah di bawah kakimu."],
["Socrates","Filsafat · Filsuf Yunani","SO","sun","Hidup tanpa perenungan hanya memberi sedikit makna."]];
let QDAY="";
function dailyQuotes(){
 QDAY=ymd(new Date());let h=0;for(const c of QDAY)h=(h*31+c.charCodeAt(0))|0;
 const r=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296})(h);
 const a=QS.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a.map((q,i)=>({a:q[0],r:q[1],i:q[2],m:q[3],t:q[4],k:["emerald","gold","ink","sand"][i%4]}))}
window.GA_QUOTES=dailyQuotes();

/* ---------- Notifikasi task ---------- */
let EV=LS.get("ga_events",[]);
const notifData=()=>{const tasks=window.GA_TASKS?GA_TASKS.open():0,due=window.GA_warns?GA_warns().length:0,ev=EV.filter(e=>e.d===ymd(new Date())&&!e.done).length;return{tasks,due,ev,n:tasks+due+ev}};
function refreshNotif(){
 const d=notifData();
 $$("[data-notif]").forEach(b=>{b.textContent=d.n;if(b.classList.contains("nb"))b.style.display=(d.n&&PF.taskNotif)?"":"none"});
 const s=$("#ntfs");if(s)s.textContent=`${d.tasks} tugas · ${d.due} tenggat ≤ 3 bln · ${d.ev} agenda hari ini`}
const _dash=window.dash;
window.dash=function(){let h=_dash();if(PF.taskNotif){const d=notifData();
 h=h.replace('<section class="bn"',`<section class="ntf card" id="ntf" aria-label="${t("Notifikasi tugas")}"><span class="ntf-ic" aria-hidden="true">${ic("bell")}<b data-notif>${d.n}</b></span><div class="ntf-t"><b>${t("Notifikasi tugas")}</b><small id="ntfs" role="status" aria-live="polite"></small></div><button class="btn" type="button" id="ntfgo">${t("Lihat tugas")}</button></section><section class="bn"`)}
 return h};
document.addEventListener("click",e=>{if(e.target.closest("#ntfgo")){const b=$("#tkBox");if(b)b.scrollIntoView({behavior:"smooth",block:"center"})}requestAnimationFrame(refreshNotif)});
["submit","change"].forEach(ev=>document.addEventListener(ev,()=>requestAnimationFrame(refreshNotif)));
setInterval(refreshNotif,20000);

/* ---------- Pengguna ---------- */
const ROLES=["Admin","Manager","Staff","Viewer"],DEPTS=["General Affair","Finance","HRD","Marketing","Operasional","Logistik"],USTAT=["Aktif","Nonaktif","Diundang"];
const seedUsers=()=>[{id:"u1",name:"Rina Wulandari",email:"rina@contoh.co.id",role:"Admin",dept:"General Affair",status:"Aktif",last:Date.now()}];
/* Data pengguna pengujian dikosongkan; hanya akun Admin yang dipertahankan (sekali jalan per browser). */
let USERS=LS.get("ga_users",null);
if(!Array.isArray(USERS)||!USERS.length)USERS=seedUsers();
else if(!LS.get("ga_users_clean",false)){USERS=USERS.filter(u=>u&&u.role==="Admin");if(!USERS.length)USERS=seedUsers();LS.set("ga_users_clean",true);LS.set("ga_users",USERS)}
const saveU=()=>LS.set("ga_users",USERS);
const US={q:"",tab:"",role:"",dept:"",page:1,size:10,sk:"name",dir:1};
const ago=ts=>{const s=(ts-Date.now())/1000,R=new Intl.RelativeTimeFormat(LOC[PF.lang],{numeric:"auto"}),a=Math.abs(s);
 return a<60?R.format(0,"second"):a<3600?R.format(Math.round(s/60),"minute"):a<86400?R.format(Math.round(s/3600),"hour"):a<2592000?R.format(Math.round(s/86400),"day"):new Date(ts).toLocaleDateString(LOC[PF.lang])};
const UC=[["name","Nama"],["role","Role"],["dept","Departemen"],["status","Status"],["last","Terakhir aktif"]];
const ubadge=s=>s==="Aktif"?"ok":s==="Nonaktif"?"bad":"warn";
function uBase(){const q=US.q.trim().toLowerCase();return USERS.filter(u=>(!US.role||u.role===US.role)&&(!US.dept||u.dept===US.dept)&&(!q||(u.name+" "+u.email).toLowerCase().includes(q)))}
function usersDraw(){
 const base=uBase();let list=base.filter(u=>!US.tab||u.status===US.tab);
 list.sort((a,b)=>{const x=a[US.sk],y=b[US.sk];return(US.sk==="last"?x-y:String(x).localeCompare(String(y),"id"))*US.dir});
 const pages=Math.max(1,Math.ceil(list.length/US.size));US.page=Math.min(Math.max(1,US.page),pages);
 const rows=list.slice((US.page-1)*US.size,US.page*US.size);
 $("#u-pills").innerHTML=[["",t("Semua")],...USTAT.map(s=>[s,t(s)])].map(([v,l])=>`<button type="button" class="pill" role="tab" data-utab="${v}" aria-selected="${US.tab===v}">${l} <small>${v?base.filter(u=>u.status===v).length:base.length}</small></button>`).join("");
 $("#u-card").innerHTML=`<table><caption class="sr">${t("Pengguna")}</caption><thead><tr>${UC.map(([k,l])=>`<th scope="col" aria-sort="${US.sk===k?(US.dir===1?"ascending":"descending"):"none"}">${sortBtn("data-usk",k,t(l),US.sk,US.dir)}</th>`).join("")}<th scope="col">${t("Aksi")}</th></tr></thead><tbody>${rows.map(u=>`<tr><td><div class="un"><span class="av">${esc(initials(u.name))}</span><div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div></td><td>${esc(u.role)}</td><td>${esc(u.dept)}</td><td><span class="badge ${ubadge(u.status)}">${t(u.status)}</span></td><td>${ago(u.last)}</td><td class="act"><button type="button" class="ib" data-uedit="${u.id}" aria-label="${t("Ubah")} ${esc(u.name)}">${ic("edit")}</button><button type="button" class="ib dg" data-udel="${u.id}" aria-label="${t("Hapus")} ${esc(u.name)}">${ic("trash")}</button></td></tr>`).join("")||`<tr><td class="fempty" colspan="6">Tidak ada pengguna yang cocok</td></tr>`}</tbody></table>`;
 $("#u-pgn").innerHTML=pagerHTML("users",US.page,pages,US.size,list.length)}
OWN.users={st:()=>US,draw:usersDraw};
function usersView(){
 $("#view").innerHTML=`<div class="tbar"><div class="srch"><label class="sr" for="u-q">Cari</label>${ic("search")}<input id="u-q" type="search" placeholder="${t("Cari nama atau email…")}" value="${esc(US.q)}" autocomplete="off"></div><select id="u-role" aria-label="Role"><option value="">Role: ${t("Semua")}</option>${opts(ROLES,US.role)}</select><select id="u-dept" aria-label="${t("Departemen")}"><option value="">${t("Departemen")}: ${t("Semua")}</option>${opts(DEPTS,US.dept)}</select><span class="grow"></span><button class="btn pri" type="button" id="u-add">${ic("plus")} ${t("Tambah Pengguna")}</button></div><div class="tbar"><div class="pills" role="tablist" id="u-pills"></div></div><div class="card tw" id="u-card"></div><div class="pgn" id="u-pgn"></div>`;
 usersDraw()}
function userDlg(id){
 const u=USERS.find(x=>x.id===id)||{name:"",email:"",role:"Staff",dept:"General Affair",status:"Aktif"};
 dlg(`<h3>${id?t("Ubah pengguna"):t("Tambah Pengguna")}</h3><label for="d-n">${t("Nama")}</label><input id="d-n" value="${esc(u.name)}" autocomplete="off"><label for="d-e">Email</label><input id="d-e" type="email" value="${esc(u.email)}" autocomplete="off"><label for="d-r">Role</label><select id="d-r">${opts(ROLES,u.role)}</select><label for="d-d">${t("Departemen")}</label><select id="d-d">${opts(DEPTS,u.dept)}</select><label for="d-s">Status</label><select id="d-s">${opts(USTAT,u.status)}</select><div id="d-err" class="derr" role="alert"></div><div class="dact"><button class="btn" type="button" id="d-x">${t("Batal")}</button><button class="btn pri" type="button" id="d-ok" data-id="${id||""}">${t("Simpan")}</button></div>`)}
document.addEventListener("input",e=>{if(e.target.id==="u-q"){US.q=e.target.value;US.page=1;usersDraw()}});
document.addEventListener("change",e=>{if(e.target.id==="u-role"){US.role=e.target.value;US.page=1;usersDraw()}if(e.target.id==="u-dept"){US.dept=e.target.value;US.page=1;usersDraw()}});
document.addEventListener("click",e=>{
 const tb=e.target.closest("[data-utab]");if(tb){US.tab=tb.dataset.utab;US.page=1;usersDraw();return}
 const so=e.target.closest("[data-usk]");if(so){const k=so.dataset.usk;if(US.sk===k)US.dir=-US.dir;else{US.sk=k;US.dir=1}usersDraw();return}
 if(e.target.closest("#u-add")){userDlg("");return}
 const ed=e.target.closest("[data-uedit]");if(ed){userDlg(ed.dataset.uedit);return}
 const dl=e.target.closest("[data-udel]");if(dl){const u=USERS.find(x=>x.id===dl.dataset.udel);if(u&&confirm(`${t("Hapus")} "${u.name}"?`)){USERS=USERS.filter(x=>x!==u);saveU();usersDraw();toast("✔ "+t("Hapus"))}return}
 if(e.target.id==="d-x"){dlgClose();return}
 if(e.target.id==="d-ok"){const id=e.target.dataset.id,n=$("#d-n").value.trim(),m=$("#d-e").value.trim(),err=$("#d-err");
  if(!n)return err.textContent="Nama wajib diisi";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m))return err.textContent="Format email tidak valid";
  if(USERS.some(x=>x.id!==id&&x.email.toLowerCase()===m.toLowerCase()))return err.textContent="Email sudah dipakai pengguna lain";
  const o={name:n,email:m,role:$("#d-r").value,dept:$("#d-d").value,status:$("#d-s").value};
  if(id)Object.assign(USERS.find(x=>x.id===id),o);else USERS.unshift({id:uid("u"),last:Date.now(),...o});
  saveU();dlgClose();usersDraw();toast("✔ "+t("Simpan"))}});

/* ---------- Profil, preferensi, tampilan ---------- */
const avHTML=(n,a)=>a?`<img src="${a}" alt="" width="36" height="36">`:esc(initials(n));
function refreshAcct(){const a=$("#acct");if(a)a.innerHTML=`<span class="av">${avHTML(PROF.name,PROF.avatar)}</span><span class="acct-t"><b>${esc(PROF.name)}</b><small>${esc(PROF.email||t("Lengkapi profil"))}</small></span>`}
window.GA_setAvatar=a=>{PROF.avatar=a;LS.set("ga_profile",PROF);const e=$("#pf-av");if(e)e.innerHTML=avHTML(PROF.name,a);refreshAcct()};
const radio=(k,arr)=>`<div class="pills" role="radiogroup">${arr.map(([v,l,sw])=>`<button type="button" class="pill" role="radio" data-set="${k}" data-val="${v}" aria-checked="${PF[k]===v}">${sw?`<span class="dot-c" style="background:${sw}"></span>`:""}${l}</button>`).join("")}</div>`;
function profileView(){
 const sw=(k,l,d)=>`<div class="prow"><div><b>${t(l)}</b><small>${d}</small></div><label class="sw"><input type="checkbox" role="switch" data-pref="${k}"${PF[k]?" checked":""} aria-label="${t(l)}"><span></span></label></div>`;
 $("#view").innerHTML=`<div class="prof">
 <section class="card"><h3>${t("Profil")}</h3><div class="pf-top"><span class="av big" id="pf-av">${avHTML(PROF.name,PROF.avatar)}</span><div class="pills"><button type="button" class="pill" id="pf-up">${ic("up2")} ${t("Unggah foto")}</button><button type="button" class="pill" id="pf-rm">${t("Hapus")}</button><input type="file" id="pf-file" accept="image/*" hidden></div></div>
  <label for="pf-n">${t("Nama")}</label><input id="pf-n" value="${esc(PROF.name)}" autocomplete="name"><label for="pf-e">Email</label><input id="pf-e" type="email" value="${esc(PROF.email)}" autocomplete="email"><label for="pf-b">Bio</label><textarea id="pf-b" maxlength="240">${esc(PROF.bio)}</textarea>
  <div class="dact"><button class="btn pri" type="button" id="pf-save">${t("Simpan profil")}</button></div></section>
 <section class="card"><h3>${t("Preferensi")}</h3>${sw("pref","Preferensi umum","Ingat pengaturan tampilan di perangkat ini")}${sw("taskNotif","Notifikasi tugas","Tampilkan kartu & angka notifikasi di dashboard")}${sw("secAlert","Peringatan keamanan","Beri tahu aktivitas masuk yang tidak biasa")}${sw("digest","Ringkasan mingguan","Ringkasan tugas & tenggat tiap Senin")}</section>
 <section class="card"><h3>${t("Tampilan")}</h3>
  <div class="pg"><b>${t("Tema")}</b>${radio("theme",[["light",t("Terang")],["dark",t("Gelap")],["system",t("Sistem")]])}</div>
  <div class="pg"><b>${t("Skema warna")}</b>${radio("scheme",Object.keys(PAL).map(k=>[k,k[0].toUpperCase()+k.slice(1),PAL[k].sw]))}</div>
  <div class="pg"><b>${t("Kepadatan")}</b>${radio("density",[["compact",t("Kompak")],["comfortable",t("Nyaman")],["spacious",t("Lega")]])}</div>
  <div class="pg"><b>${t("Bahasa")}</b>${radio("lang",[["id","Indonesia"],["es","Español"],["en","English"],["zh","中文 (Mandarin)"]])}</div></section></div>`}
document.addEventListener("click",e=>{
 const s=e.target.closest("[data-set]");if(s){PF[s.dataset.set]=s.dataset.val;savePF();applyPrefs();
  s.parentElement.querySelectorAll("[data-set]").forEach(b=>b.setAttribute("aria-checked",b===s));
  if(s.dataset.set==="lang")route();return}
 if(e.target.closest("#pf-up"))$("#pf-file").click();
 if(e.target.closest("#pf-rm")){PROF.avatar="";LS.set("ga_profile",PROF);$("#pf-av").innerHTML=avHTML(PROF.name,"");refreshAcct()}
 if(e.target.closest("#pf-save")){PROF.name=$("#pf-n").value.trim()||PROF.name;PROF.email=$("#pf-e").value.trim();PROF.bio=$("#pf-b").value;LS.set("ga_profile",PROF);refreshAcct();toast("✔ "+t("Simpan"))}});
document.addEventListener("change",e=>{
 const t0=e.target;
 if(t0.dataset&&t0.dataset.pref){PF[t0.dataset.pref]=t0.checked;savePF();refreshNotif();return}
 if(t0.id==="pf-file"&&t0.files[0]){const f=t0.files[0];t0.value="";const im=new Image(),u=URL.createObjectURL(f);
  im.onload=()=>{const c=document.createElement("canvas");c.width=c.height=160;const k=Math.max(160/im.width,160/im.height),w=im.width*k,h=im.height*k;c.getContext("2d").drawImage(im,(160-w)/2,(160-h)/2,w,h);URL.revokeObjectURL(u);PROF.avatar=c.toDataURL("image/jpeg",.8);LS.set("ga_profile",PROF);$("#pf-av").innerHTML=avHTML(PROF.name,PROF.avatar);refreshAcct()};im.src=u}});

/* ---------- Kalender ---------- */
const CAL={y:new Date().getFullYear(),m:new Date().getMonth(),sel:ymd(new Date()),tab:"",form:false,edit:""};
const CATS=["Rapat","Servis","Tenggat","Lainnya"];
function autoEv(){const o=[];
 (D.kendaraan||[]).forEach(r=>{const n=r.plat||r.tipe||"";if(r.kir)o.push({id:"k"+n,t:"KIR "+n,d:r.kir,cat:"Tenggat",auto:true});if(r.pajak)o.push({id:"p"+n,t:"Pajak "+n,d:r.pajak,cat:"Tenggat",auto:true})});
 (D.apar||[]).forEach(r=>r.exp&&o.push({id:"a"+r.lantai+r.jenis,t:`APAR ${r.lantai||""} (${r.jenis||""})`,d:r.exp,cat:"Tenggat",auto:true}));return o}
const evAll=()=>[...EV,...autoEv()].filter(e=>!CAL.tab||(CAL.tab==="m"?!e.auto:!!e.auto));
const lc=()=>LOC[PF.lang];
function evCard(e){return `<article class="evc${e.done?" done":""}" data-cat="${esc(e.cat)}"><div><b>${esc(e.t)}</b><small>${e.time?esc(e.time)+" · ":""}${esc(e.cat)}${e.auto?" · otomatis":""}</small>${e.note?`<p>${esc(e.note)}</p>`:""}</div>${e.auto?"":`<div class="evb"><button type="button" class="ib${e.done?" on":""}" data-evdone="${e.id}" aria-pressed="${!!e.done}" title="${e.done?"Batalkan selesai":"Tandai selesai"}" aria-label="${e.done?"Batalkan selesai":"Tandai selesai"} ${esc(e.t)}">✓</button><button type="button" class="ib" data-evedit="${e.id}" title="Edit agenda" aria-label="${t("Ubah")} ${esc(e.t)}">${ic("edit")}</button><button type="button" class="ib dg" data-evdel="${e.id}" title="Hapus agenda" aria-label="${t("Hapus")} ${esc(e.t)}">${ic("trash")}</button></div>`}</article>`}
function calDraw(){
 const evs=evAll(),first=new Date(CAL.y,CAL.m,1),off=(first.getDay()+6)%7,days=new Date(CAL.y,CAL.m+1,0).getDate(),today=ymd(new Date());
 const wk=[...Array(7)].map((_,i)=>new Date(2024,0,1+i).toLocaleDateString(lc(),{weekday:"short"}));
 let cells="";for(let i=0;i<off;i++)cells+="<span></span>";
 for(let d=1;d<=days;d++){const k=CAL.y+"-"+p2(CAL.m+1)+"-"+p2(d),es=evs.filter(e=>e.d===k);
  cells+=`<button type="button" class="cal-d${k===today?" t":""}${k===CAL.sel?" s":""}" data-day="${k}" aria-pressed="${k===CAL.sel}" aria-label="${d}${es.length?", "+es.length+" agenda":""}">${d}${es.length?`<i>${es.slice(0,3).map(e=>`<s class="${e.auto?"a":""}"></s>`).join("")}</i>`:""}</button>`}
 const sel=evs.filter(e=>e.d===CAL.sel).sort((a,b)=>(a.time||"99").localeCompare(b.time||"99")),up=evs.filter(e=>e.d>=today&&!e.done).sort((a,b)=>a.d.localeCompare(b.d)).slice(0,6);
 const sd=new Date(CAL.sel+"T00:00:00"),ee=CAL.edit?EV.find(x=>x.id===CAL.edit):null,nd=EV.filter(x=>x.done).length;
 $("#view").innerHTML=`<div class="tbar"><div class="pills" role="tablist">${[["",t("Semua")],["m","Agenda"],["a","Tenggat"]].map(([v,l])=>`<button type="button" class="pill" role="tab" data-ctab="${v}" aria-selected="${CAL.tab===v}">${l}</button>`).join("")}</div></div>
 <div class="cal"><section class="card"><div class="cal-h"><h3>${new Date(CAL.y,CAL.m,1).toLocaleDateString(lc(),{month:"long",year:"numeric"})}</h3><div class="pills"><button type="button" class="pill" data-cnav="-1" aria-label="Bulan sebelumnya">${ic("l")}</button><button type="button" class="pill" data-cnav="0">${t("Hari ini")}</button><button type="button" class="pill" data-cnav="1" aria-label="Bulan berikutnya">${ic("r")}</button></div></div>
  <div class="cal-g">${wk.map(w=>`<div class="cal-w">${w}</div>`).join("")}${cells}</div></section>
 <div class="cal-side"><section class="card"><small class="sub-t">${t("Tanggal dipilih")}</small><div class="cal-big">${sd.toLocaleDateString(lc(),{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
  <h4 class="dsh-sub">${t("Daftar agenda")}</h4><div class="evl">${sel.map(evCard).join("")||`<div class="tk-empty">${t("Tidak ada agenda")}</div>`}</div>
  <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" type="button" id="ev-add" aria-expanded="${CAL.form}">${ic("plus")} ${t("Tambah Agenda")}</button>${nd?`<button class="btn" type="button" id="ev-clr">🗑 Hapus yang selesai (${nd})</button>`:""}</div>
  ${CAL.form?`<div class="evf"><h4 class="dsh-sub">${ee?"Edit Agenda":"Agenda Baru"}</h4><label for="ev-t">Judul</label><input id="ev-t" maxlength="80" autocomplete="off" value="${esc(ee?ee.t:"")}"><label for="ev-d">Tanggal</label><input id="ev-d" type="date" value="${ee?ee.d:CAL.sel}"><label for="ev-h">Jam</label><input id="ev-h" type="time" value="${ee?esc(ee.time||""):""}"><label for="ev-c">Kategori</label><select id="ev-c">${opts(CATS,ee?ee.cat:"Rapat")}</select><label for="ev-n">Catatan</label><input id="ev-n" maxlength="140" autocomplete="off" value="${esc(ee?ee.note||"":"")}"><div id="ev-err" class="derr" role="alert"></div><div class="dact"><button class="btn" type="button" id="ev-x">${t("Batal")}</button><button class="btn pri" type="button" id="ev-ok">${t("Simpan")}</button></div></div>`:""}</section>
 <section class="card"><h3>${t("Agenda mendatang")}</h3><ul class="upl">${up.map(e=>`<li><button type="button" data-day="${e.d}"><span>${esc(e.t)}</span><span class="sub-t">${new Date(e.d+"T00:00:00").toLocaleDateString(lc(),{day:"numeric",month:"short"})}</span></button></li>`).join("")||`<li class="tk-empty">${t("Tidak ada agenda")}</li>`}</ul></section></div></div>`}
document.addEventListener("click",e=>{if(window.pg!=="kalender")return;
 const d=e.target.closest("[data-day]");if(d){CAL.sel=d.dataset.day;const x=new Date(CAL.sel+"T00:00:00");CAL.y=x.getFullYear();CAL.m=x.getMonth();calDraw();return}
 const n=e.target.closest("[data-cnav]");if(n){const v=+n.dataset.cnav;if(v===0){const x=new Date();CAL.y=x.getFullYear();CAL.m=x.getMonth();CAL.sel=ymd(x)}else{const x=new Date(CAL.y,CAL.m+v,1);CAL.y=x.getFullYear();CAL.m=x.getMonth()}calDraw();return}
 const tb=e.target.closest("[data-ctab]");if(tb){CAL.tab=tb.dataset.ctab;calDraw();return}
 if(e.target.closest("#ev-add")){CAL.edit="";CAL.form=!CAL.form;calDraw();return}
 if(e.target.closest("#ev-x")){CAL.form=false;CAL.edit="";calDraw();return}
 if(e.target.closest("#ev-ok")){const ti=$("#ev-t").value.trim(),dd=$("#ev-d").value;if(!ti||!dd)return $("#ev-err").textContent="Judul dan tanggal wajib diisi";
  const o={t:ti,d:dd,time:$("#ev-h").value,cat:$("#ev-c").value,note:$("#ev-n").value.trim()},cur=CAL.edit&&EV.find(x=>x.id===CAL.edit);
  if(cur)Object.assign(cur,o);else EV.push({id:uid("e"),...o});LS.set("ga_events",EV);CAL.sel=dd;CAL.form=false;CAL.edit="";calDraw();refreshNotif();toast(cur?"✔ Agenda diperbarui":"✔ "+t("Simpan"));return}
 const ed=e.target.closest("[data-evedit]");if(ed){const x=EV.find(v=>v.id===ed.dataset.evedit);if(x){CAL.edit=x.id;CAL.form=true;CAL.sel=x.d;calDraw();const f=$("#ev-t");if(f)f.focus()}return}
 const dn=e.target.closest("[data-evdone]");if(dn){const x=EV.find(v=>v.id===dn.dataset.evdone);if(x){x.done=!x.done;LS.set("ga_events",EV);calDraw();refreshNotif();toast(x.done?"✔ Agenda ditandai selesai":"Agenda dibuka kembali")}return}
 if(e.target.closest("#ev-clr")){const n=EV.filter(x=>x.done).length;EV=EV.filter(x=>!x.done);LS.set("ga_events",EV);CAL.edit="";calDraw();refreshNotif();toast(`✔ ${n} agenda selesai dihapus`);return}
 const dl=e.target.closest("[data-evdel]");if(dl){EV=EV.filter(x=>x.id!==dl.dataset.evdel);LS.set("ga_events",EV);calDraw();refreshNotif()}});

/* ---------- Folder: card, grid, file cloud (disimpan di IndexedDB browser ini) ---------- */
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open("ga_files",1);r.onupgradeneeded=()=>r.result.createObjectStore("f",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,fn)=>{const db=await idb();return new Promise((ok,no)=>{const t0=db.transaction("f",m),q=fn(t0.objectStore("f"));t0.oncomplete=()=>ok(q&&q.result);t0.onerror=()=>no(t0.error)})};
const fAll=()=>tx("readonly",s=>s.getAll()),fPut=f=>tx("readwrite",s=>s.put(f)),fDel=id=>tx("readwrite",s=>s.delete(id));
const FDEF=[["Pest Control Bulanan","#0f6b4f"],["Pembelian ATK","#b08a2e"],["Pengajuan Material Harian","#2563eb"],["Mobil Operasional","#be185d"],["Member Parkir","#475569"],["Dokumen Umum","#c62828"]];
let FOLD=LS.get("ga_folders",null)||FDEF.map(([name,color],i)=>({id:"f"+i,name,color}));const saveF=()=>LS.set("ga_folders",FOLD);
const FS={fid:"",view:LS.get("ga_fview","grid"),q:"",tab:"",da:"",db:""};let FILES=[],URLS=[];
const ftype=f=>{const n=f.name.toLowerCase();return/^image\//.test(f.type)?"Gambar":/\.pdf$/.test(n)?"PDF":/\.(xlsx?|csv)$/.test(n)?"Excel":/\.docx?$/.test(n)?"Word":"Lainnya"};
const fext=f=>(f.name.split(".").pop()||"").slice(0,4).toUpperCase();
function fThumb(f){if(ftype(f)==="Gambar"){const u=URL.createObjectURL(f.blob);URLS.push(u);return `<div class="fthumb"><img src="${u}" alt="" loading="lazy"></div>`}return `<div class="fthumb">${esc(fext(f))}</div>`}
const inR=f=>{const d=ymd(new Date(f.date));return(!FS.da||d>=FS.da)&&(!FS.db||d<=FS.db)};
const dBar=()=>`<div class="dbar"><span class="dl">Tanggal unggah</span><input type="date" id="f-da" value="${FS.da}" aria-label="Dari tanggal"><span>s/d</span><input type="date" id="f-db" value="${FS.db}" aria-label="Sampai tanggal">${FS.da||FS.db?'<button type="button" class="chip" id="f-dres">✕ Reset tanggal</button>':""}</div>`;
let FNCB=null;
function nameDlg(title,label,val,cb){FNCB=cb;dlg(`<h3>${title}</h3><label for="fn-v">${label}</label><input id="fn-v" maxlength="120" value="${esc(val)}" autocomplete="off"><div id="fn-err" class="derr" role="alert"></div><div class="dact"><button class="btn" type="button" id="fn-x">${t("Batal")}</button><button class="btn pri" type="button" id="fn-ok">${t("Simpan")}</button></div>`);setTimeout(()=>{const i=$("#fn-v");if(i){i.focus();i.select()}},80)}
document.addEventListener("click",async e=>{if(e.target.closest("#fn-x")){dlgClose();return}
 if(e.target.closest("#fn-ok")){const v=$("#fn-v").value.trim();if(!v)return $("#fn-err").textContent="Nama tidak boleh kosong";const cb=FNCB;FNCB=null;dlgClose();if(cb)await cb(v)}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="fn-v"){e.preventDefault();$("#fn-ok").click()}});
document.addEventListener("change",e=>{const i=e.target.id;if(i==="f-da"||i==="f-db"){FS[i==="f-da"?"da":"db"]=e.target.value;if(FS.da&&FS.db&&FS.da>FS.db){const x=FS.da;FS.da=FS.db;FS.db=x}fdraw()}});
document.addEventListener("click",e=>{if(e.target.closest("#f-dres")){FS.da=FS.db="";fdraw()}});
function fdraw(){
 URLS.forEach(u=>URL.revokeObjectURL(u));URLS=[];
 const v=$("#view"),q=FS.q.trim().toLowerCase(),grid=FS.view==="grid"?"fgrid":"fgrid list";
 const vt=`<div class="pills"><button type="button" class="pill" data-fview="grid" aria-checked="${FS.view==="grid"}" role="radio" aria-label="Grid">${ic("grid")}</button><button type="button" class="pill" data-fview="list" aria-checked="${FS.view==="list"}" role="radio" aria-label="List">${ic("list")}</button></div>`;
 const search=`<div class="srch"><label class="sr" for="f-q">Cari</label>${ic("search")}<input id="f-q" type="search" placeholder="${t("Cari…")}" value="${esc(FS.q)}" autocomplete="off"></div>`;
 if(!FS.fid){
  const fl=FOLD.filter(f=>!q||f.name.toLowerCase().includes(q)),hits=(q||FS.da||FS.db)?FILES.filter(f=>(!q||f.name.toLowerCase().includes(q))&&inR(f)).sort((a,b)=>b.date-a.date):[];
  v.innerHTML=`<div class="tbar">${search}<span class="grow"></span>${vt}<button class="btn pri" type="button" id="f-new">${ic("plus")} ${t("Folder Baru")}</button></div>
  ${dBar()}
  <div class="${grid}">${fl.map(f=>{const fs=FILES.filter(x=>x.fid===f.id);return `<div class="fcard" tabindex="0" role="button" data-fopen="${f.id}"><span class="fic" style="background:${esc(f.color)}">${ic("folder")}</span><div><b>${esc(f.name)}</b><div class="fm">${fs.length} berkas · ${fsize(fs.reduce((a,x)=>a+x.size,0))}</div></div><div class="fact"><button type="button" class="ib" data-fren="${f.id}" aria-label="${t("Ubah")} ${esc(f.name)}">${ic("edit")}</button><button type="button" class="ib dg" data-fdel="${f.id}" aria-label="${t("Hapus")} ${esc(f.name)}">${ic("trash")}</button></div></div>`}).join("")}</div>
  ${hits.length?`<h3 style="margin-top:24px">Hasil di berkas</h3><div class="${grid}">${hits.map(fileCard).join("")}</div>`:""}
  <p class="sub-t" style="margin-top:18px">Berkas disimpan di browser perangkat ini (IndexedDB), belum dibagikan ke rekan tim.</p>`;return}
 const fo=FOLD.find(x=>x.id===FS.fid);if(!fo){FS.fid="";return fdraw()}
 const all=FILES.filter(x=>x.fid===fo.id),fs=all.filter(x=>(!FS.tab||ftype(x)===FS.tab)&&(!q||x.name.toLowerCase().includes(q))&&inR(x)).sort((a,b)=>b.date-a.date);
 const tabs=["","PDF","Excel","Word","Gambar","Lainnya"];
 v.innerHTML=`<div class="tbar"><button class="pill" type="button" id="f-back">${ic("l")} ${t("Folder")}</button><b style="font-size:16px">${esc(fo.name)}</b><span class="grow"></span>${search}${vt}<button class="btn pri" type="button" id="f-up">${ic("up2")} ${t("Unggah berkas")}</button><input type="file" id="f-file" multiple hidden></div>
 <div class="tbar"><div class="pills" role="tablist">${tabs.map(x=>`<button type="button" class="pill" role="tab" data-ftab="${x}" aria-selected="${FS.tab===x}">${x||t("Semua")} <small>${x?all.filter(f=>ftype(f)===x).length:all.length}</small></button>`).join("")}</div></div>
 ${dBar()}
 <div class="fzone" id="f-zone">Tarik & lepas berkas ke sini, atau tekan “${t("Unggah berkas")}”.</div>
 <div class="${grid}">${fs.map(fileCard).join("")||`<div class="empty card">Belum ada berkas.</div>`}</div>`}
function fileCard(f){return `<div class="fcard">${fThumb(f)}<div style="min-width:0"><b>${esc(f.name)}</b><div class="fm">${esc(ftype(f))} · ${fsize(f.size)} · ${new Date(f.date).toLocaleDateString(lc())}</div></div><div class="fact"><button type="button" class="ib" data-fprev="${f.id}" aria-label="Pratinjau ${esc(f.name)}">👁</button><button type="button" class="ib" data-fdl="${f.id}" aria-label="Unduh ${esc(f.name)}">${ic("dl")}</button><button type="button" class="ib" data-frn="${f.id}" aria-label="${t("Ubah")} ${esc(f.name)}">${ic("edit")}</button><button type="button" class="ib dg" data-ffd="${f.id}" aria-label="${t("Hapus")} ${esc(f.name)}">${ic("trash")}</button></div></div>`}
async function folderView(){
 $("#view").innerHTML='<div class="empty">…</div>';
 try{FILES=await fAll()}catch(e){FILES=[];toast("Penyimpanan berkas browser tidak tersedia")}
 if(window.pg==="folder")fdraw()}
async function addFiles(list){let n=0;for(const f of list){if(f.size>50*1048576){toast(f.name+": maks 50 MB");continue}
 const o={id:uid("x"),fid:FS.fid,name:f.name,type:f.type,size:f.size,date:Date.now(),blob:f};try{await fPut(o);FILES.push(o);n++}catch(e){toast("Gagal menyimpan "+f.name)}}
 fdraw();if(n)toast(`✔ ${n} berkas diunggah`)}
document.addEventListener("input",e=>{if(e.target.id==="f-q"){FS.q=e.target.value;const p=e.target.selectionStart;fdraw();const i=$("#f-q");i.focus();i.setSelectionRange(p,p)}});
document.addEventListener("change",e=>{if(e.target.id==="f-file"){addFiles([...e.target.files]);e.target.value=""}});
document.addEventListener("dragover",e=>{const z=e.target.closest&&e.target.closest("#f-zone");if(z){e.preventDefault();z.classList.add("drag")}});
document.addEventListener("dragleave",e=>{const z=e.target.closest&&e.target.closest("#f-zone");if(z)z.classList.remove("drag")});
document.addEventListener("drop",e=>{const z=e.target.closest&&e.target.closest("#f-zone");if(z){e.preventDefault();z.classList.remove("drag");addFiles([...e.dataTransfer.files])}});
document.addEventListener("keydown",e=>{const c=e.target.closest&&e.target.closest("[data-fopen]");if(c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();c.click()}});
document.addEventListener("click",async e=>{const pv=e.target.closest&&e.target.closest("[data-fprev]");if(!pv)return;const f=FILES.find(x=>x.id===pv.dataset.fprev);if(!f)return;const n=f.name.toLowerCase(),b=$("#lbg");let h="";
 try{if(/^image\//.test(f.type)){const u=URL.createObjectURL(f.blob);URLS.push(u);h=`<img class="lbi" src="${u}" alt="${esc(f.name)}">`}
 else if(/\.pdf$/.test(n)){const u=URL.createObjectURL(new Blob([f.blob],{type:"application/pdf"}));URLS.push(u);h=`<iframe src="${u}" title="${esc(f.name)}" style="width:min(960px,94vw);height:86vh;border:0;background:#fff;border-radius:12px"></iframe>`}
 else if(/\.docx$/.test(n)){toast("⏳ Memuat pratinjau…");if(!window.mammoth)await new Promise((ok,no)=>{const x=document.createElement("script");x.src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js";x.onload=ok;x.onerror=no;document.head.appendChild(x)});const r=await mammoth.convertToHtml({arrayBuffer:await f.blob.arrayBuffer()});h=`<div class="docpv">${r.value||"<p>(Dokumen kosong)</p>"}</div>`}
 else return toast("Pratinjau hanya untuk PDF, Word (.docx), dan gambar. Gunakan Unduh untuk berkas lain.")}catch(err){return toast("Pratinjau gagal dimuat")}
 b.innerHTML=h;$("#lb").classList.add("open")});
document.addEventListener("click",async e=>{if(window.pg!=="folder")return;const T=e.target;
 const vw=T.closest("[data-fview]");if(vw){FS.view=vw.dataset.fview;LS.set("ga_fview",FS.view);fdraw();return}
 const tb=T.closest("[data-ftab]");if(tb){FS.tab=tb.dataset.ftab;fdraw();return}
 if(T.closest("#f-back")){FS.fid="";FS.q="";FS.tab="";fdraw();return}
 if(T.closest("#f-up")){$("#f-file").click();return}
 if(T.closest("#f-new")){nameDlg("Folder Baru","Nama folder","",n=>{FOLD.push({id:uid("f"),name:n,color:["#0f6b4f","#b08a2e","#2563eb","#be185d","#475569","#c62828"][FOLD.length%6]});saveF();fdraw();toast("✔ Folder dibuat")});return}
 const rn=T.closest("[data-fren]");if(rn){const f=FOLD.find(x=>x.id===rn.dataset.fren);if(f)nameDlg("Ubah nama folder","Nama folder",f.name,n=>{f.name=n;saveF();fdraw();toast("✔ Nama folder diubah")});return}
 const dl=T.closest("[data-fdel]");if(dl){const f=FOLD.find(x=>x.id===dl.dataset.fdel),c=FILES.filter(x=>x.fid===f.id).length;if(confirm(`Hapus folder "${f.name}"${c?` beserta ${c} berkas`:""}?`)){for(const x of FILES.filter(x=>x.fid===f.id))await fDel(x.id);FILES=FILES.filter(x=>x.fid!==f.id);FOLD=FOLD.filter(x=>x!==f);saveF();fdraw()}return}
 const op=T.closest("[data-fopen]");if(op){FS.fid=op.dataset.fopen;FS.q="";FS.tab="";fdraw();return}
 const dn=T.closest("[data-fdl]");if(dn){const f=FILES.find(x=>x.id===dn.dataset.fdl),u=URL.createObjectURL(f.blob),a=document.createElement("a");a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
 const rf=T.closest("[data-frn]");if(rf){const f=FILES.find(x=>x.id===rf.dataset.frn);if(f)nameDlg("Ubah nama berkas","Nama berkas",f.name,async n=>{const ex=(f.name.match(/\.[A-Za-z0-9]{1,5}$/)||[""])[0];if(ex&&!/\.[A-Za-z0-9]{1,5}$/.test(n))n+=ex;f.name=n;try{await fPut(f);toast("✔ Nama berkas diubah")}catch(x){toast("Gagal menyimpan nama")}fdraw()});return}
 const df=T.closest("[data-ffd]");if(df){const f=FILES.find(x=>x.id===df.dataset.ffd);if(confirm(`Hapus "${f.name}"?`)){await fDel(f.id);FILES=FILES.filter(x=>x!==f);fdraw()}}});

/* ---------- Sidebar: akun, grup baru, hybrid ---------- */
$(".logo").insertAdjacentHTML("afterend",'<a class="acct" id="acct" href="#akun-profil"></a>');refreshAcct();
const bf=$$("nav .grp").find(g=>/Menu Kustom/.test(g.textContent));
function mkGroup(title,links){const g=document.createElement("div");g.className="grp tg off";g.innerHTML=title+" <span>▾</span>";const w=document.createElement("div");w.className="alist off";w.innerHTML=links;bf.before(g,w);g.onclick=()=>{w.classList.toggle("off");g.classList.toggle("off")}}
const nl=(r,i,l)=>`<a href="#${r}" data-r="${r}"><i>${ic(i)}</i>${l}</a>`;
mkGroup("Akun",nl("akun-users","users","Pengguna")+nl("akun-profil","user","Profil Saya"));
mkGroup("Agenda & Folder",nl("kalender","cal","Kalender")+nl("folder","folder","Folder"));
$('nav a[data-r="dashboard"]').insertAdjacentHTML("beforeend",'<b class="nb" data-notif></b>');
try{if(localStorage.getItem("ga_mini")===null){localStorage.setItem("ga_mini","1");document.body.classList.add("mini")}}catch(e){}
$("#coll").title="Sematkan / ciutkan menu";

/* ---------- Breadcrumb ---------- */
$("#title").parentElement.prepend(Object.assign(document.createElement("nav"),{id:"crumb",className:"crumb"}));
$("#crumb").setAttribute("aria-label","Breadcrumb");
function crumb(){
 const a=$("nav a.on"),w=a&&a.closest(".alist"),g=w&&w.previousElementSibling,gt=g&&[...g.childNodes].find(n=>n.nodeType===3),title=t($("#title").textContent.trim());
 const items=[`<li><a href="#dashboard">${ic("home")} ${t("Beranda")}</a></li>`];
 if(gt&&gt.textContent.trim())items.push(`<li>${esc(t(gt.textContent.trim()))}</li>`);
 items.push(`<li aria-current="page">${esc(title)}</li>`);
 $("#crumb").innerHTML=`<ol>${items.join("")}</ol>`}

/* ---------- Bahasa (nav, tombol, judul) ---------- */
let TM=new Map();
function walk(){if(PF.lang==="id")return;
 $$("aside, .top").forEach(root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){if(TM.has(n))continue;const raw=n.data,k=raw.trim(),e=DICT[k];if(e&&e[LI[PF.lang]]!==k){TM.set(n,raw);n.data=raw.replace(k,e[LI[PF.lang]])}}})}
function applyLang(){TM.forEach((raw,n)=>{if(n.isConnected)n.data=raw});TM=new Map();document.documentElement.lang=PF.lang;walk()}
let lq=false;new MutationObserver(()=>{if(lq||PF.lang==="id")return;lq=true;requestAnimationFrame(()=>{walk();lq=false})}).observe(document.body,{childList:true,subtree:true});

/* ---------- Router ---------- */
const MY={"akun-users":["Pengguna","Kelola pengguna, role, dan status akses",usersView],"akun-profil":["Profil Saya","Pengaturan profil, preferensi, dan tampilan",profileView],kalender:["Kalender","Agenda, tenggat KIR/pajak/APAR, dan jadwal tim",calDraw],folder:["Folder","Dokumen per kategori: card, grid, dan file cloud",folderView]};
const _route=window.route;
window.route=()=>{
 if(QDAY!==ymd(new Date()))window.GA_QUOTES=dailyQuotes();
 const h=location.hash.slice(1),my=MY[h];
 if(my){
  const v=$("#view");v.classList.remove("view");void v.offsetWidth;v.classList.add("view");$("#side").classList.remove("open");
  $$("nav a").forEach(a=>a.classList.toggle("on",a.dataset.r===h));
  const a=$("nav a.on"),w=a&&a.closest(".alist");if(w&&w.classList.contains("off")){w.classList.remove("off");w.previousElementSibling.classList.remove("off")}
  ["#addBtn","#imBtn","#tpBtn","#exBtn","#cmBtn"].forEach(s=>$(s).style.display="none");
  $("#title").textContent=my[0];$("#subt").textContent=t(my[1]);window.cur="";window.pg=h;setPres();document.title=t(my[0])+" – GA Maju";
  $$(".bnav a").forEach(x=>x.removeAttribute("aria-current"));
  my[2]()}
 else _route();
 const pt=$("#ptf");if(pt)pt.style.display=my?"none":"";
 if(h==="dashboard"||h===""){$$(".bn-slide").forEach((s,i)=>{const q=window.GA_QUOTES[i];if(q&&!s.querySelector(".bn-pic"))s.insertAdjacentHTML("afterbegin",`<div class="bn-pic" aria-hidden="true"><svg viewBox="0 0 120 120">${MOTIF[q.m]||""}</svg></div>`)})}
 crumb();refreshNotif();applyLang()};
$("#view").addEventListener("click",e=>{if(e.target.closest("[data-set]")&&PF.lang==="id")return});
applyLang();route();
})();

