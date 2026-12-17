import { Application, Assets, Container, Graphics, Matrix as PixiMatrix, Point, Rectangle, Sprite, type Texture } from 'pixi.js';
import {
  compose,
  forwardKinematics,
  inverse,
  multiply,
  type Attachment,
  type Bone,
  type Matrix,
  type Transform,
} from '../../engine/src/index';

export class Viewport {
  app = new Application();
  private root = new Container();
  private art = new Container();
  private gizmos = new Graphics();
  private sprites = new Map<string, Sprite>();
  private loadingSprites = new Map<string, Promise<void>>();
  private spriteAssetUrls = new Map<string, string>();
  private zoom = 1;
  private panX = 0;
  private panY = 0;
  private drag: { x: number; y: number; button: number } | null = null;
  private selectedAttachment: string | null = null;
  private onAttachmentSelected: ((id: string | null, boneId: string | null) => void) | null = null;
  private onAttachmentTransform: ((id: string, transform: Transform) => void) | null = null;
  private readonly pressedKeys = new Set<string>();
  private panFrame: number | null = null;
  private bones: Bone[] = [];
  private attachments: Attachment[] = [];
  private assetUrls = new Map<string, string>();
  private overrides = new Map<string, Transform>();
  private world = new Map<string, Matrix>();

  constructor(private host: HTMLElement, private changed: (id: string) => void) {}

