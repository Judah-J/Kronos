import {appearance,lead,portrait} from './figures.js?v=20261228-guardian1';
import {projects,paint,platform,arm,grip,finished} from './work-art.js?v=20261228-guardian1';

// A stroke starts on a physical handle. The final distance to the join determines the fit.
export const grades=['Standard','Fine','Masterwork'];
export function playCraft(root,id,s,{cue,finish,leave}){
  const {title,steps}=projects[id],sky=id==='thunderbolt';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look=appearance(lead(s),s,true);
  const controller=new AbortController();
  const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:controller.signal});
  const $=q=>root.querySelector(q);
  const figure=portrait(look,true);
  root.dataset.recipe=id;
  root.innerHTML='<div class="haze"></div><div class="cloud-bank"></div><div class="work-head"><small></small><h2></h2><div class="stitches"></div></div>'+
    '<svg class="craft-floor" viewBox="0 0 460 320" role="img" aria-label="'+title+'">'+
    '<ellipse cx="178" cy="291" rx="115" ry="10" fill="#25150f55"/>'+
    (sky?'<g class="smith" transform="translate(465 39) scale(-.91 .91)">'+portrait('cyclops',true).replace('width="306" height="378"','width="204" height="252"')+'</g>':'')+
    '<g class="worker" data-look="'+look+'">'+figure.replace('width="306" height="378"','width="204" height="252"')+'</g>'+
    '<g class="base">'+platform(id)+'</g><g class="support"></g><g class="material"></g><g class="grasp"></g><g class="guides"></g><g class="flecks"></g></svg>'+
    '<div class="work-foot">'+(id==='cloak'?'<button class="dye" aria-label="Switch cloak dye">Dye · Madder</button>':'')+'<div class="work-tip" role="status"></div><div><button class="quit-work">Leave</button><button class="steady"></button></div></div>';
  const floor=$('svg'),worker=$('.worker'),head=$('.work-head'),help=$('.work-tip'),steady=$('.steady');
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let index=0,score=0,held=null,start,end,pt,busy=false,done=false,raf,timer,grade=0,dye='madder';
  let bend=null,passed=false;
  const stop=()=>{controller.abort();cancelAnimationFrame(raf);clearTimeout(timer);};
  const exit=()=>{stop();leave();};
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(floor.getScreenCTM().inverse());
  function draw(p){
    pt=p;
    const dx=end.x-start.x,dy=end.y-start.y;
    const t=Math.max(0,Math.min(1,((p.x-start.x)*dx+(p.y-start.y)*dy)/(dx*dx+dy*dy)));
    const tool=steps[index][6];
    const x=Math.max(-30,Math.min(126,p.x-231));
    worker.setAttribute('transform','translate('+x+' 25) scale(1.1)');
    const shoulder={x:x+124,y:115};
    const anchor={x:x+99,y:112};
    $('.support').innerHTML=arm(anchor,{x:Math.min(x+211,221),y:188},true);
    $('.material').innerHTML=paint(id,index,t,p,dye);
    $('.grasp').innerHTML=arm(shoulder,p)+grip(p,tool,t);
    if(bend&&!passed&&distance(p,bend)<24){passed=true;cue('flax');help.textContent='Now pull the end tight.';}
    const accurate=distance(p,end)<14;
    $('.guides').innerHTML='<path d="M'+p.x+' '+p.y+(bend&&!passed?' L'+bend.x+' '+bend.y:'')+' L'+end.x+' '+end.y+'" stroke="#fff4cd" stroke-width="3" stroke-dasharray="5 8" fill="none"/>'+
      (bend&&!passed?'<circle class="loop-guide" cx="'+bend.x+'" cy="'+bend.y+'" r="17" fill="#a75827aa" stroke="#fff3ce" stroke-width="3"/>':'')+
      '<g class="socket" transform="translate('+end.x+' '+end.y+')"><circle r="21" fill="#30201ecc" stroke="'+(accurate?'#aaffc8':'#fff1c5')+'" stroke-width="3"/><path d="M-10 0H10M0 -10V10" stroke="#fff3c5" stroke-width="3"/></g>'+
      '<circle class="handle" cx="'+p.x+'" cy="'+p.y+'" r="16" stroke="#ffc55b" fill="#ffd17033" stroke-width="4"/>';
  }
  function ready(){
    busy=false;
    const [instruction,x,y,u,v]=steps[index];
    root.dataset.step=index;
    if(sky&&index===6)cue('thunder');
    root.classList.toggle('storm',sky&&index>=6);
    start={x,y};end={x:u,y:v};
    const via=steps[index][7];bend=via?{x:via[0],y:via[1]}:null;passed=false;
    head.querySelector('small').textContent=title+'  ·  '+(index+1)+' / '+steps.length;
    head.querySelector('h2').textContent=instruction;
    $('.stitches').innerHTML=steps.map((_,i)=>'<i class="'+(i<index?'made':i===index?'now':'')+'"></i>').join('');
    const calls=['Let the leather fill with air.','Feed the fire!','Scales down. The ridges will catch the current.','Strike while the core is white.','Give it a second edge.','One more blow.','Raise it where the forks meet!','Hold the tip to the sky!'];
    help.textContent=sky&&index?'Brontes  ·  “'+calls[index]+'”':'Drag the gold ring to the cross. Aim for the center.';
    if(id==='bundle')help.textContent=bend?'Thread the cord through the ring on the way to the cross.':'Drag the material with Rhea’s hand. Arrow keys and Space also work.';
    steady.textContent='Guide my hand';
    draw(start);
  }
  function burst(p,sound){
    const hot=['hammer','thunder','flint'].includes(sound);
    cue(sound);
    if(reduced)return;
    $('.flecks').innerHTML=Array.from({length:hot?18:8},(_,i)=>{
      const a=i*2.4,r=20+(i%7)*8;
      return '<circle cx="'+p.x+'" cy="'+p.y+'" r="'+(i%3+1)+'" fill="'+(hot?'#ffda71':'#ffedb8')+'" style="--dx:'+Math.cos(a)*r+'px;--dy:'+(Math.sin(a)*r-25)+'px"/>';
    }).join('');
    if(hot)floor.animate([{translate:'0 0'},{translate:'-3px 3px'},{translate:'3px -2px'},{translate:'0 0'}],{duration:165});
  }
  function inspect(){
    grade=score>=steps.length*1.75?2:score>=steps.length*.82?1:0;
    const p={x:226,y:96};
    worker.setAttribute('transform','translate(1 25) scale(1.1)');
    $('.support').innerHTML=arm({x:100,y:111},{x:193,y:152},true);
    $('.grasp').innerHTML=arm({x:126,y:116},p);
    $('.guides').innerHTML='';
    $('.material').innerHTML=finished(id,grade,dye);
    if($('.dye'))$('.dye').hidden=true;
    root.classList.add('inspecting');
    $('.stitches').innerHTML='';
    head.querySelector('small').textContent=grades[grade]+'  ·  '+title;
    head.querySelector('h2').textContent=sky?'The sky answers your hand.':'Your work is complete.';
    help.textContent=projects[id].perks[grade];
    steady.textContent=sky?'Throw lightning':'Take '+title.toLowerCase();
    $('.quit-work').hidden=true;done=true;busy=false;
    burst(p,sky?'thunder':'relic');
    if(sky)cue('awakening');
    steady.focus({preventScroll:true});
  }
  function commit(){
    if(busy)return;
    busy=true;
    const receive=()=>{stop();finish(grade,dye);};
    if(!sky){receive();return;}
    if(reduced){cue('thunder');receive();return;}
    $('.grasp').innerHTML=arm({x:126,y:116},{x:255,y:70});
    $('.material').innerHTML='<path d="M245 70l75 -29-14 17 122 -46-56 44 21 -8Z" fill="#fff7ba" stroke="#ffb343" stroke-width="4"/>';
    burst({x:414,y:31},'thunder');
    root.classList.add('unleashed');
    timer=setTimeout(receive,630);
  }
  function place(guided=false){
    if(busy||held!==null)return;
    if(done){commit();return;}
    const error=distance(pt,end);
    if(!guided&&bend&&!passed){
      help.textContent='The cord slipped. Pass through the small ring before tightening.';draw(start);return;
    }
    if(!guided&&error>34){
      help.textContent='Almost. Hold the ring and release over the cross. No materials lost.';
      draw(start);return;
    }
    const fit=guided?0:error<=12?2:error<=23?1:0;
    busy=true;score+=fit;
    const from=pt,begin=performance.now(),duration=reduced?0:guided?490:100;
    function move(now){
      const f=duration?Math.min(1,(now-begin)/duration):1;
      if(guided&&bend){
        const a=f<.5?from:bend,b=f<.5?bend:end,u=f<.5?f*2:f*2-1;
        draw({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
      }else draw({x:from.x+(end.x-from.x)*f,y:from.y+(end.y-from.y)*f});
      if(f<1){raf=requestAnimationFrame(move);return;}
      const sound=steps[index][5];
      burst(end,sound);
      $('.guides').innerHTML='';
      help.textContent=['Fitted','Good fit','Perfect fit'][fit];
      timer=setTimeout(()=>{if(index+1===steps.length)inspect();else{index++;ready();}},reduced?90:390);
    }
    move(begin);
  }
  on(floor,'pointerdown',e=>{
    if(busy||done||held!==null||e.button!==0)return;
    if(distance(point(e),pt)>39){help.textContent='Start on the gold ring, then drag to the cross.';return;}
    held=e.pointerId;floor.setPointerCapture(held);e.preventDefault();
  });
  function drag(e){
    const p=point(e);
    draw({x:Math.max(130,Math.min(410,p.x)),y:Math.max(30,Math.min(266,p.y))});
  }
  on(floor,'pointermove',e=>{if(e.pointerId===held)drag(e);});
  on(floor,'pointerup',e=>{if(e.pointerId===held){held=null;drag(e);place();}});
  on(floor,'lostpointercapture',e=>{if(e.pointerId===held){held=null;passed=false;draw(start);}});
  if($('.dye'))on($('.dye'),'click',()=>{
    if(busy||done||held!==null)return;
    dye=dye==='sea'?'madder':'sea';
    $('.dye').textContent=dye==='sea'?'Dye · Aegean':'Dye · Madder';
    draw(pt);cue('cloth');
  });
  on($('.quit-work'),'click',exit);
  on(steady,'click',()=>place(true));
  on(window,'keydown',e=>{
    if(e.code==='Escape'&&!done){exit();return;}
    if(held!==null||busy||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code==='KeyE'){
      e.preventDefault();if(!e.repeat)place(true);return;
    }
    if(!done&&e.key.startsWith('Arrow')){
      e.preventDefault();
      const delta=e.shiftKey?3:10;
      draw({x:Math.max(130,Math.min(410,pt.x+delta*((e.key==='ArrowRight')-(e.key==='ArrowLeft')))),
        y:Math.max(30,Math.min(266,pt.y+delta*((e.key==='ArrowDown')-(e.key==='ArrowUp'))))});
      help.textContent='Arrow keys to position · Shift for fine steps · Space to fit · E for help';
      floor.focus({preventScroll:true});
    }else if((e.code==='Space'||e.code==='Enter')&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!e.repeat)place();
    }
  });
  floor.setAttribute('tabindex','0');
  floor.focus({preventScroll:true});ready();
  return stop;
}
