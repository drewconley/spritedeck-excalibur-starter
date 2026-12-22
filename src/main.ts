import { Engine, Scene } from 'excalibur';
import { buildDocument, createClient } from 'spritedeck';
import { addSpritedeckRoom } from './addSpritedeckRoom';
import documentJson from './mock-outputs/document1.json';
import './style.css';
import { bindHeroEnteredWarp } from './events/bindHeroEnteredWarp.ts';

/* Create the Excalibur game */
const game = new Engine({
  canvasElementId: 'game',
  width: 400,
  height: 300,
  pixelArt: true,
});

/* Create and load the Spritedeck document once */
const isPreview = window.parent !== window &&
  new URLSearchParams(window.location.search).get('sd_sdk_livepreview') === 'true';

const spritedeckDocument = isPreview
  ? await createClient().fetchDocument()
  : buildDocument({
    documentJson,
    resolveAsset: ({ id }) => {
      const localAssets: Record<string, string> = {
        heroTileSet: '/images/skeleton-hero.png',
        slimeTileSet: '/images/slime.png',
        worldTileSet: '/images/world-tiles.png',
      };
      const url = localAssets[id];
      if (!url) throw new Error(`No local image mapped for tile set ${id}`);
      return url;
    },
  });

/* Remote preview images need CORS enabled for WebGL */
if (isPreview) {
  await Promise.all(Object.values(spritedeckDocument.tileSets).map(async (tileSet) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = tileSet.url;
    await image.decode();
    tileSet.image = image;
  }));
}
await spritedeckDocument.loadAssets();

/* Create a scene to hold the current room */
const roomScene = new Scene();
roomScene.on('initialize', () => {
  addSpritedeckRoom(spritedeckDocument, roomScene, spritedeckDocument.getPreviewSelectedRoom()?.id ?? null);
});
game.addScene('room', roomScene);

/* Listen for events */
bindHeroEnteredWarp(game, spritedeckDocument, roomScene);

void game.start('room');
