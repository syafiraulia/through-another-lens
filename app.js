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
  if(p.status!=='draft')window.interaksi?.(p.id);
  $('#del').onclick=()=>{if(confirm('Hapus tulisan ini?')){db.posts=db.posts.filter(x=>x!==p);save();location.hash='#/papan'}};
}
function tabs(on){return `<div class="bar">${[['papan','beranda'],['tulis','tulis'],['quote','quote clip']].map(([k,l])=>`<button class="${k===on?'on':''}" onclick="location.hash='#/${k}'">${l}</button>`).join('')}</div>`}
let arranging=false;
// posisi bebas: [x, y, lebar, lapisan] pada kanvas selebar 1000, disimpan di theme
async function arrange(){
  const grid=app.querySelector('.masonry');
  const ids=[...db.pins,...db.posts,...db.quotes].map(x=>x.id), order=db.theme?.order||[], hp=innerWidth<760, key=hp?'posHp':'pos', C=hp?400:1000, saved=db.theme?.[key];
  const items=[...grid.children].map((el,i)=>(el.dataset.id=ids[i],el));
  const at=el=>saved?.[el.dataset.id]||[0,1e6,0,0];
  items.sort((a,b)=>at(a)[1]-at(b)[1]||at(a)[0]-at(b)[0]||order.indexOf(a.dataset.id)-order.indexOf(b.dataset.id)).forEach(el=>grid.append(el));
  const edit=arranging&&document.body.classList.contains('editor');
  grid.insertAdjacentHTML('beforebegin',`<div class="bar"><button id="atur" class="${arranging?'on':''}">${arranging?'selesai atur':'atur posisi'}</button>${arranging?'<button id="rapi">rapikan ulang</button>':''}</div>`);
  $('#atur').onclick=()=>{arranging=!arranging;board()};
  if(arranging)$('#rapi').onclick=()=>{if(confirm('Kembalikan ke susunan rapi?')){delete db.theme?.[key];save();arranging=false;board()}};
  if(!edit&&!saved)return; // HP dan laptop punya susunan sendiri
  await Promise.all([...grid.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
  if(!grid.isConnected)return;
  const W=grid.clientWidth,k=W/C,pos={...saved};
  const bottom=Math.max(0,...items.filter(el=>pos[el.dataset.id]).map(el=>pos[el.dataset.id][1]+300));
  items.map(el=>[el,[(el.offsetLeft-grid.offsetLeft)/k,(el.offsetTop-grid.offsetTop)/k,el.offsetWidth/k,1]]).forEach(([el,p])=>{
    if(!pos[el.dataset.id])pos[el.dataset.id]=[p[0],p[1]+bottom,p[2],1]});
  grid.classList.add('free');if(edit)grid.classList.add('arranging');
  const fit=()=>{const h=Math.max(300,...items.map(el=>el.offsetTop+el.offsetHeight))+40;grid.style.height=h+'px';grid.style.marginBottom=h*(k-1)+'px'};
  const put=el=>{const [x,y,w,z]=pos[el.dataset.id];Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',zIndex:z})};
  grid.style.width=C+'px';grid.style.transform=`scale(${k})`;items.forEach(put);fit();
  if(!edit)return;
  const keep=()=>{db.theme={...db.theme,[key]:Object.fromEntries(items.map(el=>[el.dataset.id,pos[el.dataset.id]]))};save();fit()};
  const move=(el,x,y)=>{const p=pos[el.dataset.id];p[0]=Math.round(Math.max(0,Math.min(C-p[2],x)));p[1]=Math.round(Math.max(0,y));put(el)};
  items.forEach(el=>{
    el.tabIndex=0;el.insertAdjacentHTML('beforeend','<span class="grip" aria-hidden="true"></span>');
    el.onpointerdown=e=>{
      e.preventDefault();el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);
      const p=pos[el.dataset.id],[x,y,w]=p,sx=e.clientX,sy=e.clientY,size=e.target.classList.contains('grip');
      p[3]=Math.max(...items.map(i=>pos[i.dataset.id][3]))+1;put(el);
      el.onpointermove=m=>{const dx=(m.clientX-sx)/k,dy=(m.clientY-sy)/k;
        if(size){p[2]=Math.round(Math.max(80,Math.min(C-x,w+dx)));put(el)}else move(el,x+dx,y+dy)};
      el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null;keep()};
    };
    el.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();
      const n=e.shiftKey?10:1,p=pos[el.dataset.id];move(el,p[0]+d[0]*n,p[1]+d[1]*n);keep()};
  });
}
// video disimpan sebagai link saja
function media(link){
  let m;
  if(m=link.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/))
    return `<iframe class="${link.includes('/shorts/')?'tegak':''}" src="https://www.youtube.com/embed/${m[1]}" title="video" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  if(m=link.match(/drive\.google\.com\/file\/d\/([\w-]+)/))
    return `<iframe src="https://drive.google.com/file/d/${m[1]}/preview" title="video" allowfullscreen></iframe>`;
  if(m=link.match(/vimeo\.com\/(\d+)/))
    return `<iframe src="https://player.vimeo.com/video/${m[1]}" title="video" allowfullscreen></iframe>`;
  if(/^(https:\/\/|video\/).+\.(mp4|webm)$/i.test(link))return `<video src="${esc(link)}" controls playsinline preload="metadata"></video>`;
  return '';
}
function board(){
  app.innerHTML=tabs('papan')+`<h2>papan through another lensku</h2>${line}<div class="bar"><label class="btn file">+ pin gambar<input id="pin" type="file" accept="image/*" hidden></label><button id="vid">+ pin video</button></div><div class="masonry">${
  db.pins.map(x=>`<div class="pin">${x.video?media(x.video):`<img src="${src(x.img)}" alt="pin">`}<button class="x" data-p="${x.id}">hapus</button></div>`).join('')+
  db.posts.map(p=>`<div class="pin"><a href="#/baca/${p.id}" style="text-decoration:none">${p.img?`<img src="${src(p.img)}" alt="">`:''}<h2>${esc(p.title)}</h2></a><small>${p.status==='draft'?'draft · ':''}Ditulis pada ${esc(p.date)}</small></div>`).join('')+
  db.quotes.map(q=>`<div class="pin"><div class="quote">${esc(q.text)}</div><div class="bar"><button data-e="${q.id}">edit</button><button data-d="${q.id}">hapus</button></div></div>`).join('')}</div>
  <div class="bar"><button id="exp">unduh cadangan</button><label class="btn" style="margin:0;display:inline-flex;align-items:center">pulihkan cadangan<input id="imp" type="file" accept=".json" hidden></label></div>`;
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(confirm('Hapus kutipan?')){db.quotes=db.quotes.filter(q=>q.id!==b.dataset.d);save();board()}});
  app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{location.hash='#/quote/'+b.dataset.e});
  arrange();
  $('#vid').onclick=()=>{const v=(prompt('Tempel link video (YouTube, Google Drive, atau Vimeo):')||'').trim();if(!v)return;
    if(!media(v))return alert('Link video tidak dikenali.');
    db.pins.unshift({id:uid(),video:v});if(!save())db.pins.shift();board()};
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
  $('#rs').onclick=()=>{const {order,pos,posHp}=db.theme||{};db.theme={...(order&&{order}),...(pos&&{pos}),...(posHp&&{posHp})};save();applyTheme();look()};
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
// playlist / rekomendasi musik
function embed(u){let m;
  if(m=u.match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist)\/(\w+)/))return `https://open.spotify.com/embed/${m[1]}/${m[2]}`;
  if(m=u.match(/[?&]list=([\w-]+)/))if(/youtu/.test(u))return `https://www.youtube.com/embed/videoseries?list=${m[1]}`;
  if(m=u.match(/(?:youtu\.be\/|[?&]v=)([\w-]{11})/))return `https://www.youtube.com/embed/${m[1]}`;
  return '';
}
// file mp3 ada di folder musik/ di repo
function mp3(u){u=(u||'').trim();if(!/\.(mp3|m4a)$/i.test(u))return '';return /^https:\/\//.test(u)?u:encodeURI('musik/'+u.replace(/^musik\//,''))}
function play(a){
  let box=$('#player');if(!box){box=document.createElement('div');box.id='player';document.body.append(box)}
  box.innerHTML=`<button aria-label="tutup pemutar">✕</button>${mp3(a.link)?`<audio src="${esc(mp3(a.link))}" controls autoplay></audio>`:`<iframe src="${embed(a.link)}" title="pemutar musik" allow="autoplay; encrypted-media"></iframe>`}`;
  const au=box.querySelector('audio');if(au)au.onerror=()=>alert('File lagu tidak ditemukan. Cek nama file di folder musik.');
  box.querySelector('button').onclick=()=>box.remove();
}
function music(){
  const L=db.albums||[];
  app.innerHTML=`<h1 class="mid-t">playlist</h1><div class="albums">${L.map(a=>`<button class="album" data-a="${a.id}" aria-label="${esc(a.title)}">${src(a.img)?`<img src="${src(a.img)}" alt="">`:`<span>${esc(a.title)}</span>`}</button>`).join('')}</div>${L.length?'':'<p style="text-align:center">belum ada lagu.</p>'}<div class="bar mid"><a class="btn file" href="#/album">+ tambah musik</a></div>`;
  app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>detail(L.find(a=>a.id===b.dataset.a)));
}
function detail(a){
  const d=document.createElement('dialog');d.className='detail';
  const link=mp3(a.link)||/^https:\/\//.test(a.link)?a.link:'';
  d.innerHTML=`<button class="tutup" aria-label="tutup">✕</button>${a.badge?`<span class="badge">${esc(a.badge)}</span>`:''}${src(a.img)?`<img src="${src(a.img)}" alt="">`:''}<h2>${esc(a.title)}</h2><small>${esc(a.artist)}</small>
  <ol>${(a.tracks||'').split('\n').filter(t=>t.trim()).map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
  ${link?'<button class="dengar">dengarkan ▶</button>':''}${document.body.classList.contains('editor')?'<div class="kelola"><button class="ubah">edit</button><button class="buang">hapus</button></div>':''}`;
  document.body.append(d);d.showModal();
  d.onclose=()=>d.remove();
  const on=(c,f)=>{const el=d.querySelector(c);if(el)el.onclick=f};
  on('.tutup',()=>d.close());
  on('.dengar',()=>{d.close();mp3(link)||embed(link)?play(a):window.open(link,'_blank','noopener')});
  on('.ubah',()=>{d.close();location.hash='#/album/'+a.id});
  on('.buang',()=>{if(confirm('Hapus musik ini?')){db.albums=db.albums.filter(x=>x.id!==a.id);save();d.close();music()}});
  // warna kartu = warna paling dominan di sampul, dibuat lebih muda
  if(src(a.img)){const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d');x.drawImage(i,0,0,40,40);
    const p=x.getImageData(0,0,40,40).data,n={};let best;
    for(let k=0;k<p.length;k+=4){const key=(p[k]>>5)+','+(p[k+1]>>5)+','+(p[k+2]>>5);const g=n[key]||(n[key]=[0,0,0,0]);g[0]++;g[1]+=p[k];g[2]+=p[k+1];g[3]+=p[k+2];if(!best||g[0]>best[0])best=g}
    d.style.background=`rgb(${best.slice(1).map(v=>Math.round(v/best[0]*.35+255*.65))})`};i.src=a.img}
}
function albumForm(id){
  const o=(db.albums||[]).find(x=>x.id===id);let img=o?o.img:'';
  const f=(k,l)=>`<label for="m-${k}">${l}</label><input type="text" id="m-${k}">`;
  app.innerHTML=`<div class="form"><h1>musik</h1>${f('title','Judul lagu / album / playlist')}${f('artist','Penyanyi')}${f('badge','Catatan singkat, misalnya: lagu favorit bulan ini')}${f('link','Link Spotify / YouTube, atau nama file mp3 (misalnya lagu.mp3)')}<label for="m-tracks">Daftar lagu (opsional, satu per baris)</label><textarea id="m-tracks" rows="8"></textarea><label for="m-img">Sampul</label><input type="file" id="m-img" accept="image/*"><div class="bar"><button class="on" id="ok">simpan</button></div></div>`;
  const K=['title','artist','badge','link','tracks'];if(o)K.forEach(k=>$('#m-'+k).value=o[k]||'');
  $('#m-img').onchange=e=>e.target.files[0]&&readImage(e.target.files[0],d=>img=d);
  $('#ok').onclick=()=>{const a={id:o?o.id:uid(),img};K.forEach(k=>a[k]=$('#m-'+k).value.trim());a.title=a.title||'tanpa judul';
    const old=db.albums||[];db.albums=o?old.map(x=>x===o?a:x):[a,...old];if(save())location.hash='#/musik';else db.albums=old};
}
// bagikan artikel
async function storyImage(p){
  await document.fonts.load('80px Crayon').catch(()=>{});
  const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,1080,1920);x.textAlign='center';x.textBaseline='top';
  let y=420;
  if(src(p.img)){const i=new Image();i.src=p.img;try{await i.decode();const s=Math.min(i.width,i.height);x.drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,90,220,900,900);y=1180}catch(e){}}
  const tulis=(t,font,color,gap,max)=>{x.font=font;x.fillStyle=color;let line='',n=0;
    for(const w of String(t||'').split(/\s+/)){if(line&&x.measureText(line+' '+w).width>880){x.fillText(line,540,y);y+=gap;line=w;if(++n>=max)return}else line=line?line+' '+w:w}
    if(line){x.fillText(line,540,y);y+=gap}};
  tulis(p.title,'80px Crayon, cursive','#191919',100,3);y+=20;
  tulis(p.sub,'38px Inter, sans-serif','#666',56,4);
  x.font='48px Crayon, cursive';x.fillStyle='#6f98b8';x.fillText('through another lens',540,1760);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  return new File([blob],'story.png',{type:'image/png'});
}
window.bagikan=id=>{
  const p=db.posts.find(x=>x.id===id);if(!p)return;
  const url=location.origin+location.pathname+'#/baca/'+id, text=encodeURIComponent(p.title+' '+url);
  const d=document.createElement('dialog');d.className='detail share';
  d.innerHTML=`<button class="tutup" aria-label="tutup">✕</button><h2>bagikan</h2>
  <button class="ig" disabled>menyiapkan gambar…</button>
  <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${text}">WhatsApp</a>
  <a class="btn" target="_blank" rel="noopener" href="https://www.threads.net/intent/post?text=${text}">Threads</a>
  <a class="btn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${text}">X</a>
  <button class="salin">salin link</button><button class="lain">lainnya</button><small></small>`;
  document.body.append(d);d.showModal();d.onclose=()=>d.remove();
  const q=s=>d.querySelector(s),info=t=>q('small').textContent=t;
  const salin=()=>navigator.clipboard.writeText(url).then(()=>info('link tersalin'),()=>info(url));
  q('.tutup').onclick=()=>d.close();q('.salin').onclick=salin;
  if(navigator.share)q('.lain').onclick=()=>navigator.share({title:p.title,url}).catch(()=>{});else q('.lain').remove();
  storyImage(p).then(file=>{
    const b=q('.ig');b.disabled=false;b.textContent='Instagram Story';
    b.onclick=()=>{salin();
      if(navigator.canShare?.({files:[file]}))navigator.share({files:[file]}).catch(()=>{});
      else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='story.png';a.click();info('gambar terunduh, link tersalin')}};
  }).catch(()=>q('.ig').textContent='gambar gagal dibuat');
};
function route(){applyTheme();customFont();logoFont();const [r,id]=location.hash.slice(2).split('/');({baca:()=>read(id),papan:board,rak:shelf,tampilan:look,buku:()=>book(id),tulis:()=>write(id),quote:()=>clip(id),tentang:()=>about(false),musik:music,album:()=>albumForm(id)}[r]||home)();scrollTo(0,0)}
addEventListener('hashchange',route);route();

const find=()=>{const v=$('#q').value.toLowerCase();document.querySelectorAll('.pin').forEach(p=>p.hidden=!p.textContent.toLowerCase().includes(v))};
$('#q').oninput=find;
$('#cari').onclick=()=>{const q=$('#q');q.hidden=!q.hidden;if(!q.hidden){location.hash='#/';q.focus()}else q.value='';find()};
$('#bagi').onclick=()=>{const [r,id]=location.hash.slice(2).split('/');if(r==='baca'&&db.posts.some(p=>p.id===id))return window.bagikan(id);const url='https://syafiraulia.github.io/through-another-lens';if(navigator.share)navigator.share({url}).catch(()=>{});else navigator.clipboard.writeText(url).then(()=>$('#bagi').textContent='tersalin')};
$('#masuk').onclick=()=>$('#masuk').textContent='segera hadir';
