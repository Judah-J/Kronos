// The same companies fight on the High Shore and on expeditions.
export const companies={
 spear:{name:'Spearman',cost:{grain:2,wood:1},hp:12,reach:1.65,speed:1.65,delay:1.04,hit:2,tip:'Heavy shield · Holds the front line'},
 bow:{name:'Archer',cost:{grain:2,wood:2,flint:1},hp:7,reach:4.65,speed:1.55,delay:1.48,hit:2,tip:'Long range · Shoots over walls'},
 horse:{name:'Horseman',cost:{grain:4,wood:2,flint:2},hp:10,reach:1.55,speed:3.4,delay:1.16,hit:3,tip:'Fast cavalry · +3 on a running charge'}
};
export const company=id=>Object.hasOwn(companies,id)?id:'spear';
export function warrior(p,hostile,index,id='spear',hp,elite=false){
 const arm=company(id),max=hostile?(elite?13:arm==='bow'?5:arm==='horse'?8:6):companies[arm].hp;
 return {x:p.x,z:p.z,index,hostile,arm,elite,soldier:true,role:'watchman',face:hostile?-1:1,
   trail:[],hp:Number.isFinite(hp)?Math.max(0,Math.min(max,hp)):max,max,attack:0,think:0,charge:0};
}
export function stats(a,k){
 const type=companies[a.arm],boost=k?.active;
 return {reach:type.reach+(boost&&k.formation===1?.6:0)+(boost&&k.captain===2?.8:0),
   speed:type.speed*(boost&&k.captain===1?1.4:1),
   damage:type.hit+(a.charge>=1.8?3:0)+(boost&&k.captain===0?1:0)+(boost&&k.captain===3&&k.joy>=65?2:0)-(boost&&k.joy<30?1:0)};
}
export function stride(a,d){
 if(a.arm==='horse')a.charge=Math.min(2,a.charge+d);
}
export function volley(shots,t,from,to,storm=false){
 const arm=from.arm,charge=arm==='horse'&&from.charge>=1.8;
 shots.push({a:{x:from.x,z:from.z},b:{x:to.x,z:to.z},until:t+.31,storm,bad:from.hostile,arm,charge});
 if(!storm){
   from.face=to.x-to.z>=from.x-from.z?1:-1;
   from.charge=0;from.attack=t+(from.hostile?1.65:companies[arm].delay);
 }
}
