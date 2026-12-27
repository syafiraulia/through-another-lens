const KEY='isiKepala.v1';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
const seed={posts:[{id:'contoh',title:'waktu chat belum dibalas',sub:'Sepuluh menit yang rasanya seperti putus.',body:'Pesanku terkirim jam delapan. Sepuluh menit kemudian, di kepalaku kita sudah putus.\n\nTernyata dia cuma lagi nyetir.',img:'',status:'terbit',date:'26 Des 2026'}],
quotes:[{id:'q1',text:'rasa takutnya nyata, ceritanya belum tentu.'}],pieces:[],pins:[],
books:[{id:'b0',title:'contoh buku satu',author:'nama penulis',kind:'review',rating:4,text:'Tulis ringkasan atau kesanmu di sini.',img:'',color:0},{id:'b1',title:'contoh buku dua',author:'nama penulis',kind:'review',rating:4,text:'Tulis ringkasan atau kesanmu di sini.',img:'',color:1},{id:'b2',title:'contoh buku tiga',author:'nama penulis',kind:'review',rating:4,text:'Tulis ringkasan atau kesanmu di sini.',img:'',color:2},{id:'b3',title:'contoh buku empat',author:'nama penulis',kind:'review',rating:4,text:'Tulis ringkasan atau kesanmu di sini.',img:'',color:3}],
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
  const P=db.posts.filter(p=>p.status==='terbit');
  const card=(p,c='')=>`<a class="card ${c}" href="#/baca/${p.id}">${p.img?`<img src="${src(p.img)}" alt="">`:''}<h2>${esc(p.title)}</h2><p>${esc(p.sub)}</p><small>${esc(p.date)}</small></a>`;
  app.innerHTML=P.length?`<div class="home"><div>${P.length>1?P.slice(1,3).map(p=>card(p)).join(''):db.quotes.slice(0,2).map(q=>`<div class="card quote">${esc(q.text)}</div>`).join('')}</div>
  <div>${card(P[0],'lead')}${P.slice(3).map(p=>card(p)).join('')}</div>
  <aside><h3>baru ditulis</h3>${P.slice(0,5).map(p=>`<a class="mini" href="#/baca/${p.id}"><div><b>${esc(p.title)}</b><small>${esc(p.date)}</small></div>${p.img?`<img src="${src(p.img)}" alt="">`:''}</a>`).join('')}</aside></div>`:'<p>Belum ada tulisan. Buka papanku, lalu pilih tulis.</p>';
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
  app.innerHTML=tabs('papan')+`<h2>papanku</h2>${line}<div class="bar"><label class="btn file">+ pin gambar<input id="pin" type="file" accept="image/*" hidden></label></div><div class="masonry">${
  db.pins.map(x=>`<div class="pin"><img src="${src(x.img)}" alt="pin"><button class="x" data-p="${x.id}">hapus</button></div>`).join('')+
  db.posts.map(p=>`<div class="pin"><a href="#/baca/${p.id}" style="text-decoration:none">${p.img?`<img src="${src(p.img)}" alt="">`:''}<h2>${esc(p.title)}</h2></a><small>${p.status==='draft'?'draft':'terbit'}</small></div>`).join('')+
  db.quotes.map(q=>`<div class="pin"><div class="quote">${esc(q.text)}</div><div class="bar"><button data-e="${q.id}">edit</button><button data-d="${q.id}">hapus</button></div></div>`).join('')}</div>
  <div class="bar"><button id="exp">unduh cadangan</button><label class="btn" style="margin:0;display:inline-flex;align-items:center">pulihkan cadangan<input id="imp" type="file" accept=".json" hidden></label></div>`;
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(confirm('Hapus kutipan?')){db.quotes=db.quotes.filter(q=>q.id!==b.dataset.d);save();board()}});
  app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{location.hash='#/quote/'+b.dataset.e});
  $('#pin').onchange=e=>{const f=e.target.files[0];if(f)readImage(f,d=>{db.pins.unshift({id:uid(),img:d});if(!save())db.pins.shift();board()})};
  app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(confirm('Hapus pin?')){db.pins=db.pins.filter(x=>x.id!==b.dataset.p);save();board()}});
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
const COLORS=['#e8641e','#2fa84f','#1d1d1d','#1f35c4','#cfccb8','#e79bb0'];
function shelf(){
  app.innerHTML=`<h1>rak buku</h1><p>Klik punggung buku untuk menariknya keluar.</p><div class="shelf"><div class="books">${db.books.map((b,i)=>`<button class="bk" data-i="${i}" aria-label="${esc(b.title)}" style="--c:${COLORS[b.color%6]||COLORS[0]}"><span class="spine">${esc(b.title)}</span><span class="cover">${b.img?`<img src="${src(b.img)}" alt="">`:`<b>${esc(b.title)}</b><i>${esc(b.author)}</i>`}</span></button>`).join('')}</div></div><div id="info" aria-live="polite"></div><div class="bar mid"><a class="btn file" href="#/buku">+ tambah buku</a></div>`;
  const all=app.querySelectorAll('.bk');
  all.forEach(el=>el.onclick=()=>{const open=!el.classList.contains('open');all.forEach(x=>x.classList.remove('open'));const b=db.books[el.dataset.i],n=$('#info');
    if(!open){n.innerHTML='';return}el.classList.add('open');
    n.innerHTML=`<article><h2>${esc(b.title)}</h2><small>${esc(b.author)} · ${esc(b.kind)} · ${'★'.repeat(b.rating)}</small><p>${esc(b.text)}</p><div class="bar"><a class="btn file" href="#/buku/${b.id}">edit</a><button id="del">hapus</button></div></article>`;
    $('#del').onclick=()=>{if(confirm('Hapus buku ini?')){db.books=db.books.filter(x=>x!==b);save();shelf()}};
    setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'}),450)});
}
function book(id){
  const o=db.books.find(x=>x.id===id);let img=o?o.img:'';
  app.innerHTML=`<div class="form"><label for="t">Judul buku</label><input type="text" id="t"><label for="a">Penulis</label><input type="text" id="a"><label for="k">Jenis</label><select id="k"><option>ringkasan</option><option>review</option></select><label for="r">Bintang</label><select id="r">${[5,4,3,2,1].map(n=>`<option>${n}</option>`).join('')}</select><label for="x">Isi</label><textarea class="body" id="x" rows="10"></textarea><label for="f">Sampul (opsional)</label><input type="file" id="f" accept="image/*"><div class="bar"><button class="on" id="ok">taruh di rak</button></div></div>`;
  if(o){$('#t').value=o.title;$('#a').value=o.author;$('#k').value=o.kind;$('#r').value=o.rating;$('#x').value=o.text}
  $('#f').onchange=e=>e.target.files[0]&&readImage(e.target.files[0],d=>img=d);
  $('#ok').onclick=()=>{const b={id:o?o.id:uid(),title:$('#t').value||'tanpa judul',author:$('#a').value,kind:$('#k').value,rating:+$('#r').value,text:$('#x').value,img,color:o?o.color:db.books.length%6};
    const old=db.books;db.books=o?old.map(x=>x===o?b:x):[...old,b];if(save())location.hash='#/rak';else db.books=old};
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
const THEME={bg:'#fefaec',fg:'#4a4130',ac:'#6f98b8',fh:'Instrument Serif',fb:'Inter'};
function applyTheme(){const t={...THEME,...db.theme},r=document.documentElement.style;
  for(const k of ['bg','fg','ac'])r.setProperty('--'+k,t[k]);for(const k of ['fh','fb'])r.setProperty('--'+k,`'${t[k]}'`)}
function look(){
  const t={...THEME,...db.theme};
  const pick=(k,l,list)=>`<label for="${k}">${l}</label><select id="${k}">${list.map(f=>`<option ${f===t[k]?'selected':''}>${f}</option>`).join('')}</select>`;
  app.innerHTML=`<div class="form"><h1>tampilan</h1><p>Berlaku di browser ini saja.</p>${[['bg','Warna latar'],['fg','Warna tulisan'],['ac','Warna aksen']].map(([k,l])=>`<label for="${k}">${l}</label><input type="color" id="${k}" value="${esc(t[k])}">`).join('')}
  ${pick('fh','Font judul',['Instrument Serif','Crayon','Special Elite','Playfair Display'])}${pick('fb','Font isi',['Inter','Source Serif 4','Courier Prime'])}<div class="bar"><button id="rs">kembali ke awal</button></div></div>`;
  app.querySelectorAll('input,select').forEach(el=>el.oninput=()=>{db.theme={...db.theme,[el.id]:el.value};applyTheme();save()});
  $('#rs').onclick=()=>{delete db.theme;save();applyTheme();look()};
}
function route(){applyTheme();const [r,id]=location.hash.slice(2).split('/');({baca:()=>read(id),papan:board,rak:shelf,tampilan:look,buku:()=>book(id),tulis:()=>write(id),quote:()=>clip(id),scrapbook:scrap,tentang:()=>about(false)}[r]||home)();scrollTo(0,0)}
addEventListener('hashchange',route);route();
