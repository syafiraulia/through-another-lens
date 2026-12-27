import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,collection,doc,getDoc,getDocs,query,where,writeBatch} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
const fb=initializeApp({apiKey:"AIzaSyB-MokVL6akgERZuxVl8t5Qv4AKui4yKW4",authDomain:"through-another-lens.firebaseapp.com",projectId:"through-another-lens",appId:"1:97828715121:web:560f60abfbac31a11bb9d0"});
const auth=getAuth(fb),store=getFirestore(fb);
const local=db, btn=document.getElementById('masuk');
const LISTS={posts:'post',quotes:'quote',pins:'pin',books:'book'};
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
    const d={posts:[],quotes:[],pins:[],books:[],pieces:[],theme:{},about:'',aboutPhoto:''};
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
  if(!editor&&['tulis','quote','buku','tampilan'].includes(r))location.hash='#/';
}
addEventListener('hashchange',guard);

btn.onclick=async()=>{
  try{if(auth.currentUser)await signOut(auth);else await signInWithPopup(auth,new GoogleAuthProvider())}
  catch(e){alert('Sign in gagal: '+e.code)}
};
onAuthStateChanged(auth,async user=>{
  editor=false;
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
