export interface Transform { x: number; y: number; rotationRad: number; scaleX: number; scaleY: number }
export interface Bone { id: string; name: string; parentId: string | null; length: number; setup: Transform }
export interface PngAsset { id: string; name: string; dataUrl: string; width: number; height: number }
export interface Attachment { id: string; name: string; assetId: string; boneId: string; local: Transform }
export type TrackProperty = 'x' | 'y' | 'rotationRad';
export interface Keyframe { time: number; value: number; interpolation: 'step' | 'linear' }
export interface Track { boneId: string; property: TrackProperty; keys: Keyframe[] }
export interface Clip { id: string; name: string; duration: number; tracks: Track[] }
export interface Project { format: 'boneflow'; version: '0.1.0'; id: string; name: string; canvas: { width: number; height: number }; asset: { name: string; dataUrl: string } | null; bones: Bone[]; assets: PngAsset[]; attachments: Attachment[]; clips: Clip[] }
export type Matrix = [number, number, number, number, number, number];
export const identity = (): Matrix => [1, 0, 0, 1, 0, 0];
export const defaultTransform = (): Transform => ({ x: 0, y: 0, rotationRad: 0, scaleX: 1, scaleY: 1 });
export function compose(t: Transform): Matrix {
  const c = Math.cos(t.rotationRad), s = Math.sin(t.rotationRad);
  return [c * t.scaleX, s * t.scaleX, -s * t.scaleY, c * t.scaleY, t.x, t.y];
}
export function multiply(a: Matrix, b: Matrix): Matrix {
  return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
}
export function inverse(m: Matrix): Matrix {
  const det=m[0]*m[3]-m[1]*m[2]; if (!Number.isFinite(det)||Math.abs(det)<1e-12) throw new Error('Transformação singular');
  return [m[3]/det,-m[1]/det,-m[2]/det,m[0]/det,(m[2]*m[5]-m[3]*m[4])/det,(m[1]*m[4]-m[0]*m[5])/det];
}
export function topologicalBones(bones: Bone[]): Bone[] {
  const byId=new Map(bones.map(b=>[b.id,b])); if(byId.size!==bones.length) throw new Error('IDs de bone duplicados');
  const state=new Map<string,number>(), out:Bone[]=[];
  const visit=(b:Bone):void=>{const s=state.get(b.id)??0;if(s===1)throw new Error('Ciclo na hierarquia');if(s===2)return;state.set(b.id,1);if(b.parentId){const p=byId.get(b.parentId);if(!p)throw new Error(`Pai ausente: ${b.parentId}`);visit(p);}state.set(b.id,2);out.push(b);};
  bones.forEach(visit); return out;
}
export function forwardKinematics(bones: Bone[], localOverrides: Map<string, Transform> = new Map()): Map<string,Matrix> {
  const world=new Map<string,Matrix>(); for(const b of topologicalBones(bones)){const localT=localOverrides.get(b.id)??b.setup;if(localT.scaleX===0||localT.scaleY===0)throw new Error('Escala zero não é permitida');const local=compose(localT);world.set(b.id,b.parentId?multiply(world.get(b.parentId)!,local):local);} return world;
}
export function evaluateTrack(track: Track, time: number): number {
  if (!Number.isFinite(time) || track.keys.length === 0) throw new Error('Track inválido');
  const keys = [...track.keys].sort((a,b)=>a.time-b.time);
  if (time <= keys[0]!.time) return keys[0]!.value;
  const last=keys[keys.length-1]!; if(time>=last.time)return last.value;
  for(let i=0;i<keys.length-1;i++){const a=keys[i]!,b=keys[i+1]!;if(time<=b.time){if(a.interpolation==='step')return a.value;const u=(time-a.time)/(b.time-a.time);return a.value+(b.value-a.value)*u;}}
  return last.value;
}
export function evaluateClip(clip: Clip, time: number): Map<string,Transform> {
  const t=Math.max(0,Math.min(clip.duration,time)), result=new Map<string,Transform>();
  for(const track of clip.tracks){const transform=result.get(track.boneId)??defaultTransform();transform[track.property]=evaluateTrack(track,t);result.set(track.boneId,transform);}return result;
}
export function makeProject(name='Untitled'): Project { return {format:'boneflow',version:'0.1.0',id:crypto.randomUUID(),name,canvas:{width:1024,height:1024},asset:null,bones:[],assets:[],attachments:[],clips:[]}; }
function isRecord(value: unknown): value is Record<string, unknown> { return !!value && typeof value==='object'&&!Array.isArray(value); }
function validateTransform(value: unknown): value is Transform { return isRecord(value)&&['x','y','rotationRad','scaleX','scaleY'].every(k=>typeof value[k]==='number'&&Number.isFinite(value[k])); }
export function validateProject(value: unknown): Project {
  if(!isRecord(value))throw new Error('Projeto inválido');const o=value;
  if(o.format!=='boneflow'||o.version!=='0.1.0')throw new Error('Versão de projeto não suportada');
  const allowed=['format','version','id','name','canvas','asset','bones','assets','attachments','clips'];for(const k of Object.keys(o))if(!allowed.includes(k))throw new Error(`Campo ainda não suportado: ${k}`);
  if(typeof o.id!=='string'||typeof o.name!=='string'||!Array.isArray(o.bones)||!isRecord(o.canvas))throw new Error('Projeto inválido');
  const p=o as unknown as Project;if(!Number.isInteger(p.canvas.width)||!Number.isInteger(p.canvas.height)||p.canvas.width<1||p.canvas.height<1)throw new Error('Canvas inválido');
  for(const b of p.bones){if(!b.id||!b.name||!Number.isFinite(b.length)||b.length<0||!validateTransform(b.setup))throw new Error('Bone inválido');}
  const ids=new Set<string>();for(const a of p.assets??[]){if(!a.id||ids.has(a.id)||!a.dataUrl.startsWith('data:image/png;base64,')||!Number.isInteger(a.width)||!Number.isInteger(a.height)||a.width<1||a.height>4096||a.width>4096)throw new Error('Asset PNG inválido');ids.add(a.id);}
  const boneIds=new Set(p.bones.map(b=>b.id));const attachmentIds=new Set<string>();for(const a of p.attachments??[]){if(!a.id||attachmentIds.has(a.id)||!boneIds.has(a.boneId)||!ids.has(a.assetId)||!validateTransform(a.local))throw new Error('Vínculo de attachment inválido');attachmentIds.add(a.id);}
  const clipIds=new Set<string>();for(const c of p.clips??[]){if(!c.id||clipIds.has(c.id)||!Number.isFinite(c.duration)||c.duration<=0)throw new Error('Clip inválido');clipIds.add(c.id);const tracks=new Set<string>();for(const tr of c.tracks){const key=`${tr.boneId}:${tr.property}`;if(!boneIds.has(tr.boneId)||!['x','y','rotationRad'].includes(tr.property)||tracks.has(key)||tr.keys.length===0)throw new Error('Track inválido');tracks.add(key);const times=new Set<number>();for(const k of tr.keys){if(!Number.isFinite(k.time)||k.time<0||k.time>c.duration||!Number.isFinite(k.value)||!['step','linear'].includes(k.interpolation)||times.has(k.time))throw new Error('Keyframe inválido');times.add(k.time);}}}
  topologicalBones(p.bones);return p;
}
