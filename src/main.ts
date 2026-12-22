import { Engine } from 'excalibur';
import { buildDocument } from 'spritedeck';
import { RoomScene } from './RoomScene';
import documentJson from './mock-outputs/document1.json';
import './style.css';

/* Create the Excalibur game */
const game = new Engine({
  canvasElementId: 'game',
  width: 400,
  height: 300,
  pixelArt: true,
});

/* Create and load the Spritedeck document once */
const spritedeckDocument = buildDocument({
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
await spritedeckDocument.loadAssets();

game.addScene('room', new RoomScene(spritedeckDocument));
void game.start('room');
