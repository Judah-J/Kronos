import {indoors,palace} from './districts.js?v=20261228-guardian1';
import {deep} from './depth.js?v=20261228-guardian1';
import {footing,ridgeAt} from './ridges.js?v=20261228-guardian1';
import {underground,hallAt} from './vaults.js?v=20261228-guardian1';

// Plain records travel with the in-memory chapter snapshot. Never store this chart on disk.
export const freshChart=()=>({stamps:[],cells:{},halls:{},peaks:{},rooms:{}});
export function interiorZone(p){
 if(!palace(p.x,p.z))return 'home';
 if(p.z<240)return 'north';
 if(p.z>280)return 'south';
 if(Math.abs(p.x)<20)return 'centre';
 return (p.x<0?'west':'east')+(p.z<260?'Upper':'Lower');
}
export function survey(s,boost=0){
 const chart=s.deeds.chart;
 if(indoors(s.z)){chart.rooms[interiorZone(s)]=true;return;}
 if(deep(s.z))return;
 if(underground(s.z)){chart.halls[hallAt(s.x).id]=true;return;}
 const x=Math.round(s.x/3)*3,z=Math.round(s.z/3)*3;
 const key=x+','+z;
 const top=footing(s.x,s.z)==='crest'?ridgeAt(s.x,s.z):null;
 const radius=boost|| (top?23:s.aboard?15:s.deeds.reign.track.wisdom>=2?14:11);
 if((chart.cells[key]||0)<radius){
   chart.cells[key]=radius;chart.stamps.push({x,z,radius});
 }
 if(top&&!chart.peaks[top.id]){
   chart.peaks[top.id]=true;
   return top.name;
 }
}
export function charted(s,p){
 if(!p)return false;
 const chart=s.deeds.chart;
 if(indoors(p.z))return !!chart.rooms[interiorZone(p)];
 if(underground(p.z))return !!chart.halls[hallAt(p.x).id];
 if(p.x>64&&p.z>42&&p.z<61)return chart.stamps.some(c=>c.z>40&&c.x>62&&(c.x-p.x)**2+(c.z-p.z)**2<=c.radius*c.radius);
 return chart.stamps.some(c=>(c.x-p.x)**2+(c.z-p.z)**2<=c.radius*c.radius);
}
export function bearing(s,p){
 const octant=Math.round(Math.atan2(p.x-s.x,s.z-p.z)*4/Math.PI);
 return ['north','northeast','east','southeast','south','southwest','west','northwest'][(octant+8)%8];
}
