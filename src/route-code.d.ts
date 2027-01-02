export type RouteGame='classic'|'spindlkin'|'pedalborn';
export type SharedRoute={game:RouteGame;terrain:string;effort:number;mode:'stay'|'journey'|'epic';place:string;endless:boolean;seed:number;miles:number|null;gainFeet:number|null};
export function routeCode(route:{game:RouteGame;terrain:string;seed:number;miles?:number|null;gainFeet?:number|null;endless?:boolean;effort?:number;mode?:string;place?:string}|null):string|null;
export function questRouteCode(route:unknown):string|null;
export function looksLikeRouteCode(text:string):boolean;
export function readRouteCode(text:string,game?:RouteGame):SharedRoute|{error:string};
export function copyText(text:string):Promise<boolean>;