  async init(): Promise<void> {
    await this.app.init({
      background: '#1b242d',
      antialias: true,
      resizeTo: this.host,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      preference: 'webgl',
    });
    this.host.appendChild(this.app.canvas);
    this.app.stage.addChild(this.root);
    this.root.addChild(this.art, this.gizmos);
    this.drawGrid();
    this.updateTransform();
    this.app.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.app.canvas.addEventListener('pointerdown', this.onDown);
    this.app.canvas.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.clearPressedKeys);
  }

  private drawGrid(): void {
    const grid = new Graphics();
    for (let x = -2048; x < 2048; x += 24) {
      for (let y = -2048; y < 2048; y += 24) {
        grid.rect(x, y, 24, 24).fill('#1b242d');
      }
    }
    this.root.addChildAt(grid, 0);
  }

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    const bounds = this.app.canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const oldZoom = this.zoom;
    this.zoom = Math.max(0.1, Math.min(8, this.zoom * Math.exp(-event.deltaY * 0.001)));
    this.panX = x - (x - this.panX) * this.zoom / oldZoom;
    this.panY = y - (y - this.panY) * this.zoom / oldZoom;
    this.updateTransform();
  };

  private onDown = (event: PointerEvent): void => {
    if (event.button === 0) {
      const attachment = this.hitAttachment(event.clientX, event.clientY);
      if (attachment) {
        this.selectedAttachment = attachment.id;
        this.onAttachmentSelected?.(attachment.id, attachment.boneId);
        this.changed(attachment.boneId);
        this.drawBones();
        this.drawSelection();
        this.drag = { x: event.clientX, y: event.clientY, button: event.button };
        this.app.canvas.setPointerCapture(event.pointerId);
        return;
      }
      this.selectedAttachment = null;
      this.onAttachmentSelected?.(null, null);
      this.drawBones();
    }
    this.drag = { x: event.clientX, y: event.clientY, button: event.button };
    this.app.canvas.setPointerCapture(event.pointerId);
  };

  private hitAttachment(clientX: number, clientY: number): Attachment | null {
    const point = this.toProject(clientX, clientY);
    for (const attachment of [...this.attachments].reverse()) {
      const sprite = this.sprites.get(attachment.id);
      if (!sprite || !sprite.visible) continue;
      const local = sprite.toLocal(new Point(point.x, point.y));
      if (Math.abs(local.x) <= sprite.width / 2 && Math.abs(local.y) <= sprite.height / 2) return attachment;
    }
    return null;
  }

  private onMove = (event: PointerEvent): void => {
    if (!this.drag) return;
    const dx = event.clientX - this.drag.x;
    const dy = event.clientY - this.drag.y;
    if (this.drag.button === 1 || event.shiftKey) {
      this.panX += dx;
      this.panY += dy;
      this.updateTransform();
    } else if (this.drag.button === 0 && this.selectedAttachment) {
      const attachment = this.attachments.find(item => item.id === this.selectedAttachment);
      const boneWorld = attachment ? this.world.get(attachment.boneId) : undefined;
      if (attachment && boneWorld && this.onAttachmentTransform) {
        const inverseValues = inverse(boneWorld);
        const inverseBone = new PixiMatrix(...inverseValues);
        const moved = inverseBone.apply(new Point(dx / this.zoom, -dy / this.zoom), new Point());
        this.onAttachmentTransform(attachment.id, {
          ...attachment.local,
          x: attachment.local.x + moved.x,
          y: attachment.local.y + moved.y,
        });
      }
    }
    this.drag.x = event.clientX;
    this.drag.y = event.clientY;
  };

  private onUp = (): void => {
    this.drag = null;
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    if (this.isEditingText(event.target)) return;
    event.preventDefault();
    this.pressedKeys.add(event.key);
    this.startKeyboardPan();
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    this.pressedKeys.delete(event.key);
    if (this.pressedKeys.size === 0 && this.panFrame !== null) {
      cancelAnimationFrame(this.panFrame);
      this.panFrame = null;
    }
  };

  private clearPressedKeys = (): void => {
    this.pressedKeys.clear();
    if (this.panFrame !== null) cancelAnimationFrame(this.panFrame);
    this.panFrame = null;
  };

  private startKeyboardPan(): void {
    if (this.panFrame !== null) return;
    const step = 14;
    const tick = (): void => {
      if (this.pressedKeys.size === 0) {
        this.panFrame = null;
        return;
      }
      if (this.pressedKeys.has('ArrowLeft')) this.panX += step;
      if (this.pressedKeys.has('ArrowRight')) this.panX -= step;
      if (this.pressedKeys.has('ArrowUp')) this.panY += step;
      if (this.pressedKeys.has('ArrowDown')) this.panY -= step;
      this.updateTransform();
      this.panFrame = requestAnimationFrame(tick);
    };
    this.panFrame = requestAnimationFrame(tick);
  }

  private isEditingText(target: EventTarget | null): boolean {
    return target instanceof HTMLElement && (
      target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
    );
  }

  private toProject(clientX: number, clientY: number): { x: number; y: number } {
    const bounds = this.app.canvas.getBoundingClientRect();
    return {
      x: (clientX - bounds.left - this.panX - this.host.clientWidth / 2) / this.zoom,
      y: -(clientY - bounds.top - this.panY - this.host.clientHeight / 2) / this.zoom,
    };
  }

  private updateTransform(): void {
    this.root.position.set(
      this.host.clientWidth / 2 + this.panX,
      this.host.clientHeight / 2 + this.panY,
    );
    this.root.scale.set(this.zoom, -this.zoom);
  }

  fitContents(padding = 64): void {
    this.root.updateTransform({});
    const bounds = this.getContentBounds();
    if (!bounds) return;
    const availableWidth = Math.max(this.host.clientWidth - padding * 2, 1);
    const availableHeight = Math.max(this.host.clientHeight - padding * 2, 1);
    this.zoom = Math.min(
      availableWidth / Math.max(bounds.width, 1),
      availableHeight / Math.max(bounds.height, 1),
      8,
    ) * 0.94;
    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;
    this.panX = -centerX * this.zoom;
    this.panY = centerY * this.zoom;
    this.updateTransform();
  }

  async fitContentsWhenReady(padding = 64): Promise<void> {
    await Promise.all(this.loadingSprites.values());
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    this.root.updateTransform({});
    this.fitContents(padding);
  }

  private getContentBounds(): Rectangle | null {
    if (this.sprites.size) {
      const bounds = [...this.sprites.values()].map(sprite => sprite.getBounds());
      const minX = Math.min(...bounds.map(item => item.minX));
      const minY = Math.min(...bounds.map(item => item.minY));
      const maxX = Math.max(...bounds.map(item => item.maxX));
      const maxY = Math.max(...bounds.map(item => item.maxY));
      return new Rectangle(minX, minY, maxX - minX, maxY - minY);
    }
    if (!this.bones.length) return null;
    const points = this.bones.map(bone => {
      const world = this.world.get(bone.id)!;
      return { x: world[4], y: world[5] };
    });
    const minX = Math.min(...points.map(point => point.x));
    const maxX = Math.max(...points.map(point => point.x));
    const minY = Math.min(...points.map(point => point.y));
    const maxY = Math.max(...points.map(point => point.y));
    return new Rectangle(minX, minY, Math.max(maxX - minX, 80), Math.max(maxY - minY, 80));
  }

  setDocument(
    bones: Bone[],
    attachments: Attachment[],
    urls: Map<string, string>,
    overrides = new Map<string, Transform>(),
  ): void {
    this.bones = bones;
    this.attachments = attachments;
    this.assetUrls = urls;
    this.overrides = overrides;
    this.world = forwardKinematics(bones, overrides);

    const active = new Set(attachments.map(attachment => attachment.id));
    for (const [id, sprite] of this.sprites) {
      if (!active.has(id)) this.removeSprite(id, sprite);
    }
    for (const [id, url] of this.spriteAssetUrls) {
      const attachment = attachments.find(item => item.id === id);
      const nextUrl = attachment ? urls.get(attachment.assetId) : undefined;
      if (!attachment || !nextUrl) this.spriteAssetUrls.delete(id);
      else if (nextUrl !== url) {
        const sprite = this.sprites.get(id);
        if (sprite) this.removeSprite(id, sprite);
      }
    }

    for (const attachment of attachments) {
      const url = urls.get(attachment.assetId);
      if (!url) continue;
      const sprite = this.sprites.get(attachment.id);
      if (sprite && this.spriteAssetUrls.get(attachment.id) === url) {
        this.applyAttachmentTransform(attachment, sprite);
      } else if (!this.loadingSprites.has(attachment.id)) {
        this.loadSprite(attachment, url);
      }
    }
    this.drawBones();
  }

  setAttachmentTransformHandler(handler: (id: string, transform: Transform) => void): void {
    this.onAttachmentTransform = handler;
  }

  setAttachmentSelectionHandler(handler: (id: string | null, boneId: string | null) => void): void {
    this.onAttachmentSelected = handler;
  }

  selectAttachment(id: string | null): void {
    this.selectedAttachment = id;
    this.drawSelection();
  }

  getSelectedAttachment(): string | null {
    return this.selectedAttachment;
  }

  private loadSprite(attachment: Attachment, url: string): void {
    const pending = Assets.load<Texture>(url)
      .then(texture => {
        const current = this.attachments.find(item => item.id === attachment.id);
        if (!current || this.assetUrls.get(current.assetId) !== url) return;
        const sprite = new Sprite(texture);
        sprite.anchor.set(0.5);
        this.sprites.set(current.id, sprite);
        this.spriteAssetUrls.set(current.id, url);
        this.art.addChild(sprite);
        this.applyAttachmentTransform(current, sprite);
        this.orderSprites();
        this.drawSelection();
      })
      .catch(error => {
        console.error(`Não foi possível carregar ${attachment.name}`, error);
      })
      .finally(() => this.loadingSprites.delete(attachment.id));
    this.loadingSprites.set(attachment.id, pending);
  }

  private removeSprite(id: string, sprite: Sprite): void {
    this.art.removeChild(sprite);
    sprite.destroy();
    this.sprites.delete(id);
    this.spriteAssetUrls.delete(id);
  }

  private orderSprites(): void {
    for (const attachment of this.attachments) {
      const sprite = this.sprites.get(attachment.id);
      if (sprite) this.art.addChild(sprite);
    }
  }

  private applyAttachmentTransform(attachment: Attachment, sprite: Sprite): void {
    const boneWorld = this.world.get(attachment.boneId);
    if (!boneWorld) return;
    const matrix = multiply(boneWorld, compose(attachment.local));
    sprite.position.set(matrix[4], matrix[5]);
    sprite.rotation = Math.atan2(matrix[1], matrix[0]);
    sprite.scale.set(Math.hypot(matrix[0], matrix[1]), Math.hypot(matrix[2], matrix[3]));
  }

  private drawBones(): void {
    this.gizmos.clear();
    for (const bone of this.bones) {
      const world = this.world.get(bone.id)!;
      const local = this.overrides.get(bone.id) ?? bone.setup;
      const x = world[4];
      const y = world[5];
      const endX = x + Math.cos(local.rotationRad) * bone.length;
      const endY = y + Math.sin(local.rotationRad) * bone.length;
      if (bone.parentId) {
        const parent = this.world.get(bone.parentId)!;
        this.gizmos.moveTo(parent[4], parent[5]).lineTo(x, y)
          .stroke({ color: 0x50d5c5, width: 2 / this.zoom });
      }
      this.gizmos.moveTo(x, y).lineTo(endX, endY)
        .stroke({ color: 0x50d5c5, width: 3 / this.zoom });
      this.gizmos.circle(x, y, 5 / this.zoom).fill({ color: 0xf6c66b });
    }
    this.drawSelection();
  }

  private drawSelection(): void {
    if (!this.selectedAttachment) return;
    const sprite = this.sprites.get(this.selectedAttachment);
    if (!sprite) return;
    const halfWidth = sprite.width / 2;
    const halfHeight = sprite.height / 2;
    const corners = [
      sprite.toGlobal(new Point(-halfWidth, -halfHeight)),
      sprite.toGlobal(new Point(halfWidth, -halfHeight)),
      sprite.toGlobal(new Point(halfWidth, halfHeight)),
      sprite.toGlobal(new Point(-halfWidth, halfHeight)),
    ].map(point => this.root.toLocal(point));
    this.gizmos.moveTo(corners[0]!.x, corners[0]!.y);
    for (const point of corners.slice(1)) this.gizmos.lineTo(point.x, point.y);
    this.gizmos.closePath().stroke({ color: 0xf6c66b, width: 2 / this.zoom });
  }

  fit(width: number, height: number): void {
    this.zoom = Math.min((this.host.clientWidth - 80) / width, (this.host.clientHeight - 80) / height);
    this.panX = 0;
    this.panY = 0;
    this.updateTransform();
  }

  async exportFrame(width: number, height: number): Promise<Blob> {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
      throw new Error('Bounds de exportação inválidos');
    }
    await Promise.all(this.loadingSprites.values());
    const snapshot = new Container();
    try {
      for (const attachment of this.attachments) {
        const liveSprite = this.sprites.get(attachment.id);
        const boneWorld = this.world.get(attachment.boneId);
        if (!liveSprite || !boneWorld) continue;
        const sprite = new Sprite(liveSprite.texture);
        sprite.anchor.copyFrom(liveSprite.anchor);
        sprite.alpha = liveSprite.alpha;
        const matrix = multiply(boneWorld, compose(attachment.local));
        sprite.position.set(matrix[4], matrix[5]);
        sprite.rotation = Math.atan2(matrix[1], matrix[0]);
        sprite.scale.set(Math.hypot(matrix[0], matrix[1]), Math.hypot(matrix[2], matrix[3]));
        snapshot.addChild(sprite);
      }
      if (snapshot.children.length === 0) {
        throw new Error('Não há attachments carregados para exportar');
      }
      const canvas = this.app.renderer.extract.canvas({
        target: snapshot,
        frame: new Rectangle(-width / 2, -height / 2, width, height),
        resolution: 1,
        clearColor: [0, 0, 0, 0],
      });
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Não foi possível validar o frame PNG');
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let visible = false;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i]! > 0) {
          visible = true;
          break;
        }
      }
      if (!visible) throw new Error('Frame exportado vazio: nenhum attachment aparece dentro do canvas');
      return await new Promise((resolve, reject) => {
        if (!canvas.toBlob) {
          reject(new Error('Canvas não oferece export PNG'));
          return;
        }
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Falha ao codificar PNG')), 'image/png');
      });
    } finally {
      snapshot.destroy({ children: true });
    }
  }
}
