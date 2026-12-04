import * as Phaser from 'phaser';
import {
  PROP_SPRITE_CROPS,
  PROP_SPRITE_SHEET_PATH,
  PropSpriteId,
  stripWhiteBackgroundFromRgba,
} from '../game/propSprites';

export const PROP_SHEET_TEXTURE_KEY = 'strandkin-prop-sheet';
export const PROP_TEXTURE_PAD = 8;

/**
 * Shared prop texture cache. Crops are extracted once per sprite id, never per
 * placed object, so a world with thousands of props keeps a fixed texture cost.
 */
export class PropTextureFactory {
  private readonly createdKeys = new Set<string>();

  constructor(private readonly scene: Phaser.Scene) {}

  getSheetPath(): string {
    return PROP_SPRITE_SHEET_PATH;
  }

  hasSheet(): boolean {
    return this.scene.textures.exists(PROP_SHEET_TEXTURE_KEY);
  }

  ensure(spriteId: PropSpriteId): string | null {
    const texKey = `strandkin-prop-${spriteId}`;
    if (this.scene.textures.exists(texKey)) {
      return texKey;
    }
    if (!this.scene.textures.exists(PROP_SHEET_TEXTURE_KEY)) {
      return null;
    }

    const sourceImg = this.scene.textures
      .get(PROP_SHEET_TEXTURE_KEY)
      .getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
    if (!sourceImg) return null;

    const crop = PROP_SPRITE_CROPS[spriteId];
    const texW = crop.sw + PROP_TEXTURE_PAD * 2;
    const texH = crop.sh + PROP_TEXTURE_PAD * 2;
    const propTex = this.scene.textures.createCanvas(texKey, texW, texH);
    if (!propTex) return null;

    const ctx = propTex.context;
    ctx.clearRect(0, 0, texW, texH);
    ctx.drawImage(
      sourceImg,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      PROP_TEXTURE_PAD,
      PROP_TEXTURE_PAD,
      crop.sw,
      crop.sh
    );

    const imgData = ctx.getImageData(0, 0, texW, texH);
    stripWhiteBackgroundFromRgba(imgData.data, texW, texH);
    ctx.putImageData(imgData, 0, 0);

    // Soft contact shadow under raised props (logs, stumps, boulders, bushes).
    if (crop.defaultLayer === 'mid' && typeof document !== 'undefined') {
      const silCanvas = document.createElement('canvas');
      silCanvas.width = texW;
      silCanvas.height = texH;
      const silCtx = silCanvas.getContext('2d');
      if (silCtx) {
        silCtx.drawImage(propTex.canvas, 0, 0);
        silCtx.globalCompositeOperation = 'source-in';
        silCtx.fillStyle = '#000000';
        silCtx.fillRect(0, 0, texW, texH);

        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.globalAlpha = 0.24;
        ctx.drawImage(silCanvas, -3, 5);
        ctx.globalAlpha = 0.14;
        ctx.drawImage(silCanvas, -5, 7);
        ctx.restore();
      }
    }

    propTex.refresh();
    this.createdKeys.add(texKey);
    return texKey;
  }

  getSource(texKey: string): CanvasImageSource | null {
    if (!this.scene.textures.exists(texKey)) return null;
    const source = this.scene.textures.get(texKey).getSourceImage();
    return (source as CanvasImageSource | undefined) ?? null;
  }

  getTextureSize(texKey: string): { width: number; height: number } {
    if (!this.scene.textures.exists(texKey)) return { width: 0, height: 0 };
    const source = this.scene.textures.get(texKey).getSourceImage() as
      | HTMLImageElement
      | HTMLCanvasElement
      | undefined;
    return {
      width: source?.width ?? 0,
      height: source?.height ?? 0,
    };
  }

  get cacheSize(): number {
    return this.createdKeys.size;
  }

  destroy(): void {
    for (const key of this.createdKeys) {
      if (this.scene.textures.exists(key)) {
        this.scene.textures.remove(key);
      }
    }
    this.createdKeys.clear();
  }
}
