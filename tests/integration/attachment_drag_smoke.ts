import { forwardKinematics, type Attachment, type Bone, type Transform, inverse } from '../../packages/engine/src/index';

const bone: Bone = { id: 'b', name: 'Bone', parentId: null, length: 10, setup: { x: 100, y: 40, rotationRad: Math.PI / 2, scaleX: 2, scaleY: 2 } };
const attachment: Attachment = { id: 'a', name: 'Part', assetId: 'png', boneId: bone.id, local: { x: 10, y: -5, rotationRad: 0, scaleX: 1, scaleY: 1 } };
const world = forwardKinematics([bone]).get(bone.id)!;
const inv = inverse(world);
const screenDelta = { x: 36, y: -24 };
const zoom = 2;
const dx = (inv[0] * screenDelta.x / zoom) + (inv[2] * -screenDelta.y / zoom);
const dy = (inv[1] * screenDelta.x / zoom) + (inv[3] * -screenDelta.y / zoom);
const next: Transform = { ...attachment.local, x: attachment.local.x + dx, y: attachment.local.y + dy };
const projected = {
  x: (world[0] * (next.x - attachment.local.x) + world[2] * (next.y - attachment.local.y)) * zoom,
  y: -(world[1] * (next.x - attachment.local.x) + world[3] * (next.y - attachment.local.y)) * zoom,
};
if (Math.abs(projected.x - screenDelta.x) > 1e-8 || Math.abs(projected.y - screenDelta.y) > 1e-8) throw new Error(`Drag conversion mismatch ${JSON.stringify(projected)}`);
document.getElementById('result')!.textContent = `PASS drag mapping ${JSON.stringify(projected)}`;
