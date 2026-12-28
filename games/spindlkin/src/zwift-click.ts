/** Original Zwift Click V1/BC1, RC1 notification 0x37.
 * The rides read every Zwift controller, this one included, with zwift-controllers.js.
 */
export const CLICK_SERVICE='00000001-19ca-4651-86e5-fa29dcdd09d1';
export const CLICK_NOTIFY='00000002-19ca-4651-86e5-fa29dcdd09d1';
export const CLICK_WRITE='00000003-19ca-4651-86e5-fa29dcdd09d1';
export type ClickState={plus:boolean;minus:boolean};
export function decodeClickState(bytes:Uint8Array):ClickState|null{
 if(bytes.length<2||bytes[0]!==0x37)return null;
 const fields=new Map<number,number>();let i=1;
 function varint(){
  let value=0,shift=0;
  for(let n=0;n<5;n++){if(i>=bytes.length)return null;const b=bytes[i++];value+=(b&127)*2**shift;if(!(b&128))return value;shift+=7;}
  return null;
 }
 while(i<bytes.length){
  const tag=varint();if(tag===null)return null;
  const field=Math.floor(tag/8),wire=tag&7;
  if(wire===0){const value=varint();if(value===null)return null;fields.set(field,value);}
  else if(wire===2){const length=varint();if(length===null||i+length>bytes.length)return null;i+=length;}
  else return null;
 }
 if(!fields.has(1)||!fields.has(2))return null;
 return {plus:fields.get(1)===0,minus:fields.get(2)===0};
}
export function pressedGearChanges(previous:ClickState,current:ClickState){
 return {up:current.plus&&!previous.plus,down:current.minus&&!previous.minus};
}
