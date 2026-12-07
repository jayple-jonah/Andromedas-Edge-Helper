/* AE launch motion adapter: authored moves only; no new rule state. */
export function compileLaunch(B,a,positions,pieces,plan){
 const assets=[],actors=[],tracks=[];
 for(const [id,[name,w,h,home]] of Object.entries(pieces)){
  const at=positions[a.start?.[id]||home];if(!at)throw Error("missing home "+id);
  assets.push({id,variants:[{px:256,url:"logical:"+name}]});
  actors.push({id,asset:id,x:at[0],y:at[1],w,h,opacity:a.show.includes(id)?1:0});
 }
 for(const [id,dest,start,end] of a.moves){const at=positions[dest];if(!at)throw Error("missing destination");tracks.push({target:id,start,end,to:{x:at[0],y:at[1]}})}
 return B.compile({schema:1,bounds:{x:0,y:0,w:420,h:580},camera:{x:210,y:290,zoom:1},duration:plan.end,assets,pieces:actors,tracks,events:[],captions:[{at:0,text:a.copy}],initialState:{example:a.id,rule:a.rule}});
}
