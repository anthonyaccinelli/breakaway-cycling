/** FTMS Indoor Bike Control Point (0x2AD9).
 * Writes are serialized; the trainer must acknowledge each opcode (0x80).
 * Timeout/rejection disables further resistance writes until a new pairing.
 */
export const FTMS_SERVICE=0x1826,FTMS_BIKE_DATA=0x2ad2,FTMS_CONTROL_POINT=0x2ad9;
export type ControlWriter={
  writeValue?:(data:Uint8Array)=>Promise<unknown>;
  writeValueWithResponse?:(data:Uint8Array)=>Promise<unknown>;
};
export function simulationPacket(gradePercent:number,crr=.004):Uint8Array{
  const g=Math.max(-12,Math.min(12,Number.isFinite(gradePercent)?gradePercent:0));
  const b=new ArrayBuffer(7),v=new DataView(b);
  v.setUint8(0,0x11);v.setInt16(1,0,true);v.setInt16(3,Math.round(g*100),true);
  v.setUint8(5,Math.round(Math.max(0,Math.min(.0255,crr))*10000));
  v.setUint8(6,51);
  return new Uint8Array(b);
}
export function targetPowerPacket(watts:number):Uint8Array{
  const w=Math.round(Math.max(30,Math.min(1000,Number.isFinite(watts)?watts:30)));
  return new Uint8Array([0x05,w&255,(w>>>8)&255]);
}
export function slewGradient(current:number,next:number,dtSeconds:number,maxPercentPerSecond=2):number{
  if(!Number.isFinite(current))return next;
  const limit=Math.max(0,Math.min(4,dtSeconds))*maxPercentPerSecond;
  return current+Math.max(-limit,Math.min(limit,next-current));
}
export class FtmsController{
  private pending:{opcode:number;resolve:(data:DataView)=>void}|null=null;
  private chain:Promise<unknown>=Promise.resolve();
  private active=true;
  granted=false;
  lastError='';
  constructor(private writer:ControlWriter,private timeoutMs=3000){}
  receive(data:DataView){
    if(this.active&&data.byteLength>=3&&data.getUint8(0)===0x80&&this.pending?.opcode===data.getUint8(1))this.pending.resolve(data);
  }
  disconnect(){
    this.active=false;this.granted=false;this.pending=null;
  }
  private enqueue(bytes:Uint8Array):Promise<boolean>{
    const run=async()=>{
      if(!this.active)return false;
      let timer:ReturnType<typeof setTimeout>|undefined;
      try{
        const result=new Promise<DataView>((resolve,reject)=>{
          this.pending={opcode:bytes[0],resolve};
          timer=setTimeout(()=>reject(Error('FTMS acknowledgement timeout')),this.timeoutMs);
        });
        if(this.writer.writeValueWithResponse)await this.writer.writeValueWithResponse(bytes);
        else if(this.writer.writeValue)await this.writer.writeValue(bytes);
        else throw Error('FTMS characteristic is not writable');
        const response=await result;
        if(response.getUint8(1)!==bytes[0]||response.getUint8(2)!==0x01)
          throw Error('FTMS rejected opcode '+bytes[0]+' (response '+response.getUint8(2)+')');
        return true;
      }catch(error){
        this.lastError=String(error);
        // Do not issue more commands after an ambiguous response or timeout.
        this.active=false;this.granted=false;
        return false;
      }finally{
        if(timer!==undefined)clearTimeout(timer);
        this.pending=null;
      }
    };
    const response=this.chain.then(run,run);
    this.chain=response.then(()=>undefined,()=>undefined);
    return response;
  }
  async requestControl(){
    this.granted=await this.enqueue(new Uint8Array([0x00]));
    return this.granted;
  }
  async setSimulation(grade:number,crr=.004){
    return this.granted&&this.enqueue(simulationPacket(grade,crr));
  }
  async setPower(watts:number){
    return this.granted&&this.enqueue(targetPowerPacket(watts));
  }
}
