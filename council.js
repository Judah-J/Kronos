// A settlement can stay a sandbox indefinitely. Convening the council starts its economy.
const jobs=['Steward','Farmer','Miner','Trader'];
const captains=['Kleon','Thalia','Damon','Kora'];
const laws=['Free grain','Tithe','War levy'];
const tactics=['Standard line','Long reach','Heavy shields'];
const colonies=['Crete','Western shore','Isle of Lamps'];
const rivals=['Neutral','Treaty','At war'];
const has=(s,k)=>s.sites.some(q=>q.type===k);
export function council(data={}){
 const cap=(x,max,f=0)=>Number.isInteger(x)&&x>=0&&x<=max?x:f;
 return {active:data.active===true,tax:cap(data.tax,2,1),formation:cap(data.formation,2),
  captain:cap(data.captain,3),fleet:cap(data.fleet,6),outposts:cap(data.outposts,3),
  relations:cap(data.relations,2),gold:cap(data.gold,1e8),joy:cap(data.joy,100,70),
  jobs:Array.isArray(data.jobs)?data.jobs.slice(0,640).map(i=>cap(i,3)):[],
  next:cap(data.next,1e9),hungry:!!data.hungry,hero:!!data.hero,wreaths:cap(data.wreaths,8)};
}
export function harvestDay(m,update){
 const {s,walkers}=m,k=s.council;
 if(!k.active||s.t<k.next||!walkers.length||s.defense.warning||s.defense.foes.length||m.job)return;
 k.next=Math.floor(s.t)+45;
 const stock=s.stock;
 let income=0,food=0;
 for(const w of walkers){
   if(!w.house.hp)continue;
   const job=k.jobs[w.index]||0;
   if(job===1&&has(s,'field'))food+=has(s,'well')?4:3;
   if(job===2&&has(s,'mine')){stock.flint+=2;stock.clay++;}
   if(job===3&&has(s,'market'))income+=2+(has(s,'harbor')?k.fleet:0);
   income+=k.tax;
 }
 if(has(s,'harbor')&&k.fleet){
   if(k.outposts>=1)food+=2;
   if(k.outposts>=2)stock.tile++;
   if(k.outposts===3)income+=3;
   if(k.relations===1)income+=k.fleet*2;
 }
 const use=Math.ceil(walkers.length/2);
 k.hungry=stock.grain+food<use;
 stock.grain=Math.max(0,stock.grain+food-use);
 k.gold+=income;
 k.joy=Math.min(100,Math.max(0,k.joy+(k.hungry?-16:[7,1,-6][k.tax])+(has(s,'statue')?3:0)+(has(s,'acropolis')?4:0)));
 if(k.joy>=85)stock.wood+=2;
 update((k.hungry?'Shortage · Plant barley and assign a farmer':'Harvest · '+food+' grain grown')+' · +'+income+' gold · '+k.joy+'% content',true);
}
export function vote(m,key){
 const {s,walkers}=m,k=s.council,stock=s.stock;
 if(!walkers.length||s.defense.foes.length||s.defense.warning)return false;
 if(!k.active&&key!=='ship'){
   if(key!=='begin')return false;
   k.active=true;k.next=Math.floor(s.t)+45;return true;
 }
 if(key.startsWith('work')){
   const i=Number(key.slice(4));if(!walkers[i])return false;
   k.jobs[i]=((k.jobs[i]||0)+1)%jobs.length;
   const w=walkers[i];w.trail=[];w.work=null;w.working=0;w.next=s.t;
   if(w.house.duties)w.house.duties[w.slot]='';
 }else if(key==='tax')k.tax=(k.tax+1)%3;
 else if(key==='formation')k.formation=(k.formation+1)%3;
 else if(key==='captain')k.captain=(k.captain+1)%(k.hero?4:3);
 else if(key==='ship'&&has(s,'harbor')&&stock.wood>=4&&stock.tile&&k.fleet<6){k.fleet++;stock.wood-=4;stock.tile--;}
 else if(key==='colony'&&has(s,'harbor')&&k.fleet>k.outposts&&k.outposts<3&&k.gold>=6&&stock.grain>=3){k.outposts++;k.gold-=6;stock.grain-=3;}
 else if(key==='pact'&&k.relations!==1&&k.gold>=4){k.gold-=4;k.relations=1;s.defense.due=Math.max(s.defense.due,s.t+295);}
 else if(key==='war'&&k.relations!==2){k.relations=2;s.defense.due=s.t+15;}
 else if(key==='peace'&&k.relations===2)k.relations=0;
 else if(key==='buy'&&k.gold>=3){k.gold-=3;stock.grain+=4;}
 else return false;
 return true;
}
export function assembly(m,btn){
 const {s,walkers}=m,k=s.council;
 const b=(id,str,lock=false)=>btn('vote-'+id,str,false,lock);
 const end=btn('cancel','Back',true);
 if(!k.active)return '<div class="kr-info"><strong>City council</strong><span>Every 45 seconds households eat barley and pay taxes. Assign work and build a trading fleet. The council stays active once founded.</span></div><div class="kr-row">'+b('begin',walkers.length?'Found council':'Build a house first',!walkers.length)+end+'</div>';
 let text='<div class="kr-info"><strong>'+k.gold+' gold · '+k.joy+'% content · '+(k.hungry?'Shortage':'Harvest in '+Math.max(0,Math.ceil(k.next-s.t))+'s')+'</strong><span>One grain per two people. Farmers need fields, miners need mines and traders need a market. Choose Workers to send gatherers out. A council job replaces their assignment. Free grain builds trust. War levies pay double.</span></div>';
 text+='<div class="kr-row">'+end+b('tax',laws[k.tax])+b('buy','4 barley · 3 gold',k.gold<3);
 for(const w of walkers)text+=b('work'+w.index,w.name+' · '+(w.house.duties?.[w.slot]? 'Gathering':jobs[k.jobs[w.index]||0]));
 text+=b('captain',captains[k.captain]+' · '+['Damage','Speed','Range','Morale'][k.captain])+b('formation',tactics[k.formation]);
 text+=b('ship',has(s,'harbor')?'Fleet '+k.fleet+' · 4 wood + tile':'Build a harbor',!has(s,'harbor')||s.stock.wood<4||!s.stock.tile||k.fleet>=6);
 if(k.outposts<3)text+=b('colony','Settle '+colonies[k.outposts]+' · ship + 6 gold + 3 grain',k.fleet<=k.outposts||k.gold<6||s.stock.grain<3||!has(s,'harbor'));
 text+='<span>Outposts · '+(colonies.slice(0,k.outposts).join(', ')||'None')+' · Northern fleet · '+rivals[k.relations]+'</span>';
 if(k.relations!==1)text+=b('pact','Trade treaty · 4 gold',k.gold<4);
 text+=k.relations===2?b('peace','Truce'):b('war','Declare war');
 return text+'</div>';
}
