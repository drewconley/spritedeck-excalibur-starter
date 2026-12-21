import { Actor, Canvas, Engine, vec } from 'excalibur';
import { buildDocument, ObjectPlacement, Rectangle, Room } from 'spritedeck';
import { Hero } from './actors/Hero';
import { Slime } from './actors/Slime';
import documentJson from './mock-outputs/document1.json';
import './style.css';

const document = buildDocument({
  documentJson,
  resolveAsset: ({ originalSource }) => originalSource,
});

// WebGL textures need cross-origin images to be loaded with CORS enabled.
await Promise.all(Object.values(document.tileSets).map(async (tileSet) => {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = tileSet.url;
  await image.decode();
  tileSet.image = image;
}));

await document.loadAssets();

const room = document.children.find((child) => child instanceof Room);
if (!room?.width || !room.height) {
  throw new Error('The Spritedeck document must contain a sized room.');
}

const { width, height, x = 0, y = 0 } = room;
const game = new Engine({
  canvasElementId: 'game',
  width,
  height,
  pixelArt: true,
});

const renderPlan = document.getRenderPlan();
const roomOrigin = vec(x, y);
const characterActors = new Map<ObjectPlacement, Actor>();

for (const item of renderPlan) {
  if (!(item.entity instanceof ObjectPlacement) || item.parent !== room) continue;

  const placement = item.entity;
  switch (placement.objectType?.name) {
    case 'Hero':
      characterActors.set(placement, new Hero(placement, roomOrigin));
      break;
    case 'Slime':
      characterActors.set(placement, new Slime(placement, roomOrigin));
      break;
  }
}

const mapGraphic = new Canvas({
  width,
  height,
  cache: true,
  draw: (context) => {
    context.save();
    context.translate(-x, -y);

    for (const item of renderPlan) {
      if (item.entity instanceof ObjectPlacement && characterActors.has(item.entity)) continue;

      if (item.entity instanceof Rectangle && item.entity.background) {
        const rectangle = item.entity;
        context.fillStyle = rectangle.background!;
        context.fillRect(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
      }

      for (const group of item.renderData) {
        for (const destination of group.dests) {
          if ('color' in group) {
            context.fillStyle = group.color;
            context.fillRect(...destination);
          } else {
            context.drawImage(group.image, ...group.source, ...destination);
          }
        }
      }
    }

    context.restore();
  },
});

const map = new Actor({ pos: vec(width / 2, height / 2) });
map.graphics.use(mapGraphic);
game.add(map);

for (const actor of characterActors.values()) {
  game.add(actor);
}

void game.start();
