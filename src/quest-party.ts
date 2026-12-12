/// <reference types="vite/client" />
// Pedalborne parties (Dec 12): the app carries the game's party messages over Supabase
// Realtime (presence for who's in, broadcast for the rest). Without Supabase settings (local
// builds) the same party works between tabs on one computer over BroadcastChannel.
import type {SupabaseClient} from '@supabase/supabase-js';
import {createPartyHub, supabaseChannelOpener, broadcastChannelOpener} from '../cycle-quest/party-transport.js';

type ClientFactory=(url:string,key:string,options?:any)=>SupabaseClient;
export function createQuestParty(createClient:ClientFactory,toGame:(msg:Record<string,unknown>)=>void){
 const url=import.meta.env.VITE_SUPABASE_URL as string|undefined;
 const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string|undefined;
 let client:SupabaseClient|null=null;
 const opener=url&&key
  ?(name:string,handlers:any)=>supabaseChannelOpener(client||=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}))(name,handlers)
  :broadcastChannelOpener();
 const hub=createPartyHub(opener,msg=>toGame({type:'party',...msg}));
 window.addEventListener('pagehide',()=>hub.close());
 return hub;
}
