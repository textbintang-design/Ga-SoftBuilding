
/* TOAST + data awal area untuk data contoh */
["kendaraan","laptop","asettambahan","peralatan"].forEach(k=>D[k].forEach((r,i)=>{if(!r.area)r.area=["Bandung","Surabaya","HO (Pluit)","Mangga Dua","Semarang"][i%5]}));
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),2800)}

