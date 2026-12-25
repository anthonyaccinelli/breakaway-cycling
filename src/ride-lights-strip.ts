// DayBetter LED strips over Bluetooth (owner, Dec 25). Worked out on the owner's P04F strip.
// Service E0xx, write A0xx, notify F0xx, where xx is the model. Every message is
// A0, command, payload length + 3, payload, CRC-16/MODBUS (low byte first); answers start with A1.
// After connecting, the strip ignores everything until its two-byte challenge is answered.
export type Strip={name:string;id:string;color(rgb:readonly number[]):Promise<void>;power(on:boolean):Promise<void>;connected():boolean;close():void};
const HELLO=[0x43,0x43,0x48,0x49,0x50],KEY=[0x24,0x4C];
export function lightFrame(command:number,payload:readonly number[]):Uint8Array{
 const b=[0xA0,command,payload.length+3,...payload];let c=0xFFFF;
 for(const x of b){c^=x;for(let i=0;i<8;i++)c=c&1?(c>>1)^0xA001:c>>1;}
 return new Uint8Array([...b,c&255,c>>8]);
}
export const unlockReply=(a:number,b:number)=>lightFrame(0x01,[...HELLO,a^KEY[0],b^KEY[1]]);
export const STRIP_SERVICES=Array.from({length:256},(_,n)=>0xE000+n);
export const stripRequest=()=>({filters:[{namePrefix:'P0'},{namePrefix:'DayBetter'},{namePrefix:'Daybetter'}],optionalServices:STRIP_SERVICES});

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function openStrip(device:any,lost:()=>void,wait=1500):Promise<Strip>{
 const server=await device.gatt.connect();
 try{
  let write:any=null,notify:any=null;
  for(const s of await server.getPrimaryServices()){
   const m=String(s.uuid).match(/^0000e0(..)-/);if(!m)continue;
   const chars=await s.getCharacteristics(),find=(kind:string)=>chars.find((c:any)=>String(c.uuid).startsWith('0000'+kind+m[1]+'-'));
   write=find('a0');notify=find('f0');
  }
  if(!write||!notify)throw Error('That is not a light strip Spokebound knows how to use.');
  let waiting:{command:number;done:(b:Uint8Array|null)=>void}|null=null;
  notify.addEventListener('characteristicvaluechanged',(e:any)=>{const v=e.target.value,b=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);if(waiting&&b[1]===waiting.command)waiting.done(b);});
  await notify.startNotifications();
  const put=(f:Uint8Array)=>write.properties?.writeWithoutResponse?write.writeValueWithoutResponse(f):write.writeValueWithResponse(f);
  const ask=async(command:number,f:Uint8Array)=>{
   let timer:ReturnType<typeof setTimeout>|undefined;
   const answer=new Promise<Uint8Array|null>(r=>{waiting={command,done:r};timer=setTimeout(()=>r(null),wait);});
   await put(f);const b=await answer;clearTimeout(timer);waiting=null;return b;
  };
  const challenge=await ask(0x00,lightFrame(0x00,HELLO));
  if(challenge&&challenge.length>=10)await ask(0x01,unlockReply(challenge[8],challenge[9]));
  if(!await ask(0x11,lightFrame(0x11,[1])))throw Error('The strip connected but did not answer. Close the DayBetter app and try again.');
  await ask(0x13,lightFrame(0x13,[100]));
  device.addEventListener('gattserverdisconnected',lost,{once:true});
  return {name:device.name||'Light strip',id:device.id,connected:()=>!!device.gatt.connected,
   color:rgb=>put(lightFrame(0x15,rgb.slice(0,3))),power:on=>put(lightFrame(0x11,[on?1:0])),
   close(){device.removeEventListener('gattserverdisconnected',lost);device.gatt.disconnect();}};
 }catch(error){try{device.gatt.disconnect();}catch{}throw error;}
}
