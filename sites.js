// Centres of the usable thresholds and the sheets standing just behind them.
// Widths are in world units. A door and its approach stay independently walkable.
export const plotsById={
 vault:[-47,44,8],den:[-72,12,7.4],brittle:[-69,30,8.2],
 nightGate:[-58,-14,5.7],nightGrove:[-33,8,5.7],
 firstStone:[-13,18,3.65],secondStone:[-69,-9,3.65],thirdStone:[-12,55,3.65],
 amphora:[31,-18,3.9]
};
export const sites=Object.fromEntries(Object.entries(plotsById).map(([id,[x,z,w]])=>{
 const portal=id.startsWith('night'),small=w<5;
 return [id,{x,z,w,breadth:small?1.4:portal?3.3:w*.79,back:z-(small?1.18:1.72)}];
}));
export const cellar={x:-72,z:-31.7};
const blockList=Object.entries(sites);
export function keepClear(x,z,pad=0){
 return blockList.some(([,q])=>Math.abs(x-q.x)<q.w*.5+pad&&Math.abs(z-q.back)<2.4+pad)||
   Math.abs(x+72)<11+pad&&Math.abs(z+29)<8+pad;
}
export function blocked(x,z,s){
 if(x>-82&&x<-62&&z<-30&&z>-36){
   // The steps are flanked by two occupied bays.
   if(z<-32.6||Math.abs(x-cellar.x)>3.1&&z<-31.35)return true;
 }
 for(const [id,q] of blockList){
   if(Math.abs(x-q.x)>q.breadth/2+.3||Math.abs(z-q.back)>.85)continue;
   if(id.startsWith('night')?!s.deeds.rooms?.shade:id==='den'?!(s.deeds.reign?.found?.track||s.deeds.reign?.resolved?.caravan==='help'):s.chapter<1)continue;
   return true;
 }
 return false;
}
