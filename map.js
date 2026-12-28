import {deep,depthSites,origin} from './depth.js?v=20261228-guardian1';
import {indoors,palace,roomSites,plots,roomWalls,roads} from './districts.js?v=20261228-guardian1';
import {coastX,coastZ,paths} from './island.js?v=20261228-guardian1';
import {brook,widthAt} from './ridges.js?v=20261228-guardian1';
import {foliage} from './terrain.js?v=20261228-guardian1';
import {charted} from './survey.js?v=20261228-guardian1';
import {ridges} from './ridges.js?v=20261228-guardian1';
import {underground,halls,fixtures} from './vaults.js?v=20261228-guardian1';
import {places,nodes,coast,lands,siteOnMap} from './island.js?v=20261228-guardian1';
const tau=Math.PI*2,colors={clay:'#bb4e22',wood:'#75462c',flint:'#626965',flax:'#435f8f',grain:'#997526'};
export function drawMap(canvas,state,target,options={}){
  const small=options.small,ctx=canvas.getContext('2d'),rect=canvas.getBoundingClientRect();
  const w=Math.max(rect.width,1),h=Math.max(rect.height,1),dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const local=small||options.local;
  const sc=small?Math.min(w,h)/34:local?Math.min(w/66,h/46):Math.min(w/342,h/270);
  const cx=local?state.x:0,cz=local?state.z:31;
  const xy=(x,z)=>[w*.5+(x-cx)*sc,h*.5+(z-cz)*sc];
  const unproject=(x,y)=>({x:(x-w*.5)/sc+cx,z:(y-h*.5)/sc+cz});
  ctx.fillStyle='#241e1c';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#a7865c25';ctx.lineWidth=.8;
  if(!small)for(let x=10;x<w+20;x+=22)for(let y=10;y<h;y+=22){
    ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke();
  }
  if(indoors(state.z)){
    const big=palace(state.x,state.z),k=Math.min(w,h)/(big?78:20),ox=big?0:103;
    const project=(x,z)=>[w/2+(x-ox)*k,h/2+(z-260)*k];
    const unproject=(x,y)=>({x:(x-w/2)/k+ox,z:(y-h/2)/k+260});
    const rect=(x,z,a,b)=>ctx.fillRect(...project(x-a/2,z+260-b/2),a*k,b*k);
    ctx.fillStyle='#b59067';
    if(big){
      ctx.save();ctx.beginPath();
      for(const [room,x,z,a,b] of [['north',0,-27,40,14],['south',0,27,40,14],['centre',0,0,40,40],['westLower',-28,10,16,20],['westUpper',-28,-10,16,20],['eastLower',28,10,16,20],['eastUpper',28,-10,16,20]]){
        if(state.deeds.chart.rooms[room])ctx.rect(...project(x-a/2,260+z-b/2),a*k,b*k);
      }
      ctx.clip();rect(0,0,72,40);rect(0,-27,40,14);rect(0,27,40,14);
    }
    else rect(103,0,16,16);
    ctx.fillStyle='#462c24';if(big)for(const p of roomWalls)rect(...p);
    if(big){
      for(const k of [-1,1])for(let i=0;i<10;i++)rect(15.8*k,-23.25-i*.5,7.5,.17);
      ctx.restore();
    }
    for(const o of [...roomSites(state),state]){
      if(o!==state&&o.key!=='court'&&!charted(state,o))continue;
      const [x,y]=project(o.x,o.z);
      ctx.fillStyle=o===state?'#f96136':o.key==='court'?'#ffe68b':'#40261d';
      ctx.beginPath();ctx.arc(x,y,small?2:5,0,tau);ctx.fill();
      if(!small&&o.title){ctx.font='bold 14px Georgia';ctx.textAlign='center';ctx.fillText(o.title,x,y-9,Math.min(146,18*k));}
    }
    return {locations:[],project,unproject};
  }
  if(deep(state.z)){
    const k=Math.min(w,h)/23,project=(x,z)=>[w/2+x*k,h/2+(z-origin)*k];
    const unproject=(x,y)=>({x:(x-w/2)/k,z:(y-h/2)/k+origin});
    ctx.fillStyle='#64513a';ctx.fillRect(...project(-10,origin-10),20*k,20*k);
    for(const obj of [...depthSites(state.deeds.reign),state]){
      ctx.fillStyle=obj===state?'#ff6946':obj.key==='out'?'#fff':'#ffcf6f';
      const [x,y]=project(obj.x,obj.z);
      ctx.beginPath();ctx.arc(x,y,small?2:5,0,tau);ctx.fill();
      if(!small&&obj.title){ctx.font='14px Georgia';ctx.textAlign='center';ctx.fillText(obj.title,x,y-12,7*k);}
    }
    return {locations:[],project,unproject};
  }
  if(underground(state.z)){
    const k=Math.min(w/64,h/24);
    const xy=(x,z)=>[w/2+x*k,h/2+(z+170)*k];
    const unproject=(x,y)=>({x:(x-w/2)/k,z:(y-h/2)/k-170});
    for(const hall of halls){
      if(!state.deeds.chart.halls[hall.id])continue;
      ctx.fillStyle='#'+hall.color.toString(16).padStart(6,'0');
      ctx.fillRect(...xy(hall.x-9.7,-180),19.4*k,20*k);
      for(const obj of fixtures(hall,state.deeds)){
        ctx.fillStyle=obj.key==='exit'?'#fff':'#ffcd70';
        ctx.beginPath();ctx.arc(...xy(obj.x,obj.z),small?1.4:5,0,tau);ctx.fill();
      }
    }
    ctx.fillStyle='#ff5642';ctx.beginPath();ctx.arc(...xy(state.x,state.z),small?3:6,0,tau);ctx.fill();
    return {locations:[],project:xy,unproject};
  }
  // Clip the ink itself, including coast and trail segments across unexplored country.
  const marks=state.deeds.chart.stamps.filter(c=>Math.abs(c.x-cx)<w/(2*sc)+c.radius+2&&Math.abs(c.z-cz)<h/(2*sc)+c.radius+2);
  ctx.save();
  function paintChart(extra,color){
    ctx.beginPath();
    for(const c of marks){
      const [x,y]=xy(c.x,c.z),r=c.radius*sc+extra;
      ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,tau);
    }
    ctx.fillStyle=color;ctx.fill();
  }
  paintChart(2.5,'#6e4e32');paintChart(1.1,'#ebba72');paintChart(0,'#366c70');ctx.clip();
  function outline(l,mult,col,fill){ctx.beginPath();for(let i=0;i<=136;i++){let a=i*tau/136,k=coast(a)*mult;const u=Math.cos(a)*l.rx*k,v=Math.sin(a)*l.rz*k,p=xy(l.x+(l.id==='main'?coastX(u):u),l.z+(l.id==='main'?coastZ(v):v));if(i)ctx.lineTo(...p);else ctx.moveTo(...p);}ctx.closePath();ctx[fill?'fillStyle':'strokeStyle']=col;fill?ctx.fill():ctx.stroke();}
  ctx.lineWidth=small?.6:1;for(const l of lands){outline(l,1.07,'#87a092',false);outline(l,1,'#cfbc91',true);outline(l,.92,'#a8a275',true);}
  if(!small&&local){
    // Fine ink marks distinguish the wooded slopes and grain fields.
    ctx.fillStyle='#7e8a59';
    for(const tree of foliage){
      const [x,y]=xy(tree.x,tree.z);
      if(x<-6||x>w+6||y<-6||y>h+6)continue;
      ctx.beginPath();
      if(tree.kind==='olive')ctx.arc(x,y,3,0,tau);
      else{ctx.moveTo(x-2.5,y+3);ctx.lineTo(x,y-5);ctx.lineTo(x+2.5,y+3);}
      ctx.fill();
    }
    const [x,y]=xy(places.field.x,places.field.z);
    ctx.strokeStyle='#c7984c';ctx.lineWidth=2;
    for(let i=0;i<6;i++){
      ctx.beginPath();ctx.moveTo(x-sc,y+2.3*i);ctx.lineTo(x+12*sc,y+2.3*i-sc*2);ctx.stroke();
    }
  }
  for(const line of roads){
    ctx.beginPath();for(const [x,z] of line)ctx.lineTo(...xy(x,z));
    ctx.lineWidth=small?.85:1.6;ctx.strokeStyle='#e0ce9c';ctx.stroke();
  }
  for(const p of plots){ctx.fillStyle='#9b5337';ctx.fillRect(...xy(p.x-2,p.z-1.7),4*sc,3.4*sc);}
  ctx.fillStyle='#427e80';ctx.beginPath();
  for(const p of brook)ctx.lineTo(...xy(p.x-widthAt(p.z),p.z));
  for(const p of brook.slice().reverse())ctx.lineTo(...xy(p.x+widthAt(p.z),p.z));
  ctx.closePath();ctx.fill();
  const r=state.deeds.reign;
  for(const [ok,x,z,w,d] of [[r.bridge,53,11.5,16,3],[r.swing,51,34,21,.7],[r.ladder,77.5,37,1,7]])if(ok){
    ctx.fillStyle='#6c422c';ctx.fillRect(...xy(x,z),w*sc,d*sc);
  }
  for(const p of ridges){
    const [x,y]=xy(p.x,p.z);ctx.strokeStyle='#826845';ctx.lineWidth=.8;
    for(const r of [7,4]){ctx.beginPath();ctx.ellipse(x,y,r*sc,r*sc*1.38,.42,0,tau);ctx.stroke();}
  }
  if(!small)for(const n of nodes){if(n.wildOlive||!charted(state,n)||state.depleted[n.id]>Date.now())continue;const [x,y]=xy(n.x,n.z);ctx.fillStyle=colors[n.item];ctx.beginPath();ctx.arc(x,y,2.5,0,tau);ctx.fill();}
  for(const a of state.wildlife||[]){if(a.hp<=0||a.kind==='bird'||small&&Math.hypot(a.x-state.x,a.z-state.z)>25||!charted(state,a))continue;const [x,y]=xy(a.x,a.z);ctx.fillStyle=a.kind==='boar'?'#9b3e29':'#5e6851';ctx.beginPath();ctx.arc(x,y,small?1.3:2.5,0,tau);ctx.fill();}
  ctx.save();ctx.lineCap='round';ctx.strokeStyle='#f3cf94';ctx.lineWidth=Math.max(1,sc*1.25);
  for(const lines of Object.values(paths))for(const [a,b] of lines){
    ctx.beginPath();ctx.moveTo(...xy(a.x,a.z));ctx.lineTo(...xy(b.x,b.z));ctx.stroke();
  }
  ctx.restore();
  const labels=[],locations=[];
  for(const [id,p] of Object.entries(places)){
    if(!siteOnMap(id,state)||small&&Math.hypot(p.x-state.x,p.z-state.z)>23||!charted(state,p))continue;
    const [x,y]=xy(p.x,p.z),active=target===id,size=small?(active?3:1.6):(active?7:4.3);
    ctx.fillStyle=active?'#ffe3a0':state.deeds.rooms[id]||p.need?'#197f71':p.site?'#ab794a':'#50392c';ctx.strokeStyle='#62452e';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.closePath();ctx.fill();ctx.stroke();
    if(!small&&(active||id==='refuge'||id==='lookout'||!local&&(id==='cave'||id==='smithy'))){const name=id==='refuge'?'Isle of Lamps':p.name;labels.push({name,x,y:y+19});}
    locations.push({x,y,id});
  }
  ctx.restore();
  if(!small){
    ctx.font='bold '+Math.max(11,Math.min(14,w/36))+'px Georgia';ctx.textAlign='center';
    ctx.lineWidth=3;ctx.strokeStyle='#33261c';ctx.fillStyle='#fff0ca';
    for(const l of labels){
      if(l.x<0||l.x>w||l.y<20||l.y>h+18)continue;
      const pad=ctx.measureText(l.name).width*.5+3,x=Math.max(pad,Math.min(w-pad,l.x)),y=Math.min(l.y,h-5);
      ctx.strokeText(l.name,x,y);ctx.fillText(l.name,x,y);
    }
  }
  if(state.deeds.moor&&!state.aboard){
    const p=state.deeds.moor.land,[x,y]=xy(p.x,p.z);
    ctx.save();ctx.translate(x,y);if(small)ctx.scale(.67,.67);
    ctx.fillStyle='#fff6d2';ctx.strokeStyle='#32201b';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(-7,2);ctx.lineTo(8,2);ctx.lineTo(4,6);ctx.lineTo(-4,6);ctx.closePath();
    ctx.moveTo(-2,1);ctx.lineTo(-2,-10);ctx.lineTo(6,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    locations.unshift({x,y,id:'beached'});
  }
  const [px,py]=xy(state.x,state.z);
  const objective=places[target];
  if(objective){
    const [x,y]=xy(objective.x,objective.z);
    if(!charted(state,objective)||x<6||y<6||x>w-6||y>h-6){
      const a=Math.atan2(y-py,x-px),r=small?Math.min(w,h)*.34:Math.min(35,sc*8);
      ctx.save();ctx.translate(px+r*Math.cos(a),py+r*Math.sin(a));ctx.rotate(a);
      ctx.fillStyle='#ffe5a0';ctx.strokeStyle='#4e3118';ctx.lineWidth=1.25;
      ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-5,-5);ctx.lineTo(-2,0);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    }
  }
  ctx.fillStyle='#b34223';ctx.strokeStyle='#fff1c5';ctx.lineWidth=small?1.4:2;
  ctx.beginPath();ctx.arc(px,py,small?3:5.5,0,tau);ctx.fill();ctx.stroke();
  if(!small){
    ctx.save();ctx.translate(w-21,30);ctx.fillStyle='#33251d';ctx.strokeStyle='#c3995e';
    ctx.beginPath();ctx.arc(0,0,14,0,tau);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.fillStyle='#f2d8a0';ctx.font='bold 12px Georgia';ctx.fillText('N',0,4);ctx.restore();
  }
  return {locations,project:xy,unproject};
}
