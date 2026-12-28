/** The part of zwift-controllers.js the site uses. It is a plain script: import it, then read window.ZwiftClick. */
export type ClickPress={plus:boolean;minus:boolean};
export type ClickButtons=Record<'shiftUp'|'shiftDown'|'up'|'down'|'left'|'right'|'a'|'b'|'y'|'z',boolean>;
export type ClickInfo={id:string;name:string;model:'unknown'|'click-v1'|'click-v2'|'play';connected:boolean;locked:boolean;battery:number|null};
export type ClickOptions={onState(state:ClickPress,buttons:ClickButtons):void;onChange?(devices:ClickInfo[]):void;onPacket?(info:ClickInfo,hex:string):void;log?(text:string):void};
/** follows: true when the home page owns the controllers and this only listens. */
export type ClickHub={follows?:boolean;devices():ClickInfo[];readonly connectedCount:number;readonly ready:boolean;readonly missingV2Half:boolean;pair():Promise<unknown>;
 add(device:unknown):Promise<void>;has(id:string):boolean;ids():string[];removeAll():void};
export type ZwiftClickApi={createHub(options:ClickOptions):ClickHub;ZwiftClickHub:new(options:ClickOptions)=>ClickHub;share(hub:ClickHub,pair:()=>Promise<unknown>):void;
 describeHub(devices:ClickInfo[]):string;ZWIFT_REQUEST_FILTERS:unknown[];ZWIFT_OPTIONAL_SERVICES:unknown[]};
