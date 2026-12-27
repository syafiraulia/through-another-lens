import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDoc,getDocs,query,where,writeBatch,addDoc,deleteDoc,setDoc,increment,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
const fb=initializeApp({apiKey:"AIzaSyB-MokVL6akgERZuxVl8t5Qv4AKui4yKW4",authDomain:"through-another-lens.firebaseapp.com",projectId:"through-another-lens",appId:"1:97828715121:web:560f60abfbac31a11bb9d0"});
const auth=getAuth(fb),store=getFirestore(fb);
const PEMILIK='syafira.putriaulia1@gmail.com';
const local=db, btn=document.getElementById('masuk');
const LISTS={posts:'post',quotes:'quote',pins:'pin',books:'book',albums:'album'};
let editor=false,ready=false,timer,synced=new Map();
const at=new Map();

function toDocs(d){
  const out=new Map(),now=Date.now();
  for(const [k,type] of Object.entries(LISTS))(d[k]||[]).forEach((x,i)=>{
    const id=type+'_'+x.id;
    if(!at.has(id))at.set(id,k==='books'?now+i:now-i);
    out.set(id,{type,public:x.status!=='draft',at:at.get(id),data:JSON.stringify(x)});
  });
  const {ff,...theme}=d.theme||{};
  out.set('meta',{type:'meta',public:true,at:0,data:JSON.stringify({theme,about:d.about,aboutPhoto:d.aboutPhoto||''})});
  if(ff)out.set('font',{type:'font',public:true,at:0,data:ff});
  return out;
}
async function push(){
  const next=toDocs(db);
  try{
    for(const [id,v] of next){
      const o=synced.get(id);
      if(o&&o.data===v.data&&o.public===v.public)continue;
      const b=writeBatch(store);b.set(doc(store,'isi',id),v);await b.commit();synced.set(id,v);
    }
    for(const id of [...synced.keys()])if(!next.has(id)){const b=writeBatch(store);b.delete(doc(store,'isi',id));await b.commit();synced.delete(id)}
  }catch(e){alert('Gagal menyimpan ke server: '+e.code)}
}
save=()=>{if(!editor||!ready)return false;clearTimeout(timer);timer=setTimeout(push,600);return true};

async function load(){
  ready=false;
  const col=collection(store,'isi');
  const snap=await getDocs(editor?col:query(col,where('public','==',true)));
  if(snap.empty&&editor){
    // pertama kali: pindahkan isi yang tersimpan di browser ini
    const d=structuredClone(local);
    d.posts=(d.posts||[]).filter(p=>p.id!=='contoh').map(p=>({...p,img:p.localImg||p.img,localImg:undefined}));
    d.books=(d.books||[]).filter(b=>!b.title.startsWith('contoh buku'));
    d.aboutPhoto=d.aboutLocal||'';
    db=d;synced=new Map();ready=true;await push();
  }else{
    const d={posts:[],quotes:[],pins:[],books:[],albums:[],pieces:[],theme:{},about:'',aboutPhoto:''};
    synced=new Map();
    const docs=snap.docs.map(s=>[s.id,s.data()]).sort((a,b)=>b[1].at-a[1].at);
    for(const [id,v] of docs){
      synced.set(id,v);at.set(id,v.at);
      if(v.type==='meta'){const m=JSON.parse(v.data);d.theme={...m.theme,...d.theme};d.about=m.about;d.aboutPhoto=m.aboutPhoto}
      else if(v.type==='font')d.theme.ff=v.data;
      else d[v.type+'s'].push(JSON.parse(v.data));
    }
    d.books.reverse();db=d;ready=true;
  }
}
function guard(){
  const r=location.hash.slice(2).split('/')[0];
  if(!editor&&['tulis','quote','buku','album','tampilan'].includes(r))location.hash='#/';
}
addEventListener('hashchange',guard);

