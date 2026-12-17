import { evaluateClip, validateProject, type Project } from '../../packages/engine/src/index';
import { Viewport } from '../../packages/renderer-pixi/src/Viewport';

async function run(): Promise<void> {
  const response = await fetch('/tests/fixtures/generated/robot-parts/robot_animation.boneflow.json');
  if (!response.ok) throw new Error(`fixture HTTP ${response.status}`);
  const project = validateProject(await response.json() as Project);
  const host = document.getElementById('host');
  if (!host) throw new Error('host element missing');
  const viewport = new Viewport(host, () => undefined);
  await viewport.init();
  const clip = project.clips[0];
  viewport.setDocument(project.bones, project.attachments, new Map(project.assets.map(asset => [asset.id, asset.dataUrl])), clip ? evaluateClip(clip, 0) : new Map());
  await new Promise(resolve => window.setTimeout(resolve, 700));
  const blob = await viewport.exportFrame(project.canvas.width, project.canvas.height);
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2d context unavailable');
  context.drawImage(bitmap, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let visiblePixels = 0;
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]! > 0) visiblePixels++;
  document.getElementById('result')!.textContent = `PASS ${canvas.width}x${canvas.height}; visible alpha pixels=${visiblePixels}; blob=${blob.size}`;
  viewport.app.destroy(true, { children: true });
}

void run().catch(error => {
  document.getElementById('result')!.textContent = `FAIL ${String(error)}`;
});
