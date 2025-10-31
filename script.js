let data = JSON.parse(localStorage.getItem("merchandise")) || [];
let tab = "masuk";

function switchTab(name){
  tab=name;
  document.querySelectorAll(".tab-btn").forEach(b=>{
    b.classList.remove("text-blue-600","border-b-2","border-blue-600");
    b.classList.add("text-gray-500");
  });
  document.getElementById(`tab-${name}`).classList.add("text-blue-600","border-b-2","border-blue-600");
  const form=document.getElementById("form-section");
  const lap=document.getElementById("laporan");
  if(name==="laporan"){form.style.display="none";lap.classList.remove("hidden");}
  else{form.style.display="block";lap.classList.add("hidden");}
  const title={
    masuk:["📦 Input Merchandise Masuk","📋 Data Merchandise Masuk","💾 Simpan Data Masuk"],
    keluar:["📤 Input Merchandise Keluar","📋 Data Merchandise Keluar","📤 Simpan Data Keluar"],
    kembali:["🔄 Input Merchandise Kembali","📋 Data Merchandise Kembali","🔄 Simpan Data Kembali"]
  };
  if(title[name]){
    document.getElementById("form-title").textContent=title[name][0];
    document.getElementById("table-title").textContent=title[name][1];
    document.getElementById("submit").textContent=title[name][2];
  }
  updateTable();updateStock();
}

document.getElementById("form").addEventListener("submit",e=>{
  e.preventDefault();
  const item={
    id:Date.now(),
    nama:nama.value.trim(),
    kategori:kategori.value.trim(),
    jumlah:parseInt(jumlah.value),
    pic:pic.value.trim(),
    ket:ket.value.trim(),
    tanggal:new Date().toLocaleString("id-ID"),
    jenis:tab
  };
  data.push(item);
  localStorage.setItem("merchandise",JSON.stringify(data));
  e.target.reset();
  updateTable();updateStock();
});

function hapus(id){
  data=data.filter(i=>i.id!==id);
  localStorage.setItem("merchandise",JSON.stringify(data));
  updateTable();updateStock();
}

function updateTable(){
  const tbody=document.getElementById("tbody");
  tbody.innerHTML="";
  const filtered=data.filter(i=>i.jenis===tab);
  if(filtered.length===0){
    tbody.innerHTML='<tr><td colspan="7" class="py-6 text-center text-gray-500">📦 Belum ada data.</td></tr>';
    return;
  }
  filtered.forEach(i=>{
    tbody.innerHTML+=`
      <tr class="hover:bg-gray-50">
        <td class="px-4 py-2">${i.tanggal}</td>
        <td class="px-4 py-2">${i.nama}</td>
        <td class="px-4 py-2">${i.kategori}</td>
        <td class="px-4 py-2 ${i.jenis==='keluar'?'text-red-600':'text-green-600'}">${i.jenis==='keluar'?'-':i.jenis==='kembali'?'+':'+'}${i.jumlah}</td>
        <td class="px-4 py-2">${i.pic}</td>
        <td class="px-4 py-2">${i.ket||'-'}</td>
        <td class="px-4 py-2 text-center"><button onclick="hapus(${i.id})" class="text-red-600 hover:text-red-800">🗑️</button></td>
      </tr>`;
  });
}

function updateStock(){
  const stockList=document.getElementById("stock-list");
  const laporanInfo=document.getElementById("laporan-info");
  const stok={};
  data.forEach(i=>{
    const key=i.nama+"_"+i.kategori;
    if(!stok[key])stok[key]={nama:i.nama,kategori:i.kategori,stok:0,masuk:0,keluar:0,kembali:0};
    if(i.jenis==="masuk"){stok[key].stok+=i.jumlah;stok[key].masuk+=i.jumlah;}
    if(i.jenis==="keluar"){stok[key].stok-=i.jumlah;stok[key].keluar+=i.jumlah;}
    if(i.jenis==="kembali"){stok[key].stok+=i.jumlah;stok[key].kembali+=i.jumlah;}
  });

  const totalItem = Object.values(stok).reduce((sum,s)=>sum+s.stok,0);
  const tanggal = new Date().toLocaleString("id-ID");
  laporanInfo.textContent = `Tanggal Laporan: ${tanggal} | Total Item: ${totalItem}`;

  if(Object.keys(stok).length===0){
    stockList.innerHTML='<p class="text-gray-500 text-center py-8">Belum ada data stok.</p>';return;
  }
  stockList.innerHTML="";
  for(const s in stok){
    const st=stok[s];
    stockList.innerHTML+=`
      <div class="p-4 border rounded-md bg-gray-50">
        <div class="flex justify-between">
          <div>
            <h4 class="font-semibold">${st.nama}</h4>
            <p class="text-gray-500 text-xs">${st.kategori}</p>
          </div>
          <div class="text-right">
            <p class="font-bold ${st.stok>=0?'text-green-600':'text-red-600'}">Stok: ${st.stok}</p>
            <p class="text-xs text-gray-500">📦 ${st.masuk} | 📤 ${st.keluar} | 🔄 ${st.kembali}</p>
          </div>
        </div>
      </div>`;
  }
}

document.getElementById("download").addEventListener("click",()=>{
  const stok={};
  data.forEach(i=>{
    const k=i.nama+"_"+i.kategori;
    if(!stok[k])stok[k]={nama:i.nama,kategori:i.kategori,stok:0,masuk:0,keluar:0,kembali:0};
    if(i.jenis==="masuk"){stok[k].stok+=i.jumlah;stok[k].masuk+=i.jumlah;}
    if(i.jenis==="keluar"){stok[k].stok-=i.jumlah;stok[k].keluar+=i.jumlah;}
    if(i.jenis==="kembali"){stok[k].stok+=i.jumlah;stok[k].kembali+=i.jumlah;}
  });
  const totalItem = Object.values(stok).reduce((sum,s)=>sum+s.stok,0);
  const tanggal = new Date().toLocaleString("id-ID");
  
  let csv = "\uFEFF";
  csv += `Laporan Stok Merchandise ITSB;\nTanggal Unduh;${tanggal}\nTotal Item;${totalItem}\n\n`;
  csv += "Nama Barang;Kategori;Masuk;Keluar;Kembali;Stok\n";
  for(const s in stok){
    const st=stok[s];
    csv += `${st.nama};${st.kategori};${st.masuk};${st.keluar};${st.kembali};${st.stok}\n`;
  }
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "Laporan_Stok_Merchandise_ITSB.csv";
  a.click();
});

updateTable();updateStock();
document.getElementById("tab-masuk").addEventListener("click",()=>switchTab("masuk"));
document.getElementById("tab-keluar").addEventListener("click",()=>switchTab("keluar"));
document.getElementById("tab-kembali").addEventListener("click",()=>switchTab("kembali"));
document.getElementById("tab-laporan").addEventListener("click",()=>switchTab("laporan"));
