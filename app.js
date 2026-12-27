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
  app.innerHTML=`<article class="post ${src(p.img)?'':'solo'}">${src(p.img)?`<figure><img src="${src(p.img)}" alt=""></figure>`:''}<div><h1>${esc(p.title)}</h1><small>${esc(p.date)}${p.status==='draft'?' · draft':''}</small><p class="sub">${esc(p.sub)}</p><p>${esc(p.body)}</p>
  <div class="bar"><a class="btn file" href="#/tulis/${p.id}">edit</a><button id="del">hapus</button></div></div></article>`;
  $('#del').onclick=()=>{if(confirm('Hapus tulisan ini?')){db.posts=db.posts.filter(x=>x!==p);save();location.hash='#/papan'}};
}
function tabs(on){return `<div class="bar">${[['papan','beranda'],['tulis','tulis'],['quote','quote clip']].map(([k,l])=>`<button class="${k===on?'on':''}" onclick="location.hash='#/${k}'">${l}</button>`).join('')}</div>`}
let arranging=false;
// urutan disimpan di theme supaya ikut tersimpan ke server
function arrange(){
  const grid=app.querySelector('.masonry');
  const ids=[...db.pins,...db.posts,...db.quotes].map(x=>x.id), order=db.theme?.order||[];
  [...grid.children].map((el,i)=>(el.dataset.id=ids[i],el)).sort((a,b)=>order.indexOf(a.dataset.id)-order.indexOf(b.dataset.id)).forEach(el=>grid.append(el));
  grid.insertAdjacentHTML('beforebegin',`<div class="bar"><button id="atur" class="${arranging?'on':''}">${arranging?'selesai atur':'atur posisi'}</button></div>`);
  $('#atur').onclick=()=>{arranging=!arranging;board()};
  if(!arranging||!document.body.classList.contains('editor'))return;
  grid.classList.add('arranging');
  const keep=()=>{db.theme={...db.theme,order:[...grid.children].map(el=>el.dataset.id)};save()};
  let drag;
  [...grid.children].forEach(el=>{
    el.draggable=true;
    el.insertAdjacentHTML('beforeend','<div class="bar"><button data-m="-1" aria-label="geser ke depan">←</button><button data-m="1" aria-label="geser ke belakang">→</button></div>');
    el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const n=b.dataset.m<0?el.previousElementSibling:el.nextElementSibling;if(!n)return;b.dataset.m<0?n.before(el):n.after(el);keep()});
    el.ondragstart=e=>{drag=el;e.dataTransfer.setData('text/plain',el.dataset.id)};
    el.ondragover=e=>{e.preventDefault();if(!drag||drag===el)return;const after=drag.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING;after?el.after(drag):el.before(drag)};
    el.ondrop=e=>e.preventDefault();
    el.ondragend=()=>{drag=null;keep()};
  });
}
function board(){
  app.innerHTML=tabs('papan')+`<h2>papan through another lensku</h2>${line}<div class="bar"><label class="btn file">+ pin gambar<input id="pin" type="file" accept="image/*" hidden></label></div><div class="masonry">${
  db.pins.map(x=>`<div class="pin"><img src="${src(x.img)}" alt="pin"><button class="x" data-p="${x.id}">hapus</button></div>`).join('')+
  db.posts.map(p=>`<div class="pin"><a href="#/baca/${p.id}" style="text-decoration:none">${p.img?`<img src="${src(p.img)}" alt="">`:''}<h2>${esc(p.title)}</h2></a><small>${p.status==='draft'?'draft':'terbit'}</small></div>`).join('')+
  db.quotes.map(q=>`<div class="pin"><div class="quote">${esc(q.text)}</div><div class="bar"><button data-e="${q.id}">edit</button><button data-d="${q.id}">hapus</button></div></div>`).join('')}</div>
  <div class="bar"><button id="exp">unduh cadangan</button><label class="btn" style="margin:0;display:inline-flex;align-items:center">pulihkan cadangan<input id="imp" type="file" accept=".json" hidden></label></div>`;
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(confirm('Hapus kutipan?')){db.quotes=db.quotes.filter(q=>q.id!==b.dataset.d);save();board()}});
  app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{location.hash='#/quote/'+b.dataset.e});
  arrange();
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
  app.innerHTML=tabs('quote')+`<div class="form"><label for="kt">Kutipan</label><textarea id="kt" rows="4"></textarea><div class="quote" id="pv" style="margin:16px 0"></div><button class="on" id="ok">tempel ke papan</button></div>`;
  const q=$('#kt');q.value=old?old.text:'';const show=()=>$('#pv').textContent=q.value;q.oninput=show;show();
  $('#ok').onclick=()=>{if(!q.value.trim())return;if(old)old.text=q.value;else db.quotes.unshift({id:uid(),text:q.value});if(save())location.hash='#/papan'};
}
const COLORS=['#e8641e','#2fa84f','#1d1d1d','#1f35c4','#cfccb8','#e79bb0'];
// warna punggung = warna yang paling banyak muncul di sampul
function coverColor(url,el){
  const i=new Image();i.onload=()=>{
    const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d');x.drawImage(i,0,0,40,40);
    const d=x.getImageData(0,0,40,40).data,n={};let best;
    for(let k=0;k<d.length;k+=4){const key=(d[k]>>5)+','+(d[k+1]>>5)+','+(d[k+2]>>5);
      const g=n[key]||(n[key]=[0,0,0,0]);g[0]++;g[1]+=d[k];g[2]+=d[k+1];g[3]+=d[k+2];if(!best||g[0]>best[0])best=g}
    const [R,G,B]=best.slice(1).map(v=>Math.round(v/best[0]));
    el.style.setProperty('--c',`rgb(${R},${G},${B})`);
    if(R*.299+G*.587+B*.114>160){const t=el.querySelector('.spine');t.style.color='#222';t.style.textShadow='none'}
  };i.src=url;
}
function shelf(){
  app.innerHTML=`<h1>rak buku</h1><p>Klik punggung buku untuk menariknya keluar.</p><div class="shelf"><div class="books">${db.books.map((b,i)=>`<button class="bk" data-i="${i}" aria-label="${esc(b.title)}" style="--c:${COLORS[b.color%6]||COLORS[0]}"><span class="spine" ${src(b.sp)?`style="background:url(${src(b.sp)}) center/100% 100%"`:''}>${src(b.sp)?'':esc(b.title)}</span><span class="cover">${b.img?`<img src="${src(b.img)}" alt="">`:`<b>${esc(b.title)}</b><i>${esc(b.author)}</i>`}</span></button>`).join('')}</div></div><div id="info" aria-live="polite"></div><div class="bar mid"><a class="btn file" href="#/buku">+ tambah buku</a></div>`;
  const all=app.querySelectorAll('.bk');
  all.forEach(el=>{const b=db.books[el.dataset.i],t=el.querySelector('.spine');
    if(src(b.sp))return;
    if(b.title.length>24)t.style.cssText='white-space:normal;line-height:15px;font-size:12px;padding:8px 7px';
    if(src(b.img))coverColor(b.img,el)});
  all.forEach(el=>el.onclick=()=>{const open=!el.classList.contains('open');all.forEach(x=>x.classList.remove('open'));const b=db.books[el.dataset.i],n=$('#info');
    if(!open){n.innerHTML='';return}el.classList.add('open');
    n.innerHTML=`<article><h2>${esc(b.title)}</h2><small>${esc(b.author)} · ${esc(b.kind)} · ${'★'.repeat(b.rating)}</small><p>${esc(b.text)}</p><div class="bar"><a class="btn file" href="#/buku/${b.id}">edit</a><button id="del">hapus</button></div></article>`;
    $('#del').onclick=()=>{if(confirm('Hapus buku ini?')){db.books=db.books.filter(x=>x!==b);save();shelf()}};
    setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'}),450)});
}
function book(id){
  const o=db.books.find(x=>x.id===id);let img=o?o.img:'',sp=o?o.sp||'':'';
  app.innerHTML=`<div class="form"><label for="t">Judul buku</label><input type="text" id="t"><label for="a">Penulis</label><input type="text" id="a"><label for="k">Jenis</label><select id="k"><option>ringkasan</option><option>review</option></select><label for="r">Bintang</label><select id="r">${[5,4,3,2,1].map(n=>`<option>${n}</option>`).join('')}</select><label for="x">Isi</label><textarea class="body" id="x" rows="10"></textarea><label for="f">Sampul (opsional)</label><input type="file" id="f" accept="image/*"><label for="sf">Gambar punggung buku (opsional, bentuk tegak dan ramping)</label><input type="file" id="sf" accept="image/*"><div class="bar"><button class="on" id="ok">taruh di rak</button></div></div>`;
  if(o){$('#t').value=o.title;$('#a').value=o.author;$('#k').value=o.kind;$('#r').value=o.rating;$('#x').value=o.text}
  $('#f').onchange=e=>e.target.files[0]&&readImage(e.target.files[0],d=>img=d);
  $('#sf').onchange=e=>e.target.files[0]&&readImage(e.target.files[0],d=>sp=d);
  $('#ok').onclick=()=>{const b={id:o?o.id:uid(),title:$('#t').value||'tanpa judul',author:$('#a').value,kind:$('#k').value,rating:+$('#r').value,text:$('#x').value,img,sp,color:o?o.color:db.books.length%6};
    const old=db.books;db.books=o?old.map(x=>x===o?b:x):[...old,b];if(save())location.hash='#/rak';else db.books=old};
}
function about(edit){
  let photo=db.aboutPhoto||'';
  const img=`<img id="ap" alt="foto aku" src="${src(photo)}" ${src(photo)?'':'hidden'}>`;
  app.innerHTML=`<div class="about ${src(photo)||edit?'':'solo'}">${src(photo)||edit?`<div>${img}${edit?'<label for="af">Foto</label><input type="file" id="af" accept="image/*"><div class="bar"><button id="ax">hapus foto</button></div>':''}</div>`:''}<div><h1>tentang aku</h1>${line}${edit?'<textarea id="ab" class="body" rows="10"></textarea>':`<article><p>${esc(db.about)}</p></article>`}<div class="bar"><button id="ed">${edit?'simpan':'edit'}</button></div></div></div>`;
  if(edit){
    $('#ab').value=db.about;
    const show=()=>{$('#ap').src=photo;$('#ap').hidden=!photo};
    $('#af').onchange=e=>e.target.files[0]&&readImage(e.target.files[0],d=>{photo=d;show()});
    $('#ax').onclick=()=>{photo='';$('#af').value='';show()};
  }
  $('#ed').onclick=()=>{if(edit){db.about=$('#ab').value;db.aboutPhoto=photo;save()}about(!edit)};
}
const THEME={name:'through another lens',hd:'#fefaec',lc:'#6f98b8',bg:'#ffffff',fg:'#191919',ac:'#191919',fh:'Crayon',fb:'Inter'};
function applyTheme(){const t={...THEME,...db.theme},r=document.documentElement.style;
  $('header .logo').textContent=t.name;for(const k of ['bg','fg','ac','hd','lc'])r.setProperty('--'+k,t[k]);for(const k of ['fh','fb'])r.setProperty('--'+k,`'${t[k]}'`)}
function customFont(){
  const t=db.theme||{};let fam='';
  if(t.ff){let s=$('#ff-css');if(!s){s=document.createElement('style');s.id='ff-css';document.head.append(s)}s.textContent=`@font-face{font-family:Punyaku;src:url(${t.ff})}`;fam='Punyaku'}
  else if(t.fc){fam=t.fc.replace(/[^A-Za-z0-9 ]/g,'').trim();let l=$('#fc-css');if(!l){l=document.createElement('link');l.id='fc-css';l.rel='stylesheet';document.head.append(l)}l.href='https://fonts.googleapis.com/css2?family='+fam.replace(/ /g,'+')+'&display=swap'}
  if(fam)document.documentElement.style.setProperty('--fh',`'${fam}'`);
}
function logoFont(){const t=db.theme||{};$('header .logo').style.fontFamily=t.ff||t.fc||t.fh?'var(--fh), cursive':''}
function look(){
  const t={...THEME,...db.theme};
  const pick=(k,l,list)=>`<label for="${k}">${l}</label><select id="${k}">${list.map(f=>`<option ${f===t[k]?'selected':''}>${f}</option>`).join('')}</select>`;
  app.innerHTML=`<div class="form"><h1>tampilan</h1><p>Perubahan di sini dilihat semua pengunjung.</p><label for="name">Nama di header</label><input type="text" id="name" value="${esc(t.name)}"><label for="hd">Warna latar header</label><input type="color" id="hd" value="${esc(t.hd)}"><label for="lc">Warna nama</label><input type="color" id="lc" value="${esc(t.lc)}">${[['bg','Warna latar'],['fg','Warna tulisan'],['ac','Warna aksen']].map(([k,l])=>`<label for="${k}">${l}</label><input type="color" id="${k}" value="${esc(t[k])}">`).join('')}
  ${pick('fh','Font judul',['Instrument Serif','Crayon','Special Elite','Playfair Display'])}${pick('fb','Font isi',['Inter','Source Serif 4','Courier Prime'])}<label for="fc">Font judul lain (ketik nama dari fonts.google.com, lalu Enter)</label><input type="text" id="fc" value="${esc(t.fc||'')}" placeholder="misalnya Caveat"><label for="up">Atau upload font sendiri (.ttf, .otf, .woff, maks 600 KB)</label><input type="file" id="up" accept=".ttf,.otf,.woff,.woff2"><div class="bar"><button class="on" id="sv">simpan</button><button id="rs">kembali ke awal</button></div></div>`;
  app.querySelectorAll('input,select').forEach(el=>el.oninput=()=>{db.theme={...db.theme,[el.id]:el.value};applyTheme();customFont();logoFont();save()});
  $('#fc').oninput=null;$('#fc').onchange=e=>{delete db.theme?.ff;db.theme={...db.theme,fc:e.target.value};applyTheme();customFont();logoFont();save()};
  $('#up').oninput=null;$('#up').onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>6e5){e.target.value='';e.target.insertAdjacentHTML('afterend','<small>File terlalu besar, maksimal 600 KB.</small>');return}const r=new FileReader();r.onload=()=>{db.theme={...db.theme,ff:r.result,fc:''};applyTheme();customFont();logoFont();save()};r.readAsDataURL(f)};
  $('#fh').addEventListener('input',()=>{delete db.theme.ff;delete db.theme.fc;$('#fc').value='';applyTheme();customFont();logoFont();save()});
  $('#sv').onclick=()=>{if(save())$('#sv').textContent='tersimpan ✓'};
  $('#rs').onclick=()=>{const order=db.theme?.order;db.theme=order?{order}:{};save();applyTheme();look()};
}
let editing=false;
const home0=home;
home=function(){
  home0();
  const side=app.querySelector('aside h3');
  if(side)side.textContent=db.sideTitle||'baru ditulis';
  if(editing){
    app.querySelectorAll('.home a.card').forEach(a=>a.insertAdjacentHTML('afterend',`<p class="ed"><a class="btn file" href="#/tulis/${a.getAttribute('href').split('/')[2]}">edit tulisan ini</a></p>`));
    app.querySelectorAll('.home .quote').forEach((d,i)=>d.insertAdjacentHTML('afterend',`<p class="ed"><a class="btn file" href="#/quote/${db.quotes[i].id}">edit kutipan</a></p>`));
    if(side){side.insertAdjacentHTML('afterend','<input type="text" id="st" aria-label="Judul kolom samping">');const s=$('#st');s.value=side.textContent;s.oninput=()=>{db.sideTitle=s.value;side.textContent=s.value||'baru ditulis';save()}}
  }
  app.insertAdjacentHTML('beforeend',`<div class="bar mid">${editing?'<a class="btn file" href="#/tulis">+ tulisan baru</a><a class="btn file" href="#/quote">+ kutipan</a>':''}<button id="eh">${editing?'selesai':'edit beranda'}</button></div>`);
  $('#eh').onclick=()=>{editing=!editing;home()};
};
home=board;
function route(){applyTheme();customFont();logoFont();const [r,id]=location.hash.slice(2).split('/');({baca:()=>read(id),papan:board,rak:shelf,tampilan:look,buku:()=>book(id),tulis:()=>write(id),quote:()=>clip(id),tentang:()=>about(false)}[r]||home)();scrollTo(0,0)}
addEventListener('hashchange',route);route();

const find=()=>{const v=$('#q').value.toLowerCase();document.querySelectorAll('.pin').forEach(p=>p.hidden=!p.textContent.toLowerCase().includes(v))};
$('#q').oninput=find;
$('#cari').onclick=()=>{const q=$('#q');q.hidden=!q.hidden;if(!q.hidden){location.hash='#/';q.focus()}else q.value='';find()};
$('#bagi').onclick=()=>{const url='https://syafiraulia.github.io/through-another-lens';if(navigator.share)navigator.share({url}).catch(()=>{});else navigator.clipboard.writeText(url).then(()=>$('#bagi').textContent='tersalin')};
$('#masuk').onclick=()=>$('#masuk').textContent='segera hadir';
