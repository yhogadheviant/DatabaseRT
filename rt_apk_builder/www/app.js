
/* Simple PWA app - uses IndexedDB for storage */
const DB_NAME = 'rt_app_db', DB_VER = 1;
let db;

/* open DB */
function openDB(){ return new Promise((res,rej)=>{
  const req = indexedDB.open(DB_NAME, DB_VER);
  req.onupgradeneeded = e => {
    const d = e.target.result;
    if(!d.objectStoreNames.contains('residents')){
      const store = d.createObjectStore('residents',{keyPath:'id',autoIncrement:true});
      store.createIndex('name','name',{unique:false});
      store.createIndex('nik','nik',{unique:false});
    }
    if(!d.objectStoreNames.contains('dues')){
      const ds = d.createObjectStore('dues',{keyPath:'id',autoIncrement:true});
      ds.createIndex('residentId','residentId',{unique:false});
      ds.createIndex('month','month',{unique:false});
    }
  };
  req.onsuccess = ()=>{ db = req.result; res(db); };
  req.onerror = ()=> rej(req.error);
});}

/* helpers */
function tx(storeNames, mode='readonly'){ return db.transaction(storeNames, mode); }

async function addResident(data){
  const t = tx(['residents'],'readwrite'); const s = t.objectStore('residents');
  return new Promise((res,rej)=>{ const r = s.add(data); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function putResident(data){
  const t = tx(['residents'],'readwrite'); const s = t.objectStore('residents');
  return new Promise((res,rej)=>{ const r = s.put(data); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function getAllResidents(){
  const t = tx(['residents']); const s = t.objectStore('residents');
  return new Promise((res,rej)=>{ const r = s.getAll(); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function getResident(id){
  const t = tx(['residents']); const s = t.objectStore('residents');
  return new Promise((res,rej)=>{ const r = s.get(Number(id)); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function deleteResident(id){
  const t = tx(['residents'],'readwrite'); const s = t.objectStore('residents');
  return new Promise((res,rej)=>{ const r = s.delete(Number(id)); r.onsuccess=()=>res(true); r.onerror=()=>rej(r.error); });
}

/* dues */
async function addOrUpdateDues(entry){
  const t = tx(['dues'],'readwrite'); const s = t.objectStore('dues');
  // try find existing for resident+month
  const all = await getAllDues();
  const found = all.find(x=>x.residentId==entry.residentId && x.month==entry.month);
  if(found){ entry.id = found.id; return putDues(entry); }
  return new Promise((res,rej)=>{ const r = s.add(entry); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function putDues(data){
  const t = tx(['dues'],'readwrite'); const s = t.objectStore('dues');
  return new Promise((res,rej)=>{ const r = s.put(data); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function getAllDues(){
  const t = tx(['dues']); const s = t.objectStore('dues');
  return new Promise((res,rej)=>{ const r = s.getAll(); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
}
async function getDuesByMonth(month){
  const all = await getAllDues();
  return all.filter(x=>x.month==month);
}

/* UI actions */
document.addEventListener('DOMContentLoaded', async ()=>{
  await openDB();
  bindUI();
  loadSettingsUI();
  renderResidents();
});

function bindUI(){
  document.getElementById('newResidentBtn').onclick = showAddModal;
  document.getElementById('cancelResidentBtn').onclick = ()=> hideModal();
  document.getElementById('saveResidentBtn').onclick = saveResidentFromModal;
  document.getElementById('saveSettings').onclick = saveSettings;
  document.getElementById('searchInput').oninput = renderResidents;
  document.getElementById('viewDuesBtn').onclick = renderDuesForMonth;
  document.getElementById('reportSummaryBtn').onclick = showReportSummary;
  document.getElementById('exportCsvBtn').onclick = exportCSV;
  document.getElementById('arrearsReportBtn').onclick = showArrearsReport;
  document.getElementById('notifyBtn').onclick = sendLocalNotificationsForUnpaid;
  document.getElementById('loginBtn').onclick = doLogin;
  document.getElementById('lockBtn').onclick = doLogout;
  document.getElementById('payAllBtn').onclick = payAllForMonth;
}

function showAddModal(){
  openModal();
}

function openModal(data){
  document.getElementById('modalTitle').innerText = data ? 'Edit Warga' : 'Tambah Warga';
  ['r_name','r_nik','r_kk','r_address','r_phone','r_job'].forEach(id=> document.getElementById(id).value = data ? (data[id.replace('r_','')]||'') : '');
  document.getElementById('modal').dataset.editId = data ? data.id : '';
  document.getElementById('modal').style.display = 'flex';
}
function hideModal(){ document.getElementById('modal').style.display = 'none'; }

async function saveResidentFromModal(){
  if(!isLoggedIn()) return alert('Silakan login sebagai admin.');
  const id = document.getElementById('modal').dataset.editId;
  const data = {
    name: document.getElementById('r_name').value.trim(),
    nik: document.getElementById('r_nik').value.trim(),
    kk: document.getElementById('r_kk').value.trim(),
    address: document.getElementById('r_address').value.trim(),
    phone: document.getElementById('r_phone').value.trim(),
    job: document.getElementById('r_job').value.trim()
  };
  if(!data.name) return alert('Nama harus diisi');
  if(id){ data.id = Number(id); await putResident(data); } else { await addResident(data); }
  hideModal(); renderResidents();
}

async function renderResidents(){
  const q = document.getElementById('searchInput').value.toLowerCase();
  const list = document.getElementById('residentList'); list.innerHTML = '';
  const all = await getAllResidents();
  const filtered = all.filter(r=> [r.name, r.nik, r.address].join(' ').toLowerCase().includes(q));
  if(filtered.length===0) list.innerHTML = '<div class="small">Belum ada data warga.</div>';
  filtered.forEach(r=>{
    const div = document.createElement('div'); div.className='row';
    div.innerHTML = `<div style="flex:1"><strong>${r.name}</strong><div class="small">${r.nik||''} • ${r.kk||''} • ${r.address||''}</div></div>
      <div><button class="secondary" onclick="editResident(${r.id})">Edit</button></div>
      <div><button onclick="confirmDelete(${r.id})">Hapus</button></div>
      <div><button onclick="viewPayments(${r.id})">Iuran</button></div>`;
    list.appendChild(div);
  });
}

window.editResident = async function(id){
  const r = await getResident(id);
  openModal(r);
}

window.confirmDelete = async function(id){
  if(!isLoggedIn()) return alert('Login dulu.');
  if(confirm('Hapus data warga? ini juga akan menghapus pembayaran terkait.')){ await deleteResident(id); // also delete dues
    const dues = await getAllDues();
    for(const d of dues.filter(x=>x.residentId==id)) await putDues(Object.assign(d,{deleted:true})); // soft mark
    renderResidents(); renderDuesForMonth();
  }
}

window.viewPayments = async function(id){
  const r = await getResident(id);
  const month = document.getElementById('monthPicker').value || (new Date()).toISOString().slice(0,7);
  const dues = await getAllDues();
  const entry = dues.find(x=>x.residentId==id && x.month==month);
  const paid = entry && entry.paid;
  if(confirm(`${r.name} — Status ${month}: ${paid ? 'Lunas' : 'Belum lunas'}. Toggle bayar?`)){
    if(!isLoggedIn()) return alert('Login dulu.');
    await addOrUpdateDues({residentId:id, month, paid: !paid, amount: Number(localStorage.getItem('feeAmount')||50000), note:''});
    renderDuesForMonth();
  }
}

/* dues UI */
async function renderDuesForMonth(){
  const month = document.getElementById('monthPicker').value || (new Date()).toISOString().slice(0,7);
  const list = document.getElementById('duesList'); list.innerHTML = `<div class="small">Status untuk: ${month}</div>`;
  const residents = await getAllResidents(); const dues = await getDuesByMonth(month);
  residents.forEach(r=>{
    const d = dues.find(x=>x.residentId==r.id);
    const paid = d && d.paid;
    const div = document.createElement('div'); div.className='row';
    div.innerHTML = `<div style="flex:1"><strong>${r.name}</strong><div class="small">${r.address||''}</div></div>
      <div class="small">${paid ? 'Lunas' : 'Belum'}</div>
      <div><button onclick="togglePay(${r.id},'${month}')">${paid ? 'Batalkan' : 'Bayar'}</button></div>`;
    list.appendChild(div);
  });
}

window.togglePay = async function(residentId, month){
  if(!isLoggedIn()) return alert('Login sebagai admin.');
  const allDues = await getAllDues();
  const entry = allDues.find(x=>x.residentId==residentId && x.month==month);
  const paid = entry && entry.paid;
  await addOrUpdateDues({residentId, month, paid: !paid, amount: Number(localStorage.getItem('feeAmount')||50000)});
  renderDuesForMonth();
}

async function payAllForMonth(){
  if(!isLoggedIn()) return alert('Login dulu.');
  const month = document.getElementById('monthPicker').value || (new Date()).toISOString().slice(0,7);
  const residents = await getAllResidents();
  for(const r of residents){
    await addOrUpdateDues({residentId:r.id, month, paid:true, amount:Number(localStorage.getItem('feeAmount')||50000)});
  }
  renderDuesForMonth();
}

/* reports */
async function showReportSummary(){
  const month = document.getElementById('monthPicker').value || (new Date()).toISOString().slice(0,7);
  const residents = await getAllResidents(); const dues = await getDuesByMonth(month);
  const totalKK = residents.length; const paidCount = dues.filter(x=>x.paid).length;
  const totalCollected = dues.filter(x=>x.paid).reduce((s,x)=>s+(x.amount||0),0);
  document.getElementById('reportArea').innerHTML = `<div class="small">Bulan: ${month}</div>
    <div>Jumlah KK: ${totalKK}</div>
    <div>Sudah bayar: ${paidCount}</div>
    <div>Total masuk: Rp ${totalCollected.toLocaleString()}</div>`;
}

/* export CSV */
async function exportCSV(){
  const residents = await getAllResidents(); const dues = await getAllDues();
  let csv = 'id,name,nik,kk,address,phone,job,month,paid,amount\n';
  for(const r of residents){
    const related = dues.filter(d=>d.residentId==r.id);
    if(related.length==0){
      csv += `${r.id},"${r.name}","${r.nik || ''}","${r.kk || ''}","${r.address || ''}","${r.phone || ''}","${r.job || ''}",,,\n`;
    } else {
      for(const d of related){
        csv += `${r.id},"${r.name}","${r.nik || ''}","${r.kk || ''}","${r.address || ''}","${r.phone || ''}","${r.job || ''}",${d.month},${d.paid ? 'TRUE' : 'FALSE'},${d.amount || ''}\n`;
      }
    }
  }
  const blob = new Blob([csv],{type:'text/csv'}); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'rt_export.csv'; a.click(); URL.revokeObjectURL(url);
}


/* arrears per KK report */
async function showArrearsReport(){
  const month = document.getElementById('monthPicker').value || (new Date()).toISOString().slice(0,7);
  const residents = await getAllResidents(); const dues = await getDuesByMonth(month);
  // group by KK
  const kkMap = {};
  for(const r of residents){
    const kk = r.kk || '(No KK)';
    if(!kkMap[kk]) kkMap[kk] = {kk, members:0, unpaid:0, unpaidNames:[]};
    kkMap[kk].members += 1;
    const d = dues.find(x=>x.residentId==r.id);
    const paid = d && d.paid;
    if(!paid){ kkMap[kk].unpaid += 1; kkMap[kk].unpaidNames.push(r.name); }
  }
  const arr = Object.values(kkMap).sort((a,b)=>b.unpaid - a.unpaid);
  let html = `<div class="small">Tunggakan untuk: ${month}</div>`;
  if(arr.length===0) html += '<div class="small">Belum ada data.</div>';
  else {
    html += '<div style="margin-top:8px">';
    for(const k of arr){
      html += `<div style="padding:8px;border-bottom:1px solid #eee"><strong>KK: ${k.kk}</strong> • Anggota: ${k.members} • Tunggakan: ${k.unpaid}`;
      if(k.unpaid>0) html += `<div class="small">Nama: ${k.unpaidNames.join(', ')}</div>`;
      html += `</div>`;
    }
    html += '</div>';
  }
  document.getElementById('reportArea').innerHTML = html;
}

/* Notification helpers */
function canNotify(){ return ('Notification' in window); }
async function requestNotifyPermission(){
  if(!canNotify()) return alert('Browser ini tidak mendukung notifikasi.');
  if(Notification.permission === 'granted') return true;
  if(Notification.permission === 'denied') return false;
  const p = await Notification.requestPermission();
  return p === 'granted';
}

async function sendLocalNotificationsForUnpaid(){
  const ok = await requestNotifyPermission();
  if(!ok) return alert('Izin notifikasi tidak diberikan.');
  const month = document.getElementById('monthPicker').value || (new Date()).toISOString().slice(0,7);
  const residents = await getAllResidents(); const dues = await getDuesByMonth(month);
  let count = 0;
  for(const r of residents){
    const d = dues.find(x=>x.residentId==r.id);
    const paid = d && d.paid;
    if(!paid){
      const title = 'Pengingat Iuran RT';
      const body = `${r.name} — Belum bayar iuran untuk ${month}. Nominal: Rp ${Number(localStorage.getItem('feeAmount')||50000).toLocaleString()}`;
      new Notification(title, { body, silent: false });
      count++;
    }
  }
  alert(`Notifikasi terkirim ke perangkat ini untuk ${count} warga (yang belum bayar).`);
}

/* settings/auth */
function saveSettings(){
  const v = Number(document.getElementById('feeAmount').value||0);
  localStorage.setItem('feeAmount', v);
  const pass = document.getElementById('adminPass').value;
  if(pass) localStorage.setItem('adminPass', pass);
  alert('Pengaturan disimpan.');
}
function loadSettingsUI(){
  document.getElementById('feeAmount').value = localStorage.getItem('feeAmount') || 50000;
  document.getElementById('adminPass').value = '';
  updateAuthUI();
}
function isLoggedIn(){ return localStorage.getItem('logged') === '1'; }
function doLogin(){
  const pass = localStorage.getItem('adminPass');
  if(!pass){ const p = prompt('Buat password admin sekarang:'); if(!p) return; localStorage.setItem('adminPass',p); alert('Password dibuat. Silakan login lagi.'); return; }
  const attempt = prompt('Masukkan password admin:');
  if(attempt === pass){ localStorage.setItem('logged','1'); updateAuthUI(); alert('Login berhasil'); } else alert('Password salah');
}
function doLogout(){ localStorage.removeItem('logged'); updateAuthUI(); alert('Logout'); }
function updateAuthUI(){ if(isLoggedIn()){ document.getElementById('loginBtn').style.display='none'; document.getElementById('lockBtn').style.display='inline-block'; } else { document.getElementById('loginBtn').style.display='inline-block'; document.getElementById('lockBtn').style.display='none'; } }
