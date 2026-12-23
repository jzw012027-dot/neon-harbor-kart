// Eight distinct racers: player plus seven AI with rubber-band comeback pace.
export const RACERS=[['YOU','#ff4757'],['MIRA','#ffa502'],['JUNO','#2ed573'],['KAI','#1e90ff'],['NOVA','#eccc68'],['PIKE','#ff6b81'],['ORCA','#70a1ff'],['FERN','#7bed9f']];
export function makeKarts(){return RACERS.map((r,i)=>({name:r[0],color:r[1],x:(i%2?0.45:-0.45),z:-i*900,speed:0,lap:1,finished:0,spin:0,item:null,skill:0.86+((i*37)%10)/70,phase:i*1.7}))}
export function rankOf(karts){return [...karts].sort((a,b)=>(b.lap*1e9+b.z)-(a.lap*1e9+a.z))}
