import {deep} from './depth.js?v=20261218-olive1';
import {footing,ridgeAt} from './ridges.js?v=20261218-olive1';
import {underground,hallAt} from './vaults.js?v=20261218-olive1';

// Plain records travel with the in-memory chapter snapshot. Never store this chart on disk.
export const freshChart=()=>({stamps:[],cells:{},halls:{},peaks:{}});
export function survey(s){
 const chart=s.deeds.chart;
 if(deep(s.z))return;
 if(underground(s.z)){chart.halls[hallAt(s.x).id]=true;return;}
 const x=Math.round(s.x/3)*3,z=Math.round(s.z/3)*3;
 const key=x+','+z;
 const top=footing(s.x,s.z)==='crest'?ridgeAt(s.x,s.z):null;
 const radius=top?23:s.aboard?15:s.deeds.reign.track.wisdom>=2?14:11;
 if((chart.cells[key]||0)<radius){
   chart.cells[key]=radius;chart.stamps.push({x,z,radius});
 }
 if(top&&!chart.peaks[top.id]){
   chart.peaks[top.id]=true;
   return top.name;
 }
}
export function charted(s,p){
 const chart=s.deeds.chart;
 if(underground(p.z))return !!chart.halls[hallAt(p.x).id];
 return chart.stamps.some(c=>(c.x-p.x)**2+(c.z-p.z)**2<=c.radius*c.radius);
}
export function bearing(s,p){
 const octant=Math.round(Math.atan2(p.x-s.x,s.z-p.z)*4/Math.PI);
 return ['north','northeast','east','southeast','south','southwest','west','northwest'][(octant+8)%8];
}
