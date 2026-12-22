export function savePlayers({game,afterSwitch,notice,saved,describe}){
 const nameKey='cronus.journeys.2.',slot=nameKey+'tab',linked=nameKey+'service',cloudKey='cronus.players.v2';
 const mem=new Map(),load=(key,store=localStorage)=>{try{return store.getItem(key);}catch{return null;}};
 function put(key,value,storage=localStorage){
   try{if(value===null)storage.removeItem(key);else storage.setItem(key,value);return true;}catch{return false;}
 }
 const create=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 const fresh=name=>({schema:2,id:create(),name,story:null,towns:{},won:false,revision:'',stamp:0});
 function valid(r){
   if(!r||r.schema!==2||typeof r.name!=='string'||!r.towns||!r.id)return false;
   if(!r.story)return !r.won;
   const j=r.story;
   return j.version===2&&j.deeds?.chart&&j.deeds?.reign&&j.deeds?.isles&&Number.isInteger(j.chapter)&&j.chapter>=0&&j.chapter<8&&Number.isInteger(j.beat);
 }
 function get(id){
   try{const record=mem.get(id)||JSON.parse(load(nameKey+id));return valid(record)?record:null;}catch{return null;}
 }
 const menu=document.createElement('dialog');menu.id='players';menu.ariaLabel='Player saves';
 menu.innerHTML=`<div class="kr-sheet"><small>SAVE &amp; PLAYERS</small><h2></h2><p id="ps-status" role="status"></p><p id="ps-objective" hidden></p>
 <div class="kr-row"><button id="ps-save" class="kr-gold">Save now</button><button id="ps-back">Resume</button></div>
 <hr><h3>Across devices</h3><p id="ps-help">Sign in with Puter to save this story and your kingdoms in your account across devices. Your first connection copies this journey to your account. An existing cloud save opens instead.</p>
 <div class="kr-row"><button id="ps-auth">Sign in with Puter</button><button id="ps-pull" hidden>Load cloud copy</button></div>
 <div id="ps-local"><hr><h3>On this device</h3><div id="ps-slots"></div>
 <form id="ps-new"><input placeholder="New local player" maxlength="26" required aria-label="New local player"><button>Start story</button></form></div></div>`;
 document.querySelector('#game').append(menu);
 const find=q=>menu.querySelector(q);
 let player=get(load(slot,sessionStorage))||fresh('Traveler'),owner='',service,loading,saveTimer,request,epoch=0;
 let label='This device',locked=false,pending=false,base='',conflict=false,stored=true;
 const active=()=>player;
 const cloud=()=>!!owner;
 function status(text){
   if(text)label=text;
   find('h2').textContent=player.name;
   const chapter=player.story?.chapter??0;
   find('#ps-back').textContent=player.story?'Continue journey':'Return to Cronus';
   find('#ps-status').textContent='Chapter '+(chapter+1)+(player.won?' · Kingdoms unlocked':' · Kingdoms unlock after Chapter VIII')+' · '+label;
   const objective=find('#ps-objective');
   objective.textContent=player.story?describe(player.story):'';
   objective.hidden=!objective.textContent;
   find('#ps-local').hidden=cloud()||locked;
   find('#ps-pull').hidden=!cloud();
   find('#ps-auth').disabled=locked;
   find('#ps-auth').textContent=cloud()?'Sign out':'Sign in with Puter';
   find('#ps-help').hidden=cloud();
   find('#ps-save').disabled=locked;
   find('#ps-back').disabled=locked;
   const indicator=document.getElementById('save-players');
   if(indicator){indicator.title=player.name+' · '+label;indicator.dataset.warn=String(!stored||conflict||label.includes('offline'));}
 }
 const cache=()=>{
   const id=owner?'user-'+owner:player.id;
   const data={...player,base,pending};
   stored=put(nameKey+id,JSON.stringify(data));
   if(!stored)mem.set(id,data);else mem.delete(id);
   put(slot,owner?null:id,sessionStorage);
   return stored;
 };
 function change(){
   player.stamp=Date.now();player.revision=create();pending=cloud();
   cache();
   if(owner){
     if(!conflict&&!label.includes('offline'))status('Sync pending');
     if(!saveTimer)saveTimer=setTimeout(()=>sync(),2700);
   }else status(stored?'Saved on this device':'Storage full or unavailable · Keep this tab open');
 }
 let lastSaveMessage=0;
 function checkpoint(story){
   if(locked||!story.intro)return false;
   const previous=player.story;
   player.story=story;
   if(story.deeds.crownedCity&&story.deeds.harvest&&story.deeds.chaptersWon===127&&story.chapter===7)player.won=true;
   change();
   const now=performance.now();
   const milestone=!previous||previous.chapter!==story.chapter||previous.beat!==story.beat||
     previous.deeds?.legends?.kiln!==story.deeds.legends?.kiln||previous.interrupted?.kind!==story.interrupted?.kind;
   if(stored&&!document.hidden&&(milestone||now-lastSaveMessage>23000)){
     lastSaveMessage=now;
     saved?.();
   }
   return stored;
 }
 function town(s){
   if(!player.won||locked)return false;
   player.towns[s.id]=structuredClone(s);change();return stored;
 }
 const limit=(p,ms=12000)=>new Promise((resolve,reject)=>{
   const t=setTimeout(()=>reject(Error('Timed out')),ms);
   Promise.resolve(p).then(resolve,reject).finally(()=>clearTimeout(t));
 });
 function sdk(){
   if(window.puter)return Promise.resolve(window.puter);
   if(!loading)loading=new Promise((resolve,reject)=>{
     const el=document.createElement('script');el.src='https://js.puter.com/v2/';el.async=true;
     el.onload=()=>window.puter?resolve(window.puter):reject(Error('Provider offline'));
     el.onerror=()=>{loading=null;reject(Error('Provider offline'));};
     document.head.append(el);
   });
   return loading;
 }
 const identity=user=>user.uuid||user.id||user.username;
 async function verify(){
   if(!service.auth.isSignedIn()||identity(await limit(service.auth.getUser()))!==owner)throw Error('Sign in again');
 }
 const readCloud=async()=>{const data=await limit(service.kv.get(cloudKey));if(data!=null&&!valid(data))throw Error('Unknown cloud save');return data;};
 async function sync(){
   clearTimeout(saveTimer);saveTimer=null;
   if(!owner||!pending||conflict||locked)return;
   if(request){await request;return;}
   const token=epoch;
   request=(async()=>{
     try{
       await verify();const remote=await readCloud();
       if(token!==epoch)return;
       if(remote&&remote.revision!==base&&remote.revision!==player.revision){
         conflict=true;status('Another device saved. Your changes are kept here.');return;
       }
       const snapshot=structuredClone(player);
       if(remote?.revision!==snapshot.revision){
         const written=await limit(service.kv.set(cloudKey,snapshot));
         if(written===false)throw Error('Write failed');
       }
       if(token!==epoch)return;
       base=snapshot.revision;pending=base!==player.revision;cache();
       status(pending?'Sync pending':'Synced with Puter');
     }catch{
       if(token===epoch)status(stored?'Cloud offline · Saved here, retrying':'Save unavailable · Keep this tab open');
     }
   })();
   try{await request;}finally{
     request=null;
     if(pending&&!conflict&&owner&&!saveTimer)saveTimer=setTimeout(()=>sync(),10000);
   }
 }
 function slots(){
   const ids=new Set([...mem.keys()]);
   try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(nameKey))ids.add(key.slice(nameKey.length));}}catch{}
   const box=find('#ps-slots');box.replaceChildren();
   for(const id of ids){
     if(id.startsWith('user-'))continue;
     const data=get(id);if(!data)continue;
     const b=document.createElement('button');
     b.textContent=data.name;
     const details=document.createElement('small');
     details.textContent=data.story?describe(data.story):'New journey';
     b.append(details);
     b.disabled=data.id===player.id;
     b.onclick=()=>{if(!cloud()&&!locked)switchTo(data);};box.append(b);
   }
 }
 function switchTo(data,fromBoot=false){
   player=data;cache();locked=false;status(owner?'Synced with Puter':'This device');menu.close();
   game.loadJourney(player.story);afterSwitch(fromBoot);
 }
 function open(persist=true){
   if(menu.open)return;
   game.pause(true,persist);slots();status();menu.showModal();
 }
 function back(){
   if(locked)return;
   menu.close();game.pause(false);
   if(!game.getState().intro)afterSwitch();
 }
 async function connect(auto=false){
   if(locked)return;
   locked=true;status(auto?'Restoring your account…':'Waiting for Puter sign-in…');
   try{
     service=window.puter||await limit(sdk());
     if(!service.auth.isSignedIn()){
       if(auto)throw Error('Signed out');
       await limit(service.auth.signIn(),90000);
     }
     const user=await limit(service.auth.getUser()),id=identity(user);
     if(!id||!service.auth.isSignedIn())throw Error('No identity');
     const local=get('user-'+id),remote=await readCloud();
     const resumeLocal=local?.pending&&local.revision!==remote?.revision;
     const data=resumeLocal?local:remote||local||{...structuredClone(player),id:create(),name:user.username||'Traveler'};
     owner=id;epoch++;put(linked,'yes');base=resumeLocal?local.base||'':remote?.revision||'';
     delete data.pending;delete data.base;conflict=!!(resumeLocal&&remote&&remote.revision!==base);
     pending=!remote||!!resumeLocal;
     switchTo(data,auto);
     if(conflict)status('Another device saved. Your changes are kept here.');
     else if(pending){if(!player.revision)change();await sync();}
     if(!auto||conflict)notice(conflict?'Open Saves to resolve changes on another device':'Signed in · '+player.name);
   }catch{
     locked=false;status('Could not connect. Check your connection, allow the sign-in popup and retry.');slots();
   }
 }
 async function pull(){
   if(!owner||locked)return;
   locked=true;status('Checking cloud save…');
   try{
     await verify();const remote=await readCloud();if(!remote)throw Error();
     if(pending&&!confirm('Load the other device’s copy? Changes here since the last sync will be replaced.')){locked=false;status('Cloud conflict');return;}
     pending=conflict=false;base=remote.revision;switchTo(remote);
   }catch{locked=false;status('Cloud unavailable · Your local copy is safe');}
 }
 find('#ps-save').onclick=async()=>{
   if(locked)return;
   const ok=game.saveNow();if(owner)await sync();slots();if(!ok)status(stored?'Save at a safe point in the journey':'Storage unavailable · Keep this tab open');
 };
 find('#ps-auth').onclick=async()=>{
   if(locked)return;
   if(!owner)return connect();
   if(pending)await sync();
   if(pending&&!confirm('Save still pending. Sign out and keep a copy here for your next sign-in?'))return;
   try{await service.auth.signOut();}catch{status('Could not sign out of Puter. Please retry.');return;}
   epoch++;owner=base='';pending=conflict=false;put(linked,null);switchTo(fresh('Traveler'));
 };
 find('#ps-pull').onclick=pull;
 find('#ps-back').onclick=back;
 menu.oncancel=e=>{e.preventDefault();back();};
 find('#ps-new').onsubmit=e=>{
   e.preventDefault();const input=find('#ps-new input'),name=input.value.trim();
   if(name&&!owner&&!locked){input.value='';switchTo(fresh(name));}
 };
 window.addEventListener('online',sync);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sync();});
 function boot(){
   if(load(linked)!=='yes')return false;
   open(false);connect(true);return true;
 }
 return {active,checkpoint,town,open,boot,sync,visible:()=>menu.open,unlocked:()=>!!player.won};
}
