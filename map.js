import {underground,halls,fixtures} from './vaults.js?v=20261217-wheel1';
import {places,nodes,trails,coast,lands,siteOnMap} from './island.js?v=20261217-wheel1';
const tau=Math.PI*2,colors={clay:'#bb4e22',wood:'#75462c',flint:'#626965',flax:'#435f8f',grain:'#997526'};
export function drawMap(canvas,state,target,options={}){
  const small=options.small,ctx=canvas.getContext('2d'),rect=canvas.getBoundingClientRect();
  const w=Math.max(rect.width,1),h=Math.max(rect.height,1),dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const sc=Math.min(w/330,h/230),xy=(x,z)=>[w*.50+x*sc,h*.36+z*sc];
  ctx.fillStyle=small?'#223e3b':'#48726d';ctx.fillRect(0,0,w,h);
  if(underground(state.z)){
    const k=Math.min(w/64,h/24);
    const xy=(x,z)=>[w/2+x*k,h/2+(z+170)*k];
    const unproject=(x,y)=>({x:(x-w/2)/k,z:(y-h/2)/k-170});
    for(const hall of halls){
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
  function outline(l,mult,col,fill){ctx.beginPath();for(let i=0;i<=136;i++){let a=i*tau/136,k=coast(a)*mult;const p=xy(l.x+Math.cos(a)*l.rx*k,l.z+Math.sin(a)*l.rz*k);if(i)ctx.lineTo(...p);else ctx.moveTo(...p);}ctx.closePath();ctx[fill?'fillStyle':'strokeStyle']=col;fill?ctx.fill():ctx.stroke();}
  ctx.lineWidth=small?.6:1;for(const l of lands){outline(l,1.07,'#87a092',false);outline(l,1,'#cfbc91',true);outline(l,.92,'#a8a275',true);}
  for(const [a,b] of trails){ctx.beginPath();ctx.moveTo(...xy(places[a].x,places[a].z));ctx.lineTo(...xy(places[b].x,places[b].z));ctx.lineWidth=small?.6:1.5;ctx.strokeStyle='#d9c499';ctx.stroke();}
  if(!small)for(const n of nodes){if(state.depleted[n.id]>Date.now())continue;const [x,y]=xy(n.x,n.z);ctx.fillStyle=colors[n.item];ctx.beginPath();ctx.arc(x,y,2.5,0,tau);ctx.fill();}
  for(const a of state.wildlife||[]){if(a.hp<=0||a.kind==='bird'||small&&Math.hypot(a.x-state.x,a.z-state.z)>25)continue;const [x,y]=xy(a.x,a.z);ctx.fillStyle=a.kind==='boar'?'#9b3e29':'#5e6851';ctx.beginPath();ctx.arc(x,y,small?1.3:2.5,0,tau);ctx.fill();}
  const locations=[];
  for(const [id,p] of Object.entries(places)){
    if(!siteOnMap(id,state))continue;
    const [x,y]=xy(p.x,p.z),active=target===id,size=small?(active?3:1.6):(active?7:4.3);
    ctx.fillStyle=active?'#ffe3a0':p.site?'#ab794a':'#50392c';ctx.strokeStyle='#62452e';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.closePath();ctx.fill();ctx.stroke();
    if(!small&&(active||p.land==='east'||p.land==='west'||id==='refuge')){ctx.font='bold '+Math.max(10,Math.min(13,w/39))+'px Georgia';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#d4c59d';ctx.fillStyle='#3c3126';const name=id==='refuge'?'Isle of Lamps':p.name;ctx.strokeText(name,x,y+16);ctx.fillText(name,x,y+16);}
    locations.push({x,y,id});
  }
  const [px,py]=xy(state.x,state.z);ctx.fillStyle='#ad452c';ctx.strokeStyle='#fff1c5';ctx.lineWidth=small?1.4:2;ctx.beginPath();ctx.arc(px,py,small?2.8:5.5,0,tau);ctx.fill();ctx.stroke();
  return {locations,project:xy,unproject:(x,y)=>({x:(x-w*.5)/sc,z:(y-h*.36)/sc})};
}
