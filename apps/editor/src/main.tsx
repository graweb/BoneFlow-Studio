import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Viewport } from '../../../packages/renderer-pixi/src/Viewport';
import {
  defaultTransform,
  evaluateClip,
  makeProject,
  validateProject,
  type Attachment,
  type Bone,
  type Clip,
  type Keyframe,
  type Project,
  type Track,
} from '../../../packages/engine/src/index';
import { BridgeClient } from './bridge';
import './style.css';

function App() {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<Viewport | null>(null);
  const bridge = useRef(new BridgeClient());
  const playTimer = useRef<number | null>(null);
  const [project, setProject] = useState<Project>(makeProject());
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedAttachment, setSelectedAttachment] = useState<string | null>(null);
  const [selectedClip, setSelectedClip] = useState<string | null>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('Conectando ao host…');
  const [exportProgress, setExportProgress] = useState<{ current: number; total: number } | null>(null);
  const bone = project.bones.find(item => item.id === selected) ?? null;
  const attachment = project.attachments.find(item => item.id === selectedAttachment) ?? null;
  const clip = project.clips.find(item => item.id === selectedClip) ?? null;
  const overrides = clip ? evaluateClip(clip, time) : new Map();
  const tracks = clip?.tracks ?? [];
  const visibleTimelineDuration = clip ? Math.max(clip.duration, Math.ceil((time + 0.25) * 2) / 2) : 0;
  const ticks = clip ? Array.from({ length: Math.floor(visibleTimelineDuration / 0.5) + 1 }, (_, index) => index * 0.5) : [];

  const save = async () => {
    try {
      await bridge.current.request('project.save', { project: validateProject(project) });
      setStatus('Projeto salvo.');
    } catch (error) {
      setStatus(String(error));
    }
  };

  const open = async () => {
    try {
      const loaded = await bridge.current.request<Project>('project.open');
      const checked = validateProject(loaded);
      setProject(checked);
      setSelected(null);
      setSelectedClip(checked.clips[0]?.id ?? null);
      setTime(0);
      setStatus('Projeto aberto.');
      requestAnimationFrame(() => void view.current?.fitContentsWhenReady(64));
    } catch (error) {
      setStatus(String(error));
    }
  };

  const importPng = async () => {
    try {
      const result = await bridge.current.request<{ assets: Project['assets'] }>('asset.import');
      if (result.assets.length) {
        setProject(current => ({ ...current, assets: [...current.assets, ...result.assets] }));
      }
      setStatus(`${result.assets.length} PNG(s) importado(s). Vincule cada parte a um bone.`);
    } catch (error) {
      setStatus(String(error));
    }
  };

  const updateBone = (update: (item: Bone) => Bone) => {
    setProject(current => ({
      ...current,
      bones: current.bones.map(item => item.id === selected ? update(item) : item),
    }));
  };

  const createBone = () => {
    const item: Bone = {
      id: crypto.randomUUID(),
      name: `Bone ${project.bones.length + 1}`,
      parentId: selected,
      length: 80,
      setup: { ...defaultTransform() },
    };
    setProject(current => ({ ...current, bones: [...current.bones, item] }));
    setSelected(item.id);
  };

  const attach = (assetId: string) => {
    if (!selected) {
      setStatus('Selecione o bone que receberá a parte.');
      return;
    }
    const asset = project.assets.find(item => item.id === assetId);
    if (!asset) return;
    const attachment: Attachment = {
      id: crypto.randomUUID(),
      name: asset.name,
      assetId,
      boneId: selected,
      local: { ...defaultTransform() },
    };
    setProject(current => ({ ...current, attachments: [...current.attachments, attachment] }));
    setSelectedAttachment(attachment.id);
  };

  const addKey = (property: 'x' | 'y' | 'rotationRad') => {
    if (!selected) {
      setStatus('Selecione um bone para inserir key.');
      return;
    }
    let currentClip = clip;
    if (!currentClip) {
      currentClip = {
        id: crypto.randomUUID(),
        name: `Clip ${project.clips.length + 1}`,
        duration: 2,
        tracks: [],
      };
      setProject(current => ({ ...current, clips: [...current.clips, currentClip!] }));
      setSelectedClip(currentClip.id);
    }
    const selectedBone = project.bones.find(item => item.id === selected)!;
    const value = property === 'rotationRad' ? selectedBone.setup.rotationRad : selectedBone.setup[property];
    setProject(current => ({
      ...current,
      clips: current.clips.map(item => item.id !== currentClip!.id ? item : {
        ...item,
        tracks: upsertKey(item.tracks, selected, property, {
          time,
          value,
          interpolation: 'linear',
        }),
      }),
    }));
    setStatus(`Key ${property} em ${time.toFixed(2)} s`);
  };

  const createClip = () => {
    const item: Clip = {
      id: crypto.randomUUID(),
      name: `Clip ${project.clips.length + 1}`,
      duration: 2,
      tracks: [],
    };
    setProject(current => ({ ...current, clips: [...current.clips, item] }));
    setSelectedClip(item.id);
    setTime(0);
  };

  const setClipDuration = (duration: number) => {
    if (!clip || !Number.isFinite(duration) || duration < 0.1 || duration > 600) return;
    const lastKeyTime = Math.max(0, ...clip.tracks.flatMap(track => track.keys.map(key => key.time)));
    if (duration < lastKeyTime) {
      setStatus(`Duração mínima preservando as keys existentes: ${lastKeyTime.toFixed(2)} s.`);
      return;
    }
    setProject(current => ({
      ...current,
      clips: current.clips.map(item => item.id !== clip.id ? item : { ...item, duration }),
    }));
    setTime(current => Math.min(current, duration));
  };

  const exportClip = async () => {
    if (!clip || !view.current) {
      setStatus('Crie ou selecione um clip para exportar.');
      return;
    }
    try {
      const destination = await bridge.current.request<{ directory: string }>('export.choose');
      const frameCount = Math.max(1, Math.ceil(clip.duration * 24));
      setPlaying(false);
      setExportProgress({ current: 0, total: frameCount });
      for (let index = 0; index < frameCount; index++) {
        setExportProgress({ current: index + 1, total: frameCount });
        const frameTime = index / 24;
        view.current.setDocument(
          project.bones,
          project.attachments,
          new Map(project.assets.map(asset => [asset.id, asset.dataUrl])),
          evaluateClip(clip, frameTime),
        );
        const blob = await view.current.exportFrame(project.canvas.width, project.canvas.height);
        await bridge.current.request('export.frame', {
          directory: destination.directory,
          name: `frame-${String(index).padStart(4, '0')}.png`,
          dataUrl: await blobToDataUrl(blob),
        });
        setStatus(`Exportando PNG · ${index + 1}/${frameCount}`);
      }
      setStatus(`${frameCount} frames PNG exportados.`);
    } catch (error) {
      setStatus(String(error));
    } finally {
      setExportProgress(null);
      view.current.setDocument(
        project.bones,
        project.attachments,
        new Map(project.assets.map(asset => [asset.id, asset.dataUrl])),
        overrides,
      );
    }
  };

  useEffect(() => {
    const handleMenu = (event: Event) => {
      const method = (event as CustomEvent<string>).detail;
      if (method === 'asset.import') void importPng();
      else if (method === 'project.save') void save();
      else if (method === 'project.open') void open();
    };
    window.addEventListener('boneflow-menu', handleMenu);
    bridge.current.connect()
      .then(() => setStatus('Host conectado · protocolo 1'))
      .catch(error => setStatus(`Modo navegador: ${String(error)}`));
    return () => window.removeEventListener('boneflow-menu', handleMenu);
  }, []);

  useEffect(() => {
    if (!host.current) return;
    const viewport = new Viewport(host.current, setSelected);
    view.current = viewport;
    viewport.setAttachmentTransformHandler((attachmentId, transform) => {
      setProject(current => ({
        ...current,
        attachments: current.attachments.map(item => item.id === attachmentId ? { ...item, local: transform } : item),
      }));
    });
    viewport.setAttachmentSelectionHandler((attachmentId, boneId) => {
      setSelectedAttachment(attachmentId);
      if (boneId) setSelected(boneId);
    });
    let disposed = false;
    void viewport.init().then(() => {
      if (disposed) {
        viewport.app.destroy(true, { children: true });
        return;
      }
      viewport.setDocument(
        project.bones,
        project.attachments,
        new Map(project.assets.map(asset => [asset.id, asset.dataUrl])),
        overrides,
      );
      if (project.asset || project.attachments.length) {
        void viewport.fitContentsWhenReady();
      }
    });
    return () => {
      disposed = true;
      if (viewport.app.renderer) viewport.app.destroy(true, { children: true });
    };
  }, []);

  useEffect(() => {
    view.current?.setDocument(
      project.bones,
      project.attachments,
      new Map(project.assets.map(asset => [asset.id, asset.dataUrl])),
      overrides,
    );
  }, [project, time, selectedClip]);

  useEffect(() => {
    if (!playing || !clip) return;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setTime(current => {
        const next = current + delta;
        return next >= clip.duration ? next % clip.duration : next;
      });
      playTimer.current = requestAnimationFrame(tick);
    };
    playTimer.current = requestAnimationFrame(tick);
    return () => {
      if (playTimer.current !== null) cancelAnimationFrame(playTimer.current);
    };
  }, [playing, clip?.id, clip?.duration]);

  const scrub = (nextTime: number) => {
    setPlaying(false);
    if (clip && nextTime > clip.duration) {
      setClipDuration(Math.ceil(nextTime * 2) / 2);
    }
    setTime(nextTime);
  };

  return (
    <main className="shell">
      <header className="app-header">
        <div className="brand">BONEFLOW <span>STUDIO</span></div>
        <div className="actions">
          <button onClick={open}>Abrir</button>
          <button onClick={save}>Salvar</button>
          <button className="primary" onClick={importPng}>Importar partes PNG</button>
          <button onClick={() => void exportClip()}>Exportar PNG</button>
        </div>
        <div className="connection">● {status}</div>
      </header>
      <div className="workspace">
        <aside className="panel hierarchy">
          <h2>Hierarchy</h2>
          <div className="section-label">SKELETON</div>
          <button className="add" onClick={createBone}>＋ Criar bone</button>
          <div className="tree">
            {project.bones.map(item => (
              <button
                key={item.id}
                className={`tree-item ${selected === item.id ? 'selected' : ''}`}
                style={{ paddingLeft: item.parentId ? 24 : 12 }}
                onClick={() => {
                  setSelected(item.id);
                  const attached = project.attachments.find(part => part.boneId === item.id);
                  setSelectedAttachment(attached?.id ?? null);
                  view.current?.selectAttachment(attached?.id ?? null);
                }}
              >◉ {item.name}</button>
            ))}
          </div>
          <div className="section-label">PARTS · {project.attachments.length}</div>
          {project.assets.map(asset => (
            <div className="part-row" key={asset.id}>
              <span>{asset.name}</span>
              <button onClick={() => attach(asset.id)}>
                {project.attachments.some(item => item.assetId === asset.id) ? 'Vincular novamente' : 'Vincular ao bone'}
              </button>
            </div>
          ))}
          <div className="asset-block">
            {project.attachments.map(attachment => (
              <button
                key={attachment.id}
                className={`tree-item ${selectedAttachment === attachment.id ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedAttachment(attachment.id);
                  view.current?.selectAttachment(attachment.id);
                  setSelected(attachment.boneId);
                }}
              >
                ▧ {attachment.name} → {project.bones.find(item => item.id === attachment.boneId)?.name}
              </button>
            ))}
          </div>
        </aside>

        <section className="center">
          <div className="viewbar">
            <span>Viewport · attachments rígidos</span>
            <span className="viewport-help">Setas: mover · roda: zoom · botão do meio ou Shift+arraste: pan</span>
          </div>
          <div className="canvas-host" ref={host}>
            <div className="empty-hint">
              {project.assets.length ? 'Partes movem com seus bones; sem deformação de malha.' : 'Importe partes PNG transparentes.'}
            </div>
          </div>
        </section>

        <aside className="panel properties">
          <h2>Properties</h2>
          {attachment && (
            <>
              <div className="section-label">ATTACHMENT · {attachment.name}</div>
              {(['x', 'y', 'rotationRad', 'scaleX', 'scaleY'] as const).map(property => (
                <div className="field" key={`attachment-${property}`}>
                  <label>{property === 'rotationRad' ? 'Rotação (graus)' : property === 'scaleX' ? 'Escala X' : property === 'scaleY' ? 'Escala Y' : `Posição ${property.toUpperCase()}`}</label>
                  <input
                    type="number"
                    step={property === 'rotationRad' ? 1 : property.startsWith('scale') ? 0.05 : 1}
                    value={property === 'rotationRad' ? (attachment.local.rotationRad * 180) / Math.PI : attachment.local[property]}
                    onChange={event => {
                      const value = Number(event.target.value);
                      const local = {
                        ...attachment.local,
                        [property]: property === 'rotationRad' ? (value * Math.PI) / 180 : value,
                      };
                      setProject(current => ({
                        ...current,
                        attachments: current.attachments.map(item => item.id === attachment.id ? { ...item, local } : item),
                      }));
                    }}
                  />
                </div>
              ))}
              <p className="muted">Arraste a peça no viewport para alinhar. Transformação relativa ao bone pai.</p>
            </>
          )}
          {bone ? (
            <>
              <div className="field">
                <label>Nome</label>
                <input value={bone.name} onChange={event => updateBone(item => ({ ...item, name: event.target.value }))} />
              </div>
              <div className="field">
                <label>Pai</label>
                <select
                  value={bone.parentId ?? ''}
                  onChange={event => {
                    const parent = event.target.value || null;
                    try {
                      validateProject({
                        ...project,
                        bones: project.bones.map(item => item.id === bone.id ? { ...item, parentId: parent } : item),
                      });
                      updateBone(item => ({ ...item, parentId: parent }));
                    } catch (error) {
                      setStatus(String(error));
                    }
                  }}
                >
                  <option value="">Root</option>
                  {project.bones.filter(item => item.id !== bone.id).map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>
              {(['x', 'y', 'rotationRad'] as const).map(property => (
                <div className="field" key={property}>
                  <label>{property === 'rotationRad' ? 'Rotação (rad)' : property.toUpperCase()}</label>
                  <input
                    type="number"
                    step={property === 'rotationRad' ? 0.1 : 1}
                    value={overrides.get(bone.id)?.[property] ?? bone.setup[property]}
                    onChange={event => {
                      const value = Number(event.target.value);
                      if (clip) {
                        setProject(current => ({
                          ...current,
                          clips: current.clips.map(item => item.id !== clip.id ? item : {
                            ...item,
                            tracks: upsertKey(item.tracks, bone.id, property, {
                              time,
                              value,
                              interpolation: 'linear',
                            }),
                          }),
                        }));
                      } else {
                        updateBone(item => ({ ...item, setup: { ...item.setup, [property]: value } }));
                      }
                    }}
                  />
                </div>
              ))}
            </>
          ) : <p className="muted">Selecione um bone para editar.</p>}
          <div className="note">Attachments rígidos seguem FK. Skinning e deformação continuam fora desta versão.</div>
        </aside>

        <section className="timeline" aria-label="Timeline de animação">
          <div className="timeline-toolbar">
            <div className="timeline-heading">
              <h2>Timeline</h2>
              <select
                aria-label="Clip ativo"
                value={clip?.id ?? ''}
                onChange={event => {
                  setSelectedClip(event.target.value || null);
                  setTime(0);
                  setPlaying(false);
                }}
              >
                <option value="">Sem clip</option>
                {project.clips.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <button onClick={createClip}>＋ Clip</button>
              {clip ? (
                <>
                  <label className="clip-duration">Duração
                    <input
                      aria-label="Duração do clip em segundos"
                      type="number"
                      min="0.1"
                      max="600"
                      step="0.5"
                      value={clip.duration}
                      onChange={event => setClipDuration(Number(event.target.value))}
                    />
                    <span>s</span>
                  </label>
                  <span className="clip-meta">24 FPS · {Math.ceil(clip.duration * 24)} frames</span>
                </>
              ) : <span className="clip-meta">Sem clip selecionado</span>}
            </div>
            <div className="timeline-tools">
              <button disabled={!clip} onClick={() => setPlaying(current => !current)} aria-label={playing ? 'Pausar' : 'Reproduzir'}>
                {playing ? '❚❚' : '▶'}
              </button>
              <button disabled={!bone} onClick={() => addKey('x')}>＋ X</button>
              <button disabled={!bone} onClick={() => addKey('y')}>＋ Y</button>
              <button disabled={!bone} onClick={() => addKey('rotationRad')}>＋ Rot</button>
              <output className="time-readout">{time.toFixed(2)} s</output>
            </div>
          </div>

          {clip ? (
            <>
              <div className="timeline-scrub-row">
                <span>Playhead</span>
                <input
                  aria-label="Scrub timeline"
                  type="range"
                  min="0"
                  max={visibleTimelineDuration}
                  step="0.01"
                  value={Math.min(time, clip.duration)}
                  onChange={event => scrub(Number(event.target.value))}
                />
                <output className="scrub-readout">{Math.floor(time * 24)} / {Math.ceil(visibleTimelineDuration * 24)} frames</output>
              </div>
              <div className="timeline-editor">
                <div className="track-label-column">
                  <div className="track-label-heading">TRILHA · PROPRIEDADE</div>
                  {tracks.length ? tracks.map(track => (
                    <button
                      className={`track-label ${selected === track.boneId ? 'active' : ''}`}
                      key={`${track.boneId}:${track.property}`}
                      onClick={() => setSelected(track.boneId)}
                    >
                      <span>{project.bones.find(item => item.id === track.boneId)?.name ?? 'Bone'}</span>
                      <small>{track.property === 'rotationRad' ? 'Rotação' : track.property.toUpperCase()}</small>
                    </button>
                  )) : <div className="track-empty-label">Nenhuma key</div>}
                </div>
                <div className="track-scroll" onScroll={event => {
                  const element = event.currentTarget;
                  const atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 8;
                  if (atEnd && clip.duration <= visibleTimelineDuration) setClipDuration(visibleTimelineDuration + 2);
                }}>
                <div className="track-time-area" style={{ width: `${Math.max(100, visibleTimelineDuration * 100)}%` }}>
                  <div className="time-ruler">
                    {ticks.map(tick => (
                      <button
                        key={tick}
                        style={{ left: `${(tick / visibleTimelineDuration) * 100}%` }}
                        onClick={() => scrub(tick)}
                        aria-label={`Ir para ${tick.toFixed(2)} segundos`}
                      >{tick.toFixed(tick % 1 ? 1 : 0)}s</button>
                    ))}
                  </div>
                  {tracks.length ? tracks.map(track => (
                    <div
                      className={`track-lane ${selected === track.boneId ? 'active' : ''}`}
                      key={`${track.boneId}:${track.property}`}
                      onClick={() => setSelected(track.boneId)}
                    >
                      {ticks.map(tick => <span className="lane-tick" key={tick} style={{ left: `${(tick / visibleTimelineDuration) * 100}%` }} />)}
                      <span className="playhead-line" style={{ left: `${(time / visibleTimelineDuration) * 100}%` }} />
                      {track.keys.map(key => (
                        <button
                          className="key-marker"
                          key={key.time}
                          style={{ left: `${(key.time / visibleTimelineDuration) * 100}%` }}
                          title={`${key.time.toFixed(2)}s · ${key.value}`}
                          aria-label={`${track.property} em ${key.time.toFixed(2)} segundos`}
                          onClick={event => {
                            event.stopPropagation();
                            setSelected(track.boneId);
                            scrub(key.time);
                          }}
                        />
                      ))}
                    </div>
                  )) : (
                    <div className="track-empty-lane">Selecione um bone e grave X, Y ou rotação para criar trilhas.</div>
                  )}
                </div>
                </div>
              </div>
              <div className="timeline-hint">Clique numa trilha para selecionar o bone; clique num losango para mover o playhead. Arrastar/excluir keys ainda não está disponível.</div>
            </>
          ) : (
            <div className="timeline-empty">Crie um clip para editar e reproduzir keys de bones.</div>
          )}
        </section>
      </div>
      {exportProgress && (
        <div className="export-overlay" role="presentation">
          <section className="export-modal" role="dialog" aria-modal="true" aria-labelledby="export-title">
            <div className="export-spinner" aria-hidden="true" />
            <h2 id="export-title">Exportando sequência PNG</h2>
            <p>Exportando {exportProgress.current} de {exportProgress.total}</p>
            <div
              className="export-progress-track"
              role="progressbar"
              aria-label="Progresso da exportação"
              aria-valuemin={0}
              aria-valuemax={exportProgress.total}
              aria-valuenow={exportProgress.current}
            >
              <div
                className="export-progress-fill"
                style={{ width: `${(exportProgress.current / exportProgress.total) * 100}%` }}
              />
            </div>
            <strong>{Math.round((exportProgress.current / exportProgress.total) * 100)}%</strong>
            <span className="muted">Gerando imagens PNG. Aguarde…</span>
          </section>
        </div>
      )}
    </main>
  );
}

function upsertKey(
  tracks: Track[],
  boneId: string,
  property: Track['property'],
  key: Keyframe,
): Track[] {
  const index = tracks.findIndex(track => track.boneId === boneId && track.property === property);
  if (index < 0) return [...tracks, { boneId, property, keys: [key] }];
  return tracks.map((track, trackIndex) => trackIndex !== index ? track : {
    ...track,
    keys: [...track.keys.filter(existing => existing.time !== key.time), key]
      .sort((a, b) => a.time - b.time),
  });
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha lendo frame PNG'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
