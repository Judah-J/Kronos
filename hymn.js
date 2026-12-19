// Fixed field clues keep the flame, the walking target and interaction in agreement.
export const traces=[
 {x:9,z:16,label:'A broken narcissus'},
 {x:12,z:21,label:'A turn of the wheel'},
 {x:7,z:23,label:'The last hoofprint'}
];
export const road=['altar','field','gates','grove','harbor','forge','court','metis'];
export const crossing=s=>s.chapter===7&&!s.deeds.thread&&!s.encounter&&[4,5].includes(s.beat);
export const shadows=t=>[
 {x:-52+3.2*Math.sin(t*1.84),z:-63.2},
 {x:-53.5+4*Math.cos(t*1.46),z:-66.2}
];
export const questActor=beat=>beat===4?'hermes':beat===5||beat===6?'persephone':'demeter';
export const inFamine=s=>s.chapter===7&&s.beat>=3&&!s.deeds.harvest;
