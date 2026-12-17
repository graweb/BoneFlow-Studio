export interface HostBridge { request(json:string):void; response: { connect(cb:(json:string)=>void):void }; }
declare global { interface Window { qt?: { webChannelTransport: unknown }; QWebChannel?: new(t:unknown,cb:(channel:{objects:Record<string,HostBridge>})=>void)=>void } }
type Reply={id:string;ok:boolean;result?:unknown;error?:{message:string}};
export class BridgeClient {
 private host:HostBridge|null=null;private connection:Promise<void>|null=null;private waiting=new Map<string,{resolve:(v:unknown)=>void;reject:(e:Error)=>void}>();private listeners=new Set<(e:Record<string,unknown>)=>void>();
 connect():Promise<void>{if(this.connection)return this.connection;if(!window.qt||!window.QWebChannel)return Promise.reject(new Error('QWebChannel indisponível'));this.connection=new Promise<void>((resolve,reject)=>{new window.QWebChannel!(window.qt!.webChannelTransport,ch=>{const h=ch.objects.bridge;if(!h){this.connection=null;reject(new Error('Bridge não publicada'));return;}this.host=h;h.response.connect(raw=>{let m:Reply;try{m=JSON.parse(raw) as Reply;}catch{return;}const p=this.waiting.get(m.id);if(!p)return;this.waiting.delete(m.id);if(m.ok){p.resolve(m.result);}else{p.reject(new Error(m.error?.message??'Erro da bridge'));}});resolve();});});return this.connection;}
 request<T>(method:string,params:Record<string,unknown>={}):Promise<T>{if(!this.host)return Promise.reject(new Error('Bridge desconectada'));const id=crypto.randomUUID();return new Promise<T>((resolve,reject)=>{this.waiting.set(id,{resolve:v=>resolve(v as T),reject});this.host!.request(JSON.stringify({protocolVersion:1,id,method,params}));});}
 onEvent(fn:(e:Record<string,unknown>)=>void){this.listeners.add(fn);return()=>this.listeners.delete(fn);}
}