btn.onclick=async()=>{
  try{if(auth.currentUser)await signOut(auth);else{const g=new GoogleAuthProvider();g.setCustomParameters({login_hint:PEMILIK,prompt:'select_account'});await signInWithPopup(auth,g)}}
  catch(e){alert('Sign in gagal: '+e.code)}
};
onAuthStateChanged(auth,async user=>{
  editor=false;
  if(user&&(user.email!==PEMILIK||!user.emailVerified)){alert('Hanya pemilik blog yang bisa sign in.');await signOut(auth);return}
  if(user){
    try{await getDoc(doc(store,'editor','cek'));editor=true}
    catch(e){alert('Akun ini bukan editor blog.');await signOut(auth);return}
  }
  btn.textContent=editor?'Sign out':'Sign in';
  document.body.classList.toggle('editor',editor);
  try{await load()}catch(e){alert('Isi blog gagal dimuat: '+e.code)}
  document.body.classList.remove('loading');
  guard();route();
});

// suka, bagikan, komentar (tanpa login)
window.interaksi=async id=>{
  const box=document.createElement('section');box.className='interaksi';
  box.innerHTML=`<div class="aksi"><button class="suka" aria-pressed="false">♡ suka <span></span></button><button class="sebar">bagikan</button></div>
  <h2>komentar</h2><div class="daftar">memuat…</div>
  <input type="text" class="nama" maxlength="40" placeholder="nama (boleh kosong)" aria-label="nama">
  <textarea class="isi" maxlength="1000" rows="3" placeholder="tulis komentar" aria-label="komentar"></textarea>
  <button class="kirim">kirim</button>`;
  document.querySelector('.post>div')?.append(box);
  const q=s=>box.querySelector(s),ref=doc(store,'suka',id),key='suka.'+id;
  let liked=false,n=0;try{liked=!!localStorage.getItem(key)}catch(e){}
  const paint=()=>{q('.suka').firstChild.textContent=(liked?'♥':'♡')+' suka ';q('.suka span').textContent=n||'';q('.suka').setAttribute('aria-pressed',liked)};
  q('.suka').onclick=async()=>{
    const d=liked?-1:1;q('.suka').disabled=true;
    try{await setDoc(ref,{n:increment(d)},{merge:true});liked=!liked;n=Math.max(0,n+d);
      try{liked?localStorage.setItem(key,'1'):localStorage.removeItem(key)}catch(e){}paint()}
    catch(e){alert('Gagal menyimpan suka: '+e.code)}
    q('.suka').disabled=false;
  };
  q('.sebar').onclick=()=>{const url=location.origin+location.pathname+'#/baca/'+id;
    if(navigator.share)navigator.share({url}).catch(()=>{});
    else navigator.clipboard.writeText(url).then(()=>q('.sebar').textContent='link tersalin')};
  const list=async()=>{
    try{
      const snap=await getDocs(query(collection(store,'komentar'),where('post','==',id)));
      const rows=snap.docs.map(s=>({id:s.id,...s.data()})).sort((a,b)=>(a.at?.seconds||0)-(b.at?.seconds||0));
      q('.daftar').innerHTML=rows.length?rows.map(k=>`<div class="komen"><b>${esc(k.name||'anonim')}</b> <small>${k.at?k.at.toDate().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):''}</small><p>${esc(k.text)}</p>${editor?`<button data-k="${k.id}">hapus</button>`:''}</div>`).join(''):'<small>belum ada komentar.</small>';
      box.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus komentar?'))return;
        try{await deleteDoc(doc(store,'komentar',b.dataset.k));list()}catch(e){alert('Gagal menghapus: '+e.code)}});
    }catch(e){q('.daftar').textContent='Komentar belum bisa dimuat.'}
  };
  q('.kirim').onclick=async()=>{
    const text=q('.isi').value.trim();if(!text)return;q('.kirim').disabled=true;
    try{await addDoc(collection(store,'komentar'),{post:id,name:q('.nama').value.trim(),text,at:serverTimestamp()});q('.isi').value='';await list()}
    catch(e){alert('Komentar gagal dikirim: '+e.code)}
    q('.kirim').disabled=false;
  };
  paint();list();
  try{const s=await getDoc(ref);n=s.data()?.n||0;paint()}catch(e){}
};
