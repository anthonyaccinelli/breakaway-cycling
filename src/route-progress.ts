/**
 * Where the rider got to on each catalogue route, so the next ride can carry on,
 * and how each finished route was finished. Kept in this browser, by route id.
 */
export type RouteProgress={
 meters:number;total:number;savedAt:number;finishedAt?:number;
 /** Active seconds and rides behind the current save point. */
 seconds?:number;rides?:number;
 /** 'one': finished in a single ride (gold). 'several': over more than one (blue). Gold, once earned, stays. */
 finishedHow?:'one'|'several';
 /** Fastest time to finish in a single ride, in seconds. */
 best?:number;
};
export type RouteFinish={oneGo:boolean;seconds:number;rides:number;best:number|null;newBest:boolean;finishedHow:'one'|'several'};
type Store={getItem(k:string):string|null;setItem(k:string,v:string):void};

const KEY='spokebound-route-progress-v1';
const FINISH_MARGIN=50; // meters from the end that count as finished
const MIN_TO_KEEP=160;  // less than about 0.1 mi isn't worth offering

function read(store:Store):Record<string,RouteProgress>{
 try{const v=JSON.parse(store.getItem(KEY)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}
}
function write(store:Store,all:Record<string,RouteProgress>){try{store.setItem(KEY,JSON.stringify(all));}catch{/* storage full or blocked: progress just isn't kept */}}
const local=():Store|null=>{try{return localStorage;}catch{return null;}};
/** What a finished route keeps when its save point is cleared. */
const finishedOnly=(p:RouteProgress,total:number,now:number):RouteProgress=>({meters:0,total,savedAt:now,finishedAt:p.finishedAt,finishedHow:p.finishedHow,...(p.best?{best:p.best}:{})});

export function routeProgress(id:string,store:Store|null=local()):RouteProgress|null{
 if(!store)return null;
 const p=read(store)[id];
 return p&&Number.isFinite(p.meters)&&Number.isFinite(p.total)&&p.total>0?p:null;
}

/**
 * Keep this spot as the save point. `resumed`: the ride started from the existing
 * save point, so its time and ride count carry on; otherwise they start again.
 * A ride that reached the end is recorded with finishRoute instead.
 */
export function saveRouteProgress(id:string,meters:number,total:number,store:Store|null=local(),now=Date.now(),ride:{seconds?:number;resumed?:boolean}={}){
 if(!store||!(total>0)||!Number.isFinite(meters))return;
 if(meters>=total-FINISH_MARGIN){finishRoute(id,total,{seconds:ride.seconds||0,resumed:!!ride.resumed},store,now);return;}
 if(meters<MIN_TO_KEEP)return;
 const all=read(store),before=all[id],carry=ride.resumed&&before&&resumableMeters(before)?before:null;
 all[id]={...(before?.finishedAt?finishedOnly(before,total,now):{}),meters,total,savedAt:now,
  seconds:(carry?.seconds||0)+(ride.seconds||0),rides:(carry?.rides||0)+1};
 write(store,all);
}

/** The ride reached the end. Returns how it was finished, for the climb-complete screen. */
export function finishRoute(id:string,total:number,ride:{seconds:number;resumed:boolean},store:Store|null=local(),now=Date.now()):RouteFinish{
 const all=store?read(store):{},before=all[id],carry=ride.resumed&&before&&resumableMeters(before)?before:null;
 const oneGo=!carry,seconds=(carry?.seconds||0)+ride.seconds,rides=(carry?.rides||0)+1;
 const prevBest=before?.best??null,newBest=oneGo&&ride.seconds>0&&(prevBest===null||ride.seconds<prevBest);
 const best=newBest?ride.seconds:prevBest;
 const finishedHow:'one'|'several'=oneGo||before?.finishedHow==='one'?'one':'several';
 if(store){all[id]={meters:0,total,savedAt:now,finishedAt:now,finishedHow,...(best?{best}:{})};write(store,all);}
 return {oneGo,seconds,rides,best,newBest,finishedHow};
}

export function clearRouteProgress(id:string,store:Store|null=local()){
 if(!store)return;
 const all=read(store),p=all[id];if(!p)return;
 if(p.finishedAt)all[id]=finishedOnly(p,p.total,Date.now());else delete all[id];
 write(store,all);
}

/** A position worth continuing from: part-way, not finished. */
export function resumableMeters(p:RouteProgress|null){return p&&p.meters>=MIN_TO_KEEP&&p.meters<p.total-FINISH_MARGIN?p.meters:0;}
