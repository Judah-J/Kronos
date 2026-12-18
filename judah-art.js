// The whole silhouette is seated, including in the dialogue puppet.
export function sitter(stage=false){
 const curls=Array.from({length:12},(_,i)=>'<circle cx="'+(73+20*Math.cos(i*.31+3))+'" cy="'+(65+17*Math.sin(i*.31+3))+'" r="5.2"/>').join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="510" height="630" viewBox="0 0 204 252" fill="#241c1a" stroke="#dca56c" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
 <g transform="translate(-12 36) scale(1.04 .86)">
 <path d="M72 181L135 147Q144 141 150 154L166 204L187 212Q193 219 185 221L157 220L137 175L99 216Z"/>
 <path d="M62 108Q39 125 31 167L14 207L6 215L32 215L58 182L84 125Z"/>
 <path fill="#365c5a" d="M46 105L72 90L99 111L91 163Q91 178 108 192L94 224L37 220Q26 208 36 175Z"/>
 <path d="M47 181L83 160L123 135Q136 131 140 150L145 209L169 220Q175 228 162 229L128 226L120 167L92 215L73 226L44 218Z"/>
 <path d="M35 165L75 168L93 156L115 140L130 168L101 222Q80 229 40 221Q24 214 35 165Z" fill="#315451"/>
 <path fill="none" d="M39 182Q74 187 114 147M37 193Q76 202 120 151M42 204Q83 218 123 157M58 216Q95 220 127 162M53 119L46 154L67 165M67 123L60 148L83 162M128 213L144 205M130 219L148 210M135 210L141 219M158 213L168 208"/>
 <g class="head">
 <path d="M57 104L63 83Q45 63 61 48Q92 32 98 68L108 80L102 83L102 89L97 97L86 97L80 112Z"/>
 <path d="M52 92Q42 63 52 53Q74 28 96 54L96 64Q82 56 76 74L69 71L64 88Z"/>${curls}
 <path fill="none" d="M86 71L96 70M86 76Q91 71 96 76Q90 80 86 76M93 76l-1 1M99 80l3 1M76 75q-7-9-6 2l5 7M77 86q2 11 17 15"/>
 <path class="mouth" d="M96 88L103 87"/>
 </g>
 <path d="M46 105L57 101Q67 110 84 109L93 120L82 122L67 117L54 117Z" fill="#b15b32"/>
 <path fill="none" d="M51 110L58 108L60 112L56 113M66 111L74 115L77 112M40 210L45 218L52 211L58 219L65 213L71 221L78 214L85 220L91 213"/>
 <path d="M62 130Q59 111 73 112L86 120L107 152L142 134L151 136L164 130L159 139L144 146L108 169Q99 173 92 166Z"/>
 <path fill="none" d="M94 145L102 158M136 137L141 146M132 140L138 148M151 139L160 135M145 137L154 129"/>
 <path d="M131 139Q146 119 152 108Q149 126 131 139M145 120Q138 104 145 99Q149 111 145 120M148 115Q158 101 166 106Q163 113 148 115" fill="#819052"/>
 </g></svg>`;
 return stage?svg:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

export function oliveTree(){
 const colors=['#394631','#4f5831','#606d3d','#697743','#82833f','#909051'];
 let leaves='',seed=1119;
 function draw(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
 const path=(d,c,w=2,stroke='#432e24')=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 for(const [x,y,k] of [[45,112,.7],[98,91,.93],[158,61,1.13],[234,82,.98],[299,112,.74],[273,64,.64],[87,54,.48],[188,103,.8]]){
   let cluster='';
   for(let i=0;i<128;i++){
     const a=draw()*6.28,r=Math.sqrt(draw()),xx=Math.cos(a)*69*r,yy=Math.sin(a)*41*r;
     const angle=xx*.85+120*draw()-60;
     const color=colors[Math.floor(draw()*3+(1-yy/42)*1.47)];
     cluster+='<g transform="translate('+xx+' '+yy+') rotate('+angle+')">'+path('M0 11Q-10-5 0-14Q9-1 0 11',color,.73,'#353725')+path('M0 9L-1 -8','none',.77,'#c9ac69')+'</g>';
     if(i%14===0)cluster+='<ellipse cx="'+xx+'" cy="'+(yy+9)+'" rx="3" ry="5" fill="#291f24" stroke="#c49453"/>';
   }
   leaves+='<g transform="translate('+x+' '+y+') scale('+k+')">'+cluster+'</g>';
 }
 const trunk=path('M67 291Q135 274 123 239L113 193Q71 187 45 129L60 125Q75 163 121 161L135 91L147 91L140 146Q174 146 191 84L206 79L198 117Q247 129 299 92L288 118Q259 147 194 142Q142 175 155 207Q178 222 158 252Q149 275 209 294L155 289L127 300L113 290Z','#62402a',4)
  +path('M85 289Q142 275 131 233L125 173Q71 176 53 130M119 287Q149 266 141 228Q122 171 187 135L196 100M138 291Q168 271 148 228M139 158Q175 151 187 124M196 134Q248 142 274 118M123 265L103 282','none',2,'#cd8e57');
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1020" height="921" viewBox="0 0 340 307">'+trunk+leaves+'</svg>');
}
