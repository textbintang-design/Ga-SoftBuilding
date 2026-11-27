
/* PERFORMA — jaring pengaman gambar: semua <img> di luar lightbox dimuat lazy & didekode async.
   (Gambar dari renderer sudah membawa atribut ini; modul ini menangkap yang dibuat belakangan.) */
(()=>{
const tune=()=>document.querySelectorAll("img:not([data-t])").forEach(i=>{i.dataset.t=1;if(!i.closest("#lb")&&!i.loading)i.loading="lazy";if(!i.decoding)i.decoding="async";if(!i.alt)i.alt=""});
new MutationObserver(()=>requestAnimationFrame(tune)).observe(document.body,{childList:true,subtree:true});tune();
})();

