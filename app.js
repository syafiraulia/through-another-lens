const KEY='throughAnotherLens.v1';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
const seed={posts:[],
quotes:[{id:'q1',text:'rasa takutnya nyata, ceritanya belum tentu.'}],pieces:[],
about:'Hai, aku [nama penamu]. Aku menulis tentang perasaan yang datang terlalu besar, dan cara aku belajar menemaninya.'};
let db;
try{db={...seed,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){db=seed}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){alert('Penyimpanan penuh atau diblokir. Perubahan terakhir belum tersimpan. Unduh cadangan dulu.');return false}}
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const src=s=>/^(data:image\/|images\/[a-z0-9]+\.jpg$)/.test(s||'')?esc(s):'';
const REPO='syafiraulia/through-another-lens',TKEY=KEY+'.token';
let token='';try{token=localStorage.getItem(TKEY)||''}catch(e){}
const owner=()=>!!token||db.posts.some(p=>!p.online)||db.pieces.length>0;
async function gh(path,opt={}){
  const r=await fetch('https://api.github.com/repos/'+REPO+path,{cache:'no-store',...opt,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github.raw+json',...opt.headers}});
  if(!r.ok){const e=new Error('GitHub '+r.status);e.status=r.status;throw e}
  return r;
}
const b64=t=>{const u=new TextEncoder().encode(t);let o='';for(let i=0;i<u.length;i+=32768)o+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(o)};
async function getFile(path){
  try{const meta=await (await gh('/contents/'+path,{headers:{Accept:'application/vnd.github+json'}})).json();
    const text=await (await gh('/contents/'+path)).text();return {sha:meta.sha,text}}
  catch(e){if(e.status===404)return {sha:undefined,text:''};throw e}
}
const putFile=(path,content,sha,message)=>gh('/contents/'+path,{method:'PUT',headers:{Accept:'application/vnd.github+json'},body:JSON.stringify({message,content,sha})});
async function loadOnline(){
  if(token){const f=await getFile('posts.json');return f.text?JSON.parse(f.text):{posts:[],about:''}}
  const r=await fetch('posts.json?t='+Date.now());return r.ok?r.json():{posts:[],about:''};
}
async function changeOnline(fn){
  const f=await getFile('posts.json');const data=f.text?JSON.parse(f.text):{posts:[],about:''};
  fn(data);await putFile('posts.json',b64(JSON.stringify(data,null,1)),f.sha,'Perbarui tulisan');
}
async function publish(p){
  if(p.img.startsWith('data:')){const path='images/'+uid()+'.jpg';await putFile(path,p.img.split(',')[1],undefined,'Tambah gambar');p.localImg=p.img;p.img=path}
  const {online,localImg,...clean}=p;
  await changeOnline(d=>{const i=d.posts.findIndex(x=>x.id===p.id);if(i<0)d.posts.unshift(clean);else d.posts[i]=clean});
  p.online=true;
}
const unpublish=id=>changeOnline(d=>{d.posts=d.posts.filter(x=>x.id!==id)});
async function sync(){
  try{const d=await loadOnline();const ids=new Set(d.posts.map(p=>p.id));
    db.posts=[...db.posts.filter(p=>!ids.has(p.id)&&!p.online),...d.posts.map(p=>({...p,online:true}))];
    if(d.about)db.about=d.about;
    if(d.aboutImg)db.aboutImg=d.aboutImg;
    try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}
  }catch(e){if(token)alert('Belum bisa mengambil tulisan online. Cek koneksi atau token.')}
}
const picture=p=>src(p.localImg||p.img);
function kunci(){
  app.innerHTML=`<div class="form"><h1>pintu penulis</h1>${line}<p class="serif">Tempel token GitHub di sini supaya bisa menerbitkan dari HP ini. Jangan pernah bagikan token ke siapa pun.</p>
  <label for="tk">Token</label><input type="text" id="tk" autocomplete="off" autocapitalize="off" style="-webkit-text-security:disc">
  <div class="bar"><button class="on" id="in">masuk</button>${token?'<button id="out">keluar dari HP ini</button>':''}</div></div>`;
  $('#in').onclick=async()=>{const old=token;token=$('#tk').value.trim();if(!token){token=old;return}
    try{const r=await (await gh('',{headers:{Accept:'application/vnd.github+json'}})).json();if(!r.permissions||!r.permissions.push)throw 0;
      localStorage.setItem(TKEY,token);await sync();alert('Berhasil masuk.');location.hash='#/papan';chrome()}
    catch(e){token=old;alert('Token tidak diterima. Cek lagi repo dan izinnya.')}};
  if(token)$('#out').onclick=()=>{localStorage.removeItem(TKEY);token='';chrome();location.hash='#/'};
}
const chrome=()=>{$('a[href="#/papan"]').hidden=!owner()};
const line='<span class="line"></span>';
function readImage(file,cb){const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height));const c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.8))};i.src=r.result};r.readAsDataURL(file)}

