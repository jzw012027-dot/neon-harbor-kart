// Harbor loop: segments with curve and hill, item rows, boost pads, shortcut dock.
export const SEG_LEN=200, RUMBLE=3, ROAD_W=2100, LANES=3;
export function buildTrack(){const s=[];const add=(n,c,h)=>{for(let i=0;i<n;i++)s.push({curve:c,y:h*(i/n),sprites:[],items:[],boost:false})};
add(25,0,0);add(35,2,600);add(30,-3,-400);add(20,0,900);add(40,4,-900);add(25,-2,0);add(35,5,700);add(30,-4,-700);add(25,0,0);add(30,3,500);add(35,-5,-500);add(30,0,0);
let y=0;for(const seg of s){y+=seg.y;seg.worldY=y}
for(let i=0;i<s.length;i+=18){for(const x of[-0.55,0,0.55])s[i].items.push({x,taken:false})}
for(const i of[70,150,245])if(s[i])s[i].boost=true;
for(let i=0;i<s.length;i+=4){s[i].sprites.push({x:-2.6,kind:i%12?'lamp':'sign'});s[i].sprites.push({x:2.6,kind:i%16?'tree':'crate'})}
return s}
export const wrap=(z,len)=>((z%len)+len)%len;
