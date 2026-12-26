const KEY='throughAnotherLens.v1';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
const seed={posts:[{id:'contoh',title:'waktu chat belum dibalas',sub:'Sepuluh menit yang rasanya seperti putus.',body:'Pesanku terkirim jam delapan. Sepuluh menit kemudian, di kepalaku kita sudah putus.\n\nTernyata dia cuma lagi nyetir.',img:'',status:'terbit',date:'26 Des 2026'}],
quotes:[{id:'q1',text:'rasa takutnya nyata, ceritanya belum tentu.'}],pieces:[],
about:'Hai, aku [nama penamu]. Aku menulis tentang perasaan yang datang terlalu besar, dan cara aku belajar menemaninya.'};
let db;
try{db={...seed,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){db=seed}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){alert('Penyimpanan penuh atau diblokir. Perubahan terakhir belum tersimpan. Unduh cadangan dulu.');return false}}
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const src=s=>/^data:image\//.test(s||'')?esc(s):'';
const line='<span class="line"></span>';
function readImage(file,cb){const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height));const c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.8))};i.src=r.result};r.readAsDataURL(file)}

function home(){
  app.innerHTML=`<h1>catatan dari kepala yang ramai</h1>${line}<p class="serif">Tentang perasaan, hubungan, dan belajar pelan-pelan.</p>`+
  db.posts.filter(p=>p.status==='terbit').map(p=>`<a class="row" href="#/baca/${p.id}"><div><h2>${esc(p.title)}</h2><div class="serif">${esc(p.sub)}</div><small>${esc(p.date)}</small></div>${p.img?`<img src="${src(p.img)}" alt="">`:''}</a>`).join('');
}
function read(id){
  const p=db.posts.find(x=>x.id===id); if(!p) return home();
  app.innerHTML=`<article><h1>${esc(p.title)}</h1><div class="serif">${esc(p.sub)}</div><small>${esc(p.date)} · ${p.status==='draft'?'draft':'terbit'}</small>
  <div class="bar"><a class="btn" href="#/tulis/${p.id}" style="display:inline-flex;align-items:center;text-decoration:none">edit</a><button id="del">hapus</button></div>
  ${p.img?`<img src="${src(p.img)}" alt="">`:''}<p>${esc(p.body)}</p></article>`;
  $('#del').onclick=()=>{if(confirm('Hapus tulisan ini?')){db.posts=db.posts.filter(x=>x!==p);save();location.hash='#/papan'}};
}
function tabs(on){return `<div class="bar">${[['papan','papan'],['tulis','tulis'],['scrapbook','scrapbook'],['quote','quote clip']].map(([k,l])=>`<button class="${k===on?'on':''}" onclick="location.hash='#/${k}'">${l}</button>`).join('')}</div>`}
function board(){
  app.innerHTML=tabs('papan')+`<h2>papan through another lensku</h2>${line}<div class="masonry" style="margin-top:18px">${
  db.posts.map(p=>`<div class="pin"><a href="#/baca/${p.id}" style="text-decoration:none">${p.img?`<img src="${src(p.img)}" alt="">`:''}<h2>${esc(p.title)}</h2></a><small>${p.status==='draft'?'draft':'terbit'}</small></div>`).join('')+
  db.quotes.map(q=>`<div class="pin"><div class="quote">${esc(q.text)}</div><div class="bar"><button data-e="${q.id}">edit</button><button data-d="${q.id}">hapus</button></div></div>`).join('')}</div>
  <div class="bar"><button id="exp">unduh cadangan</button><label class="btn" style="margin:0;display:inline-flex;align-items:center">pulihkan cadangan<input id="imp" type="file" accept=".json" hidden></label></div>`;
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(confirm('Hapus kutipan?')){db.quotes=db.quotes.filter(q=>q.id!==b.dataset.d);save();board()}});
  app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{location.hash='#/quote/'+b.dataset.e});
  $('#exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='cadangan-through-another-lens.json';a.click()};
  $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);if(!Array.isArray(d.posts))throw 0;if(!confirm('Ganti semua isi dengan cadangan ini?'))return;db={...seed,...d};save();board()}catch(x){alert('Berkas cadangan tidak terbaca.')}})};
}
function write(id){
  const old=db.posts.find(x=>x.id===id); let img=old?old.img:'';
  app.innerHTML=(old?'':tabs('tulis'))+`<div class="form"><label for="t">Judul</label><input type="text" class="title" id="t"><label for="s">Kalimat pembuka</label><input type="text" id="s"><label for="b">Cerita</label><textarea class="body" id="b" rows="12"></textarea><label for="f">Gambar sampul</label><input type="file" id="f" accept="image/*"><img id="pv" alt="" src="${src(img)}" ${img?'':'hidden'}>
  <div class="bar"><button id="dr">simpan di laci draft</button><button class="on" id="pb">terbitkan</button></div></div>`;
  $('#t').value=old?old.title:'';$('#s').value=old?old.sub:'';$('#b').value=old?old.body:'';
  $('#f').onchange=e=>e.target.files[0]&&readImage(e.target.files[0],d=>{img=d;$('#pv').src=d;$('#pv').hidden=false});
  const go=status=>{const p={id:old?old.id:uid(),title:$('#t').value||'tanpa judul',sub:$('#s').value,body:$('#b').value,img,status,date:old?old.date:today()};
    const before=db.posts;db.posts=old?before.map(x=>x.id===p.id?p:x):[p,...before];if(save())location.hash='#/baca/'+p.id;else db.posts=before};
  $('#dr').onclick=()=>go('draft');$('#pb').onclick=()=>go('terbit');
}
function clip(id){
  const old=db.quotes.find(q=>q.id===id);
  app.innerHTML=tabs('quote')+`<div class="form"><label for="q">Kutipan</label><textarea id="q" rows="4"></textarea><div class="quote" id="pv" style="margin:16px 0"></div><button class="on" id="ok">tempel ke papan</button></div>`;
  const q=$('#q');q.value=old?old.text:'';const show=()=>$('#pv').textContent=q.value;q.oninput=show;show();
  $('#ok').onclick=()=>{if(!q.value.trim())return;if(old)old.text=q.value;else db.quotes.unshift({id:uid(),text:q.value});if(save())location.hash='#/papan'};
}
let sel=null;
function scrap(){
  app.innerHTML=tabs('scrapbook')+`<div class="bar"><button data-a="note">+ kertas</button><button data-a="tape">+ selotip</button><button data-a="star">+ bintang</button><label class="btn" style="margin:0;display:inline-flex;align-items:center">+ foto<input id="ph" type="file" accept="image/*" hidden></label></div>
  <div class="bar"><button data-o="l">putar kiri</button><button data-o="r">putar kanan</button><button data-o="+">besarkan</button><button data-o="-">kecilkan</button><button data-o="t">ubah tulisan</button><button data-o="x">buang</button></div><div class="desk" id="desk"></div>`;
  const desk=$('#desk');
  const draw=()=>{desk.innerHTML='';db.pieces.forEach(p=>{const d=document.createElement('div');d.className='piece '+p.type+(p.id===sel?' sel':'');d.style.cssText=`left:${+p.x}%;top:${+p.y}%;width:${+p.w}px;transform:rotate(${+p.r}deg)`;
    if(p.type==='pola')d.innerHTML=`<img src="${src(p.img)}" alt="">${esc(p.text)}`;else if(p.type==='star')d.textContent='★';else d.textContent=p.text;
    d.onpointerdown=e=>{sel=p.id;const b=desk.getBoundingClientRect(),dx=e.clientX-b.left-p.x/100*b.width,dy=e.clientY-b.top-p.y/100*b.height;draw();
      const mv=ev=>{p.x=Math.max(0,Math.min(90,(ev.clientX-b.left-dx)/b.width*100));p.y=Math.max(0,Math.min(92,(ev.clientY-b.top-dy)/b.height*100));draw()};
      const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);save()};
      addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)};
    desk.appendChild(d)})};
  const add=(type,extra={})=>{const n=db.pieces.length;sel=uid();db.pieces.push({id:sel,type,x:10+n%5*8,y:10+n%4*10,w:type==='star'?70:type==='tape'?120:180,r:-4,text:type==='note'?'tulis di sini':'',...extra});if(!save())db.pieces.pop();draw()};
  app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>add(b.dataset.a));
  $('#ph').onchange=e=>{const f=e.target.files[0];if(f)readImage(f,d=>add('pola',{img:d,text:'kenangan'}));e.target.value=''};
  app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const p=db.pieces.find(x=>x.id===sel);if(!p)return;const o=b.dataset.o;
    if(o==='l')p.r-=6;if(o==='r')p.r+=6;if(o==='+')p.w=Math.min(340,p.w+20);if(o==='-')p.w=Math.max(50,p.w-20);if(o==='x')db.pieces=db.pieces.filter(x=>x!==p);
    if(o==='t'){const t=prompt('Tulisan:',p.text);if(t!==null)p.text=t}save();draw()});
  draw();
}
function about(edit){
  app.innerHTML=`<div class="form"><h1>tentang aku</h1>${line}${edit?'<textarea id="ab" class="body" rows="8"></textarea>':`<article><p>${esc(db.about)}</p></article>`}<div class="bar"><button id="ed">${edit?'simpan':'edit'}</button></div></div>`;
  if(edit)$('#ab').value=db.about;
  $('#ed').onclick=()=>{if(edit){db.about=$('#ab').value;save()}about(!edit)};
}
function route(){const [r,id]=location.hash.slice(2).split('/');({baca:()=>read(id),papan:board,tulis:()=>write(id),quote:()=>clip(id),scrapbook:scrap,tentang:()=>about(false)}[r]||home)();scrollTo(0,0)}
addEventListener('hashchange',route);route();
