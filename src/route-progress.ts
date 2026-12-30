/**
 * Where the rider got to on each catalogue route, so the next ride can carry on.
 * Kept in this browser, by catalogue route id.
 */
export type RouteProgress={meters:number;total:number;savedAt:number;finishedAt?:number};
type Store={getItem(k:string):string|null;setItem(k:string,v:string):void};

const KEY='spokebound-route-progress-v1';
const FINISH_MARGIN=50; // meters from the end that count as finished
const MIN_TO_KEEP=160;  // less than about 0.1 mi isn't worth offering

function read(store:Store):Record<string,RouteProgress>{
 try{const v=JSON.parse(store.getItem(KEY)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}
}
function write(store:Store,all:Record<string,RouteProgress>){try{store.setItem(KEY,JSON.stringify(all));}catch{/* storage full or blocked: progress just isn't kept */}}
const local=():Store|null=>{try{return localStorage;}catch{return null;}};

export function routeProgress(id:string,store:Store|null=local()):RouteProgress|null{
 if(!store)return null;
 const p=read(store)[id];
 return p&&Number.isFinite(p.meters)&&Number.isFinite(p.total)&&p.total>0?p:null;
}

/** A ride on the route got this far. Reaching the end marks the route finished and clears the position. */
export function saveRouteProgress(id:string,meters:number,total:number,store:Store|null=local(),now=Date.now()){
 if(!store||!(total>0)||!Number.isFinite(meters))return;
 const all=read(store),before=all[id];
 if(meters>=total-FINISH_MARGIN)all[id]={meters:0,total,savedAt:now,finishedAt:now};
 else if(meters>=MIN_TO_KEEP)all[id]={meters,total,savedAt:now,...(before?.finishedAt?{finishedAt:before.finishedAt}:{})};
 else return;
 write(store,all);
}

export function clearRouteProgress(id:string,store:Store|null=local()){
 if(!store)return;
 const all=read(store),p=all[id];if(!p)return;
 if(p.finishedAt)all[id]={meters:0,total:p.total,savedAt:Date.now(),finishedAt:p.finishedAt};else delete all[id];
 write(store,all);
}

/** A position worth continuing from: part-way, not finished. */
export function resumableMeters(p:RouteProgress|null){return p&&p.meters>=MIN_TO_KEEP&&p.meters<p.total-FINISH_MARGIN?p.meters:0;}
