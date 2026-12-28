import {companies,company,warrior,stats,stride,volley} from './forces.js?v=20261228-guardian1';
import {cells,distance,here,snap,route,habitable,has,pay,missing} from './polis.js?v=20261228-guardian1';

export const recruit=companies.spear.cost;
export const repair={flint:1};
export const fortress=q=>q?.type==='wall'||q?.type==='gate';
export const strength={house:14,gate:10,wall:18};
export const muster=s=>Math.min(6,s.sites.filter(q=>q.type==='barracks').length*3);
export const freshWatch=()=>({wave:0,wins:0,due:0,warning:false,end:0,roster:[],foes:[],bolt:0,injured:0,boats:[],damage:0});
export function watchSave(data,t){
 const d=freshWatch();if(!data)return d;
 for(const k of ['wave','wins','due','end','bolt','injured','damage']){
   const value=data[k];
   if(!Number.isFinite(value)||value<0||value>t+1000000)throw Error('Invalid defence clock');
   d[k]=value;
 }
 d.warning=!!data.warning;
 for(const k of ['roster','foes','boats']){
   if(!Array.isArray(data[k])||data[k].length>(k==='roster'?6:10))throw Error('Unexpected army size');
   d[k]=data[k].map((p,i)=>{
     if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.abs(p.x)>12||Math.abs(p.z)>12)throw Error('Invalid position');
     if(k==='boats')return {x:p.x,z:p.z};
     return warrior(p,k==='foes',i,p.arm,Math.max(0,Number(p.hp)||0));
   });
 }
 return d;
}
export function watch(m,update,cue,step){
 const {s}=m,d=s.defense;
 const homes=()=>s.sites.filter(q=>q.type==='house'&&q.hp>0);
 const closest=(a,points)=>points.reduce((b,p)=>!b||distance(p,a)<distance(b,a)?p:b,null);
 const coast=()=>cells.filter(q=>habitable(s,q)&&Math.hypot(q.x/10.8,q.z/9.5)>.73);
 const hit=(from,to,n)=>{
    if(to.soldier&&!to.hostile&&s.council?.active&&s.council.formation===2)n=Math.max(1,n-1);
    if(to.type==='wall'&&to.obsidian)n=Math.ceil(n/2);
    to.hp=Math.max(0,to.hp-n);
    volley(m.shots,s.t,from,to,from===m.actor);
    if(from!==m.actor)cue(from.hostile?'wood':from.arm==='bow'?'cloth':'flint');
 };
 function warn(){
   if(!homes().length||d.warning||d.foes.length)return;
   const side=(d.wave%4),a=Math.PI/4+side*Math.PI/2;
   const shore=coast().sort((p,q)=>distance(p,{x:12*Math.cos(a),z:12*Math.sin(a)})-distance(q,{x:12*Math.cos(a),z:12*Math.sin(a)}));
   if(!shore.length)shore.push(...cells.filter(p=>habitable(s,p)).sort((p,q)=>distance(q,s.hero)-distance(p,s.hero)));
   d.boats=shore.slice(0,Math.min(3,2+Math.floor(d.wave/2)));
   d.warning=true;d.due=s.t+25;
   for(const w of m.walkers){w.trail=route(s,w,w.home)||[];w.work=null;w.working=0;}
   cue('knock');update('Sails on the horizon · 25 seconds to prepare',true);
 }
 function land(){
   d.warning=false;d.wave++;d.due=0;d.end=s.t+85;d.injured=d.damage=0;
   const open=cells.filter(p=>habitable(s,p));
   for(let i=0;i<Math.min(9,3+d.wave+([0,-1,2][s.council?.relations]||0));i++){
     const p=d.boats[i%d.boats.length]||s.hero;
     const beach=closest(p,open);
     d.foes.push(warrior(beach||p,true,i));
     if(beach)open.splice(open.indexOf(beach),1);
   }
   d.boats=[];cue('thunder');update('Raid '+d.wave+' · Tap a red shield or use Lightning',true);
 }
 function finish(won){
   const reward=Math.max(1,3+Math.min(4,d.wave)-d.injured);
   if(won){d.wins++;s.stock.flint+=reward;s.stock.grain+=2;cue('relic');}
   else{d.wins=0;s.stock.grain=Math.max(0,s.stock.grain-3);cue('knock');}
   for(const a of d.roster){a.hp=a.max;a.trail=[];a.think=a.charge=0;a.walking=false;}
   d.warning=false;d.boats=[];d.foes=[];const k=s.council;
   if(k?.active&&won&&k.relations===2){k.gold+=10;k.relations=0;}
   d.due=s.t+(k?.relations===1?345:k?.relations===2?115:255);d.end=0;m.focus=m.pursue=null;
   for(const w of m.walkers){w.safe=w.hurt=false;w.trail=[];w.next=s.t+2;}
   const harm=d.damage?' · Repair damaged buildings with flint':'';
   update((won?'Raid repelled · +'+reward+' flint, +2 barley':'Raiders withdrew · Up to 3 barley lost')+harm,true);
 }
 function strike(target){
    if(!d.foes.length)return;
    const foes=d.foes.filter(q=>q.hp>0),p=foes.includes(target)?target:closest(s.hero,foes);
    if(!p)return;
    m.focus=p;
    if(d.bolt>s.t)return;
    if(distance(p,s.hero)>4.5){
      const stepTo=closest(p,cells.filter(q=>habitable(s,q)));
      m.trail=route(s,s.hero,stepTo)||[];m.cam.follow=true;m.pursue=p;
      update('Closing in · Zeus will strike in range');return;
    }
    m.pursue=null;
    d.bolt=s.t+1.28;hit(m.actor,p,3);cue('thunder');
    if(has(s,'temple'))for(const q of foes)if(q!==p&&distance(p,q)<=1.85)hit(m.actor,q,2);
    m.actor.face=p.x-p.z>s.hero.x-s.hero.z?1:-1;
 }
 function hire(post,kind=post.train){
   const arm=company(kind),{cost,name}=companies[arm];
   if(post.type!=='barracks'||muster(s)<=d.roster.length)return;
   if(missing(s,cost))return update('Gather '+missing(s,cost));
   pay(s,cost);post.train=arm;
   const p=closest(post,cells.filter(q=>habitable(s,q)&&!d.roster.some(a=>distance(a,q)<.6)))||s.hero;
   d.roster.push(warrior(p,false,d.roster.length,arm));cue('shield0');update(name+' joins the watch',true);
 }
 function mend(q){
    if(!strength[q.type]||q.hp>=strength[q.type])return;
    if(missing(s,repair))return update('Gather one flint to repair');
    pay(s,repair);q.hp=strength[q.type];cue('hammer');update('Repaired',true);
 }
 function targetMove(a,goal,dt,speed,raiding=false){
   if(!a.trail.length||(a.think<=s.t&&distance(a,snap(a))<.01)){
     a.think=s.t+.96;
     a.trail=route(s,a,snap(goal),a.soldier===true,raiding)||[];
   }
   if(raiding&&a.trail.length){
     const wall=here(s,a.trail[0]);
     if(fortress(wall)&&wall.hp>0){
       a.walking=false;
       if(a.attack<=s.t){hit(a,wall,2);if(!wall.hp)d.damage++;}
       return;
     }
   }
   const x=a.x,z=a.z;
   step(a,a.trail,dt,speed);
   stride(a,Math.hypot(a.x-x,a.z-z));
 }
 function tick(dt){
   m.shots=m.shots.filter(q=>q.until>s.t);
   const live=homes();
   if(!d.foes.length&&!d.warning){
     if(!live.length){d.due=0;return;}
     if(!d.due)d.due=s.t+190;
     if(d.due-s.t<=25)warn();
     return;
   }
   for(const w of m.walkers){
     const home=w.house;
     w.safe=!!home.hp&&distance(w,w.home)<.12;
     if(!w.safe&&!w.hurt&&home.hp)targetMove(w,w.home,dt,1.65);
   }
   if(d.warning){
     if(!live.length){d.warning=false;d.boats=[];d.due=0;return;}
     if(s.t>=d.due)land();return;
   }
   d.foes=d.foes.filter(a=>a.hp>0);
   if(!d.foes.length||s.t>=d.end||!live.length){finish(!d.foes.length&&!!live.length);return;}
   if(m.pursue&&d.foes.includes(m.pursue)&&distance(s.hero,m.pursue)<4.35&&s.t>=d.bolt){m.trail=[];strike(m.pursue);}
   for(const a of d.roster){
     if(!a.hp)continue;
     const foe=d.foes.includes(m.focus)?m.focus:closest(a,d.foes);
     const k=s.council?.active?s.council:null;
     const {reach,speed,damage}=stats(a,k);
     if(distance(a,foe)<=reach){a.walking=false;if(a.attack<=s.t)hit(a,foe,damage+Number(has(s,'acropolis'))+Number(!!s.blades));}
     else targetMove(a,foe,dt,speed);
   }
   for(const f of d.foes){
     if(!f.hp)continue;
     const defender=closest(f,d.roster.filter(a=>a.hp>0));
     const worker=closest(f,m.walkers.filter(w=>!w.safe&&!w.hurt));
     const home=closest(f,live);
     if(defender&&distance(defender,f)<1.5){
       if(f.attack<=s.t)hit(f,defender,2);
     }else if(worker&&distance(worker,f)<.9){
       if(f.attack<=s.t){worker.hurt=true;d.injured++;f.attack=s.t+1.5;update(worker.name+' was hurt · Hold the line');}
     }else if(distance(home,f)<=1.03){
       if(f.attack<=s.t&&home.hp){hit(f,home,2);if(!home.hp){d.damage++;update('A household needs repairs',true);}}
     }else targetMove(f,home,dt,.72+.035*Math.min(6,d.wave),true);
   }
 }
 return {tick,hire,mend,strike,warn};
}