function home(){
  app.innerHTML=`<h1>catatan dari kepala yang ramai</h1>${line}<p class="serif">Tentang perasaan, hubungan, dan belajar pelan-pelan.</p>`+
  db.posts.filter(p=>p.status==='terbit').map(p=>`<a class="row" href="#/baca/${p.id}"><div><h2>${esc(p.title)}</h2><div class="serif">${esc(p.sub)}</div><small>${esc(p.date)}</small></div>${p.img?`<img src="${picture(p)}" alt="">`:''}</a>`).join('')+(db.posts.some(p=>p.status==='terbit')?'':'<p class="serif">Belum ada tulisan.</p>');
}
function read(id){
  const p=db.posts.find(x=>x.id===id); if(!p) return home();
  app.innerHTML=`<article><h1>${esc(p.title)}</h1><div class="serif">${esc(p.sub)}</div><small>${esc(p.date)} · ${p.status==='draft'?'draft':'terbit'}</small>
  ${owner()?`<div class="bar"><a class="btn" href="#/tulis/${p.id}" style="display:inline-flex;align-items:center;text-decoration:none">edit</a><button id="del">hapus</button></div>`:''}
  ${p.img?`<img src="${picture(p)}" alt="">`:''}<p>${esc(p.body)}</p></article>`;
  if(owner())$('#del').onclick=async()=>{if(!confirm('Hapus tulisan ini?'))return;
    if(p.online){if(!token)return alert('Masuk dulu di pintu penulis.');try{await unpublish(p.id)}catch(e){return alert('Gagal menghapus online. Coba lagi.')}}
    db.posts=db.posts.filter(x=>x.id!==p.id);save();location.hash='#/papan'};
}
function tabs(on){return `<div class="bar">${[['papan','papan'],['tulis','tulis'],['scrapbook','scrapbook'],['quote','quote clip']].map(([k,l])=>`<button class="${k===on?'on':''}" onclick="location.hash='#/${k}'">${l}</button>`).join('')}</div>`}
function board(){
  app.innerHTML=tabs('papan')+`<h2>papan through another lensku</h2>${line}<div class="masonry" style="margin-top:18px">${
  db.posts.map(p=>`<div class="pin"><a href="#/baca/${p.id}" style="text-decoration:none">${p.img?`<img src="${picture(p)}" alt="">`:''}<h2>${esc(p.title)}</h2></a><small>${p.status==='draft'?'draft':'terbit'}</small></div>`).join('')+
  db.quotes.map(q=>`<div class="pin"><div class="quote">${esc(q.text)}</div><div class="bar"><button data-e="${q.id}">edit</button><button data-d="${q.id}">hapus</button></div></div>`).join('')}</div>
  <div class="bar"><button id="exp">unduh cadangan</button><label class="btn" style="margin:0;display:inline-flex;align-items:center">pulihkan cadangan<input id="imp" type="file" accept=".json" hidden></label></div>`;
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(confirm('Hapus kutipan?')){db.quotes=db.quotes.filter(q=>q.id!==b.dataset.d);save();board()}});
  app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{location.hash='#/quote/'+b.dataset.e});
  $('#exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='cadangan-through-another-lens.json';a.click()};
  $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);if(!Array.isArray(d.posts))throw 0;if(!confirm('Ganti semua isi dengan cadangan ini?'))return;db={...seed,...d};save();board()}catch(x){alert('Berkas cadangan tidak terbaca.')}})};
}
function write(id){
  const old=db.posts.find(x=>x.id===id); let img=old?old.img:'';
  app.innerHTML=(old?'':tabs('tulis'))+`<div class="form"><label for="t">Judul</label><input type="text" class="title" id="t"><label for="s">Kalimat pembuka</label><input type="text" id="s"><label for="b">Cerita</label><textarea class="body" id="b" rows="12"></textarea><label for="f">Gambar sampul</label><input type="file" id="f" accept="image/*"><img id="pv" alt="" src="${old?picture(old):''}" ${img?'':'hidden'}>
  <div class="bar"><button id="dr">simpan di laci draft</button><button class="on" id="pb">terbitkan</button></div></div>`;
  $('#t').value=old?old.title:'';$('#s').value=old?old.sub:'';$('#b').value=old?old.body:'';
  $('#f').onchange=e=>e.target.files[0]&&readImage(e.target.files[0],d=>{img=d;$('#pv').src=d;$('#pv').hidden=false});
  const go=async status=>{
    const p={id:old?old.id:uid(),title:$('#t').value||'tanpa judul',sub:$('#s').value,body:$('#b').value,img,status,date:old?old.date:today(),online:!!(old&&old.online)};
    if(old&&img===old.img&&old.localImg)p.localImg=old.localImg;
    if((status==='terbit'||p.online)&&!token){alert('Masuk dulu di pintu penulis supaya bisa online.');return}
    if(status==='terbit'&&!confirm('Ini akan bisa dibaca SEMUA orang. Nama dan detail orang lain sudah disamarkan?'))return;
    const btns=[$('#dr'),$('#pb')];btns.forEach(x=>x.disabled=true);
    try{if(status==='terbit')await publish(p);else if(p.online){await unpublish(p.id);p.online=false}}
    catch(e){btns.forEach(x=>x.disabled=false);alert('Gagal terhubung ke GitHub. Tulisanmu masih ada di layar ini, coba lagi.');return}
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
  let img=db.aboutImg||'';
  const shown=()=>src(db.aboutLocal&&db.aboutFor===img?db.aboutLocal:img);
  app.innerHTML=`<div class="about">${shown()||edit?`<div class="foto">${shown()?`<img id="pv" alt="foto penulis" src="${shown()}">`:'<img id="pv" alt="" hidden>'}
  ${edit?'<label for="af">Foto kamu</label><input type="file" id="af" accept="image/*">':''}</div>`:''}
  <div class="teks"><h1>tentang aku</h1>${edit?'<textarea id="ab" class="body" rows="10"></textarea>':`<article><p>${esc(db.about)}</p></article>`}
  ${owner()?`<div class="bar"><button class="on" id="ed">${edit?'simpan':'edit'}</button></div>`:''}</div></div>`;
  if(edit){$('#ab').value=db.about;$('#af').onchange=e=>e.target.files[0]&&readImage(e.target.files[0],d=>{img=d;$('#pv').src=d;$('#pv').hidden=false})}
  if(owner())$('#ed').onclick=async()=>{
    if(!edit)return about(true);
    const text=$('#ab').value;let path=img,local=db.aboutLocal||'';const btn=$('#ed');btn.disabled=true;
    if(token){try{
      if(path.startsWith('data:')){local=path;path='images/'+uid()+'.jpg';await putFile(path,local.split(',')[1],undefined,'Tambah foto tentang aku')}
      await changeOnline(d=>{d.about=text;d.aboutImg=path});
    }catch(e){btn.disabled=false;return alert('Gagal menyimpan online. Coba lagi.')}}
    Object.assign(db,{about:text,aboutImg:path,aboutLocal:local,aboutFor:path});
    if(save())about(false);
  };
}
function route(){const [r,id]=location.hash.slice(2).split('/');({baca:()=>read(id),papan:board,tulis:()=>write(id),quote:()=>clip(id),scrapbook:scrap,tentang:()=>about(false),kunci}[r]||home)();chrome();scrollTo(0,0)}
addEventListener('hashchange',route);route();
sync().then(()=>{if(!/^#\/(tulis|quote|scrapbook|kunci)/.test(location.hash))route()});
