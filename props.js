(() => {
  'use strict';
  const path = (d, cls='ink') => '<path class="'+cls+'" d="'+d+'"/>';
  const oval = (x,y,rx,ry,fill) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
  const glyph = sign => '<svg x="31" y="29" width="40" height="40"><use href="#i-'+sign+'" width="40" height="40" fill="none" stroke="#e6bd84" stroke-width="2"/></svg>';
  const base = path('M9 92l7-8 23-3 13 2 21-3 18 9 2 5z','terra')+path('m17 90 15-2m33-3 15 2','etch');
  const lines = (d) => path(d,'etch');
  const stroke = (d) => path(d,'bold');
  const stalk = '<g>'+stroke('M47 94q-2-29 6-67')+path('M50 61Q35 56 36 42q14 5 14 19zm1-11q-12-7-11-19 12 6 11 19zm2-10q-9-9-5-21 9 9 5 21zm1-10q-4-10 2-21 6 12-2 21zm-3 15q2-14 14-19-2 14-14 19zm-2 13q6-16 18-18-4 15-18 18zm-2 14q6-13 20-16-4 12-20 16z','ochre')+'</g>';
  const seal = (sign) => path('m25 89 4-62 9-13 21-2 12 13 3 63 8 4v6H17v-6z','terra')+path('m33 82 1-55 9-8 13-1 9 10v53z')+lines('m21 91 56 1m-40-67 7-5 11-1m-17 56 20 1')+glyph(sign);
  const shapes = {
    gaia: base+path('M9 87q9-12 21-18l11-8 4-12q-5-8-4-18 1-14 13-19 17-5 24 10l1 9 6 8-6 3 1 5-6 3q-3 10-12 11l-3 7 12 4 13 13 8 3z')+path('M47 58q-13-1-14-12 2-5-1-9 1-7 3-9-3-9 5-13 0-9 11-11 14-5 23 5l5 13q-7-2-12 0l-8 6q-5 12-10 15l3 10z','terra')+lines('M38 24q11-16 31-15M37 30q15-15 34-16M39 35q11-15 30-17m-28 22q9-13 19-17m-18 22q8-7 11-14m8-3 11-2m-12 7q7-5 13 0-6 4-11 2zm6-1 1 2m10-2 4 6-5 1m-6 7 6-1m-15 8 7-2M51 61q3 10 14 16M43 63q4 12 15 19m-21-15q4 12 12 16m-24-8 8 7m27-17 12 12m-53 6q32 4 58 1')+oval(52,47,2.7,2.7,'#ddb275')+path('m52 51 2 7-5 2zM30 21q-1-12 8-13 1 6-3 10 1-11 13-14 0 7-8 12 6-8 17-8-5 7-16 10z','ochre')+path('M12 86q0-14 5-20 3 9 0 14l9-6q-4 8-14 12zm61-4q12-16 18-17-4 10-13 16z','ochre'),
    sickle: base+path('m33 85 19-37 7 4-20 37z','terra')+path('M51 51Q85 40 69 16 61 6 44 8q18 3 19 16 2 10-19 18z','ochre')+lines('m55 47q21-11 14-26m-29 49 6 3m-9 2 6 3m-8 2 6 3'),
    sky: path('M5 84q22-25 41-21l11-12 13 10 22 21z','terra')+lines('m16 79 22-10 10 1 9-11')+path('m48 18 3 9 9 3-9 3-3 9-3-9-10-3 10-3z','ochre')+path('m74 7 2 6 6 2-6 2-2 6-2-6-6-2 6-2z','ochre'),
    wheat:'<g transform="rotate(-15 50 90)">'+stalk+'</g><g transform="translate(12 4) rotate(11 50 90)">'+stalk+'</g>'+stalk,
    oracle:seal('fate'),
    throne: path('m23 94 3-36-9-44 8-4 15 47 37-1 6 8-4 29-5 2-2-28-36 2-7 26z','terra')+path('m24 14 7-6 14 42 23 1 2 8H36z')+lines('m24 18 9 35 5 8 40-1m-48 6-3 21m49-20 1 18m-42-47 6 17')+path('m35 27-3-14 9 7 7-14 6 13 10-7-4 15z','ochre'),
    cave:path('M1 93 8 65 22 48l7-18 14-13 30 5 15 24 9 43z','terra')+path('m23 89 8-33 16-15 17 3 13 21 5 23z')+lines('m12 68 12-15 8-18 10-9m-5 12 9-7 9-2m16 4 11 19m-4 6 9 17m-67 2 5-13m12 17 4-21 9-8'),
    looseStone:base+path('m18 79 8-23 21-12 17 3 18 19-1 14-38 8z','terra')+path('m23 70 13-16 12-5 14 3-7 10z','ochre')+lines('m66 58 10 12-12 5m-30 5 23-6'),
    boltSeal:seal('bolt'),shadeSeal:seal('bident'),
    tideSeal:path('M1 88q7-17 15-13-1-32 28-34-18 13 1 23 18 7 22-10-1-15-13-17 24-10 32 10 6 17-10 30 14 0 21-12l-7 22z','water')+lines('M9 83q14-13 24-3 10 7 21-5m7 1q24-8 23-26m-52 2q-7 14 5 19'),
    hands:base+Array.from({length:9},(_,i)=>'<g transform="rotate('+((i-4)*13)+' 50 89) translate(0 '+(i%2*8)+')">'+path('m44 86-1-43-5-8q-2-4 1-5l6 6-4-16q0-3 3-2l4 12-1-19q1-3 3 0l2 18 2-18q2-3 3 0v20l4-12q2-2 3 1l-4 21-6 9 3 37z','terra')+lines('m47 42 5-4 3-1m-6 17 1 18')+'</g>').join(''),
    lots:base+path('m23 51 5 28 11 6-2 4h25l-2-5 11-6 7-28z','terra')+path('m19 50q30-9 62 0v4q-29 8-62-1z')+lines('m30 59q21 6 40-1m-36 8 6 6 6-5 7 6 7-6m-22 12q11 4 22-1')+path('m32 43-3-13 11-2 3 13zm14 1 2-20 10 1-2 18zm15 0 5-15 10 3-5 15z','ochre'),
    gate:path('M5 98V16L20 6h60l15 10v82H82V25H18v73z','terra')+path('M20 26h29v70H20zm33 0h28v70H53z')+lines('M9 95V19l12-8h57l12 8v76M22 33h24v54H22zm34 0h21v54H56zM27 39v42m7-42v42m7-42v42m20-42v42m7-42v42m5-42v42')+oval(45,63,2.3,3,'#efba6b')+oval(56,63,2.3,3,'#efba6b')
  };
  const svg = inner => '<svg class="prop-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'+inner+'</svg>';
  window.CronusProps = Object.fromEntries(Object.entries(shapes).map(([k,v])=>[k,svg(v)]));
})();
