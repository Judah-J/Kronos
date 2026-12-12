import {places,nodes,trails,coast} from './island.js';
const tau=Math.PI*2,colors={wood:'#75462c',flint:'#626965',flax:'#435f8f',grain:'#997526'};
export function drawMap(canvas,state,target,options={}){
  const small=options.small,ctx=canvas.getContext('2d'),rect=canvas.getBoundingClientRect();
  const w=Math.max(rect.width,1),h=Math.max(rect.height,1),dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const sc=Math.min(w/(small?82:86),h/(small?73:70)),xy=(x,z)=>[w*.50+x*sc,h*.48+z*sc];
  ctx.fillStyle=small?'#223e3b':'#48726d';ctx.fillRect(0,0,w,h);
  function outline(mult,col,fill){ctx.beginPath();for(let i=0;i<=136;i++){let a=i*tau/136,k=coast(a)*mult;const p=xy(Math.cos(a)*36*k,Math.sin(a)*28*k);if(i)ctx.lineTo(...p);else ctx.moveTo(...p);}ctx.closePath();ctx[fill?'fillStyle':'strokeStyle']=col;fill?ctx.fill():ctx.stroke();}
  ctx.lineWidth=small?.6:1;outline(1.12,'#70918a',false);outline(1.06,'#87a092',false);outline(1.025,'#b5b694',true);outline(1,'#c1ad80',true);outline(.94,'#a3a278',true);outline(.83,'#a8a275',true);
  for(const [a,b] of trails){ctx.beginPath();ctx.moveTo(...xy(places[a].x,places[a].z));ctx.lineTo(...xy(places[b].x,places[b].z));ctx.lineWidth=small?.6:1.5;ctx.strokeStyle='#d9c499';ctx.stroke();}
  if(!small)for(const n of nodes){if(state.depleted[n.id]>Date.now())continue;const [x,y]=xy(n.x,n.z);ctx.fillStyle=colors[n.item];ctx.beginPath();ctx.arc(x,y,2.5,0,tau);ctx.fill();}
  const locations=[];
  for(const [id,p] of Object.entries(places)){
    const [x,y]=xy(p.x,p.z),active=target===id,size=small?(active?3:1.6):(active?7:4.3);
    ctx.fillStyle=active?'#ffe3a0':'#50392c';ctx.strokeStyle='#62452e';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.closePath();ctx.fill();ctx.stroke();
    if(!small){ctx.font='bold '+Math.max(10,Math.min(13,w/39))+'px Georgia';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#d4c59d';ctx.fillStyle='#3c3126';ctx.strokeText(p.name,x,y+16);ctx.fillText(p.name,x,y+16);}
    locations.push({x,y,id});
  }
  const [px,py]=xy(state.x,state.z);ctx.fillStyle='#ad452c';ctx.strokeStyle='#fff1c5';ctx.lineWidth=small?1.4:2;ctx.beginPath();ctx.arc(px,py,small?2.8:5.5,0,tau);ctx.fill();ctx.stroke();
  return {locations,project:xy,unproject:(x,y)=>({x:(x-w*.5)/sc,z:(y-h*.48)/sc})};
}
