export type CornerRide={watts?:number|null;heartRate?:number|null;grade?:number|null;gear?:number|null;cadence?:number|null;wattsState?:''|'good'|'low'|'high';seconds:number;meters:number;metersLeft:number|null;ascentFeet:number};
export const CORNER_HUD_CSS:string;
export const CORNER_REACH:number;
export function cornerReadouts(ride:Partial<CornerRide>):{value:string;label:string;state?:string}[];
export function cornerDistance(metersRidden:number,metersLeft:number|null):string;
export function createCornerHud(host:HTMLElement):{el:HTMLElement;map:HTMLElement;canvas:HTMLCanvasElement;update(ride:CornerRide):void};
export function drawCornerRoute(canvas:HTMLCanvasElement,road:{elevation(m:number):number;color(m:number,grade:number):string},view:{start:number;end:number;rider:number;zoomed?:boolean;label?:string}):number;
export function drawCornerWorkout(canvas:HTMLCanvasElement,view:{segments:{minutes:number;low:number;high:number;color:string}[];progress?:number;index?:number;label?:string}):void;
