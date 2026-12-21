// These simulations use logical tiles and seconds. The canvas only reads the current round.
export const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
export const order=['up','right','down','left'];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const layouts=[
 ['...........','...#...#...','...#...#...','...#...#...','...#...#...','...........','...........'],
 ['.....#.....','.###.#.###.','.....#.....','..##...##..','.....#.....','.###.#.###.','.....#.....'],
 ['...........','....###....','..#.....#..','..###.###..','..#.....#..','....###....','...........']
];
export function expedition(id,gear={}){
 const type=id[0],i=Number(id[1]),q=id==='s2'?5:type==='t'?i:type==='v'?[1,6,5,4][i]:type==='e'?[7,0,6,5,0,6][i]:8;
 const rooms=type==='t'?3:1,beast=id==='v1',water=type==='v'||q===0||q===5;
 const m={kind:'tiles',time:0,room:0,gear,q,rooms,water,beast,actor:id==='e2'?'wolf':beast?'serpent':'watchman'};
 const remaining=[];
 const dot=(x,y,icon)=>({x,y,icon});
 const room=()=>{
   const k=m.room;
   Object.assign(m,{x:0,y:3,dx:1,dy:0,wait:0,hit:0,air:10,pulse:0,stun:0,breath:0,
     enemies:[],message:'',chat:0,points:0,flip:0,goal:0,delay:0,shot:null,invincible:0,rock:null});
   m.map=layouts[(q+k)%3].map(line=>line.split(''));
   for(const [x,y] of [[0,3],[10,3],[2,0],[5,3],[8,6],[9,2],[1,4]])m.map[y][x]='.';
   m.objects=[dot(2,0,'relic'),dot(8,6,'relic')];m.goal=2;
   if(q===0){
     for(let j=0;j<7;j++)m.map[j][5]='~';
     m.objects.push(dot(1,4,'lever'),dot(9,2,'lever'));
     m.objects[1].wet=true;
   }
   if(q===1)m.enemies=[dot(9,2,'bull')];
   if(q===2){
     m.objects=[dot(2,0,'gear'),dot(5,3,'gear'),dot(8,6,'gear')];m.goal=3;
     m.objects.forEach((p,n)=>{p.need=(k+n+1)%4;p.angle=(p.need+1+n)%4;});
   }
   if(q===3){
     m.objects=[dot(2,0,'shade'),dot(5,3,'shade'),dot(8,6,'shade')];m.goal=3;
     const names=['Potter','Sailor','Baker'];
     m.objects.forEach((p,n)=>{p.name=names[n];p.index=(n+3-k)%3;});
     m.next=names[k];
   }
   if(q===4){
     for(let j=0;j<7;j++){m.map[j][4]=' ';m.map[j][7]=' ';m.map[j][3]='.';m.map[j][5]='.';m.map[j][6]='.';m.map[j][8]='.';}
     m.objects.push(dot(3,k+1,'wind'),dot(6,5-k,'wind'));
   }
   if(q===5){m.map[6][5]='.';m.objects.push(dot(5,3,'air'),dot(1,4,'air'),dot(9,2,'air'),dot(5,6,'relic'));m.goal=3;}
   if(q===6){
     m.map=Array.from({length:7},()=>Array(11).fill('.'));m.hp=5+(gear.crew&&water?2:0);
     if(!water){
       m.map[2][6]='#';m.map[4][6]='#';
       for(let y=0;y<7;y++)m.map[y][4]=y===3?'=':' ';
     }
     m.enemies=[dot(8,1,m.actor),dot(9,5,m.actor)];
     if(beast)m.enemies.length=1;
     m.enemies.forEach(a=>{a.hp=beast?8:3;});
     m.goal=m.enemies.length;m.objects=water?[]:[dot(2,3,'rock'),dot(7,3,'grass')];
   }
   if(q===7){m.objects=[dot(2,0,'fire'),dot(5,3,'fire'),dot(8,6,'fire')];m.goal=3;m.spread=6;}
   if(q===8){m.objects=[dot(2,0,'low'),dot(5,3,'mid'),dot(8,6,'high')];m.melody=['low','high','mid','high'];m.goal=4;}
   m.total=m.goal;
   if(remaining[k])Object.assign(m,remaining[k]);
 };
 const remember=()=>{remaining[m.room]={objects:m.objects,points:m.points,flip:m.flip,next:m.next};};
 const note=(msg,t=2)=>{m.message=msg;m.chat=t;};
 function tryTile(x,y){const c=m.map[y]?.[x];return !!c&&c!==' '&&c!=='#'&&(c!=='~'||m.flip);}
 const near=()=>m.objects.filter(o=>!o.done&&range(o,m)<1.15).sort((a,b)=>range(a,m)-range(b,m))[0];
 const fallen=a=>{if(!a.down){a.down=true;m.points++;m.sound='duel-hit';}};
 function hit(a,n){a.hp-=n;if(a.hp<=0)fallen(a);}
 function wound(){
   if(m.invincible>0||m.points===m.goal)return;
   m.invincible=1.2;m.hp--;m.sound='duel-wound';
   if(!m.hp)m.lost='The line broke. Try guarding as the red shot reaches you.';
 }
 function step(key){
   if(m.won||m.lost||m.delay>0)return;
   if(dirs[key]){
     const [dx,dy]=dirs[key];m.dx=dx;m.dy=dy;
     if(dx<0&&m.x===0&&m.y===3&&m.room>0){remember();m.room--;room();m.x=10;return;}
     if(tryTile(m.x+dx,m.y+dy)){m.x+=dx;m.y+=dy;}
     m.wait=.16;
     if(m.map[m.y][m.x]==='~'&&tryTile(m.x,m.y+1))m.y++;
   }
   if(key==='guard'&&q===6){
     if(m.shot&&range(m.shot,m)<3.6){m.shot.reflected=true;m.sound='duel-parry';note('Reflected');}
     else if(Math.abs(m.x-4)===1&&m.y===3){
       const cut=m.map[3][4]==='=';
       m.map[3][4]=cut?' ':'=';
       if(cut)for(const a of m.enemies)if(a.x===4)fallen(a);
       note(cut?'Bridge cut · Guard again to repair':'Repaired');
     }
   }
   if(key==='act'){
     const o=near();
     if(q===6){
       if(m.hit>0)return;
       m.hit=.42;m.sound='duel-swing';
       if(o?.icon==='rock'){m.rock={...o,dx:m.dx,dy:m.dy};o.done=true;}
       if(o?.icon==='grass'){o.done=true;m.blaze={...o,t:5};}
       const a=m.enemies.find(a=>!a.down&&range(a,m)<(water&&gear.ram?4:2.3));
       if(a){
         hit(a,water&&gear.ram?3:1);
         const x=a.x+Math.sign(a.x-m.x),y=a.y+Math.sign(a.y-m.y);
         if(!tryTile(x,y)){if(m.map[y]?.[x]==='#')hit(a,2);else fallen(a);}
         else Object.assign(a,{x,y});
       }
     }else if(q===1&&!o&&m.stun<=0){m.pulse=1.65;m.stun=5;note('The bull hesitates');}
     else if(q===4&&(!o||o.icon==='wind'&&range(m,o)>0)&&m.dx&&tryTile(m.x+m.dx*2,m.y)&&m.map[m.y][m.x+m.dx]===' '){
       if(Math.sin(m.time*2)*m.dx>-.25){m.x+=m.dx*2;m.sound='creak';}else note('Wait for the wind');
     }else if(!o)note('Move beside a symbol');
     else if(o.icon==='wind'){if(m.x===o.x&&m.y===o.y){m.x+=2;m.sound='creak';}else note('Stand on the gust');}
     else if(o.icon==='lever'){m.flip=1-m.flip;note(m.flip?'Flooded · Cross the current':'Drained · Gather on dry land');}
     else if(o.icon==='air'){m.air=10;note('A pocket of air');}
     else if(q===0&&m.flip)note('Lower the water first');
     else if(q===2){o.angle=(o.angle+1)%4;if(o.angle===o.need){o.done=true;m.points++;}m.sound='hammer';}
     else if(q===3&&o.index!==m.points)note(o.name+' · “Find the '+m.next.toLowerCase()+' first.”');
     else if(q===8){m.tone=o.icon;m.points=m.melody[m.points]===o.icon?m.points+1:o.icon==='low'?1:0;}
     else{
       o.done=true;m.points++;m.sound=q===7?'wood':'relic';
       if(q===3){
         m.next=m.objects.find(p=>p.index===m.points)?.name;
         note(o.name+' · “'+({Potter:'I made the cup.',Baker:'I baked our last loaf.',Sailor:'I rowed us home.'})[o.name]+(m.next?' Ask the '+m.next.toLowerCase()+'.':' Open the gate.')+'”',3);
       }
     }
   }
   if(m.points>=m.goal&&m.x===10&&m.y===3){
     if(m.room===rooms-1)m.won=1000-Math.min(999,Math.floor(m.time));
     else{remember();m.room++;room();m.delay=.32;m.sound='story';}
   }
 }
 function tick(dt,keys){
   m.time+=dt;
   for(const k of ['hit','stun','pulse','chat','invincible','wait','delay'])m[k]-=dt;
   if(m.wait<=0)for(const key of order)if(keys.has(key)){step(key);break;}
   if(m.won||m.lost)return;
   if(q===5){
     m.air-=dt;
     if(near()?.icon==='air')m.air=10;
     if(m.air<=0){m.x=0;m.y=3;m.air=10;note('Back at the air shaft');}
   }
   if(q===7&&m.points<m.goal&&(m.spread-=dt)<0){
     if(m.goal===7){m.lost='The grove caught fire. Cut the nearest flame first.';return;}
     m.spread=5;const [x,y]=[[0,6],[10,0],[0,0],[10,6]][m.goal-3];m.objects.push(dot(x,y,'fire'));m.goal++;
   }
   if(m.rock){
     const b=m.rock;b.x+=b.dx*dt*7;b.y+=b.dy*dt*7;
     for(const a of m.enemies)if(range(a,b)<1.2)fallen(a);
     if(!tryTile(Math.round(b.x),Math.round(b.y)))m.rock=null;
   }
   if(m.blaze){m.blaze.t-=dt;for(const a of m.enemies)if(range(a,m.blaze)<2)fallen(a);if(m.blaze.t<=0)m.blaze=null;}
   if(m.shot){
     const b=m.shot,a=b.reflected?m.enemies.find(e=>!e.down):m;
     if(!a)m.shot=null;
     else{
       const r=range(a,b);
       if(r<.55){if(b.reflected)hit(a,3);else wound();m.shot=null;}
       else{b.x+=(a.x-b.x)*dt*3/r;b.y+=(a.y-b.y)*dt*3/r;}
     }
   }
   m.breath-=dt;
   if(m.breath>0||m.pulse>0)return;
   m.breath=q===1?.72-m.room*.09:.64;
   for(const a of m.enemies){
     if(a.down)continue;
     if(q===6&&!m.shot&&!m.cool){m.shot={x:a.x,y:a.y};m.cool=4;}
     else if(m.cool)m.cool--;
     if(a.charge){
       for(let i=0;i<4;i++){
         const x=a.x+a.charge[0],y=a.y+a.charge[1];
         if(!tryTile(x,y)){if(m.map[y]?.[x]==='#')hit(a,2);break;}
         a.x=x;a.y=y;if(range(m,a)<1){wound();break;}
       }
       a.charge=null;continue;
     }
     if(q===6&&range(a,m)<5&&range(a,m)>1&&(a.x===m.x||a.y===m.y)){
       a.charge=[Math.sign(m.x-a.x),Math.sign(m.y-a.y)];continue;
     }
     const choices=Object.values(dirs).map(([x,y])=>({x:a.x+x,y:a.y+y})).filter(b=>tryTile(b.x,b.y)).sort((u,v)=>range(u,m)-range(v,m));
     if(choices.length&&range(a,m)>.8)Object.assign(a,choices[0]);
     if(range(m,a)<1){
       if(q===1){m.x=0;m.y=3;m.pulse=2;note('The bull drives you back. Your relics are safe.');}
       else wound();
     }
   }
 }
 room();return {m,step,tick};
}
export function competition(i,gear={}){
 const kind=[0,6,7].includes(i)?'race':i===1?'bow':i%2?'duel':'throw';
 const m={i,kind,time:0,x:2,y:1,rival:7,dist:0,theirs:0,points:0,jump:0,shots:0,hp:5,enemy:5,action:0,cool:0,guard:0,angle:45,power:0,flight:0,cycle:0};
 const pace=i===6?8:i===7?5:6;
 if(kind==='race')m.track=Array.from({length:17},(_,j)=>({x:9+j*5,y:(j*7+j%4)%3,gate:j%3===1}));
 const target=i===4?66:57;
 function step(k){
   if(m.lost||m.won)return;
   if(kind==='race'){
     if(k==='act'&&m.cool<=0){m.jump=.68;m.cool=1.75;m.sound='creak';}
     if(k==='up'||k==='down')m.y=clamp(m.y+dirs[k][1],0,2);
   }else if(kind==='duel'){
     if(k==='guard'&&m.guard<=-.28){m.guard=.65;return;}
     if(k!=='act'||m.cool>0)return;
     m.cool=i===3?.63:.32;m.action=.24;m.sound='duel-swing';
     if(Math.abs(m.x-m.rival)<1.9&&m.guard<=0){
       m.enemy-=m.stagger>0?2:1;m.rival+=i===3?(m.stagger>0?2.7:1.35):.33;
       m.sound='duel-hit';
     }
   }else if(k==='act'&&m.flight<=0){
     m.sound='wood';
     if(kind==='bow'){
       m.shots++;m.flight=.36;
       const gap=Math.abs(m.x-m.rival);m.points+=gap<.45?3:gap<1.25?2:0;
       m.last=m.x;
       if(m.shots===5){if(m.points>=8)m.won=m.points;else m.lost='Score eight with five arrows.';}
     }else if(!m.locked)m.locked=true;
     else{
       m.shots++;m.flight=1.45;m.locked=false;
       m.last=Math.round((i===4?58:46)*Math.sin(m.angle*Math.PI/90)*m.power);
       m.launch=m.angle;m.points+=m.last;
     }
   }
 }
 function tick(dt,keys){
   m.time+=dt;m.cool-=dt;m.action-=dt;m.flight-=dt;
   const turn=Number(keys.has('right'))-Number(keys.has('left'));
   if(kind==='race'){
     const last=m.dist;
     m.jump-=dt;m.dist+=pace*dt*(1.06+(m.jump>0?.25:0)+(i===7&&gear.sail?.05:0));
     m.theirs+=pace*dt*(1.02+.14*Math.sin(m.time*2));
     for(const o of m.track)if(!o.used&&o.x>last&&o.x<=m.dist){
       o.used=true;
       if(o.y===m.y){
         if(o.gate){m.dist+=2;m.sound='relic';}
         else if(m.jump<=0||i!==0){m.dist-=4;m.sound='flint';}
       }
     }
     if(m.dist>=94)m.won=Math.round(10000/m.time);
     else if(m.theirs>=94)m.lost='The rival took the wreath. Aim for the gold gates.';
   }else if(kind==='bow'){
     m.x=clamp(m.x+turn*dt*6,0,10);
     m.rival=5+3.8*Math.sin(m.time*1.45);
   }else if(kind==='throw'){
     if(m.flight<=0&&m.shots===2){
       if(m.points>=target)m.won=m.points;else m.lost='Try a 45° release near full power.';return;
     }
     if(!m.locked&&m.flight<=0)m.angle=45+34*Math.sin(m.time*1.65);
     else if(m.locked)m.power=.52+.48*Math.sin(m.time*(i===4?3.4:4.1));
   }else{
     m.guard-=dt;m.stagger=(m.stagger||0)-dt;
     m.x=Math.min(m.rival-.92,m.x+turn*dt*4);
     m.cycle+=dt;
     if(m.stagger<=0&&m.rival-m.x>1.4)m.rival-=dt*(i===3?1.65:2.3);
     if(m.cycle>=1.85){
       m.cycle=0;
       if(m.rival-m.x<2.1&&m.stagger<=0){
         if(m.guard>0){m.stagger=1.2;m.sound='duel-parry';}
         else{m.x-=i===3?1.7:.65;m.hp--;m.sound='duel-hit';}
       }
     }
     if(m.rival>9.4||i===5&&m.enemy<=0)m.won=Math.round(1000/(m.time+1))+m.hp*10;
     else if(m.x<0||i===5&&m.hp<=0)m.lost='Move right to close the distance. Guard during the windup.';
   }
 }
 return {m,step,tick};
}
