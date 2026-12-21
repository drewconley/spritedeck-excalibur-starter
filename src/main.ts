import { Actor, Canvas, Engine, vec } from 'excalibur';
import { buildDocument, ObjectPlacement, Rectangle, Room } from 'spritedeck';
import { Hero } from './actors/Hero';
import { Slime } from './actors/Slime';
import documentJson from './mock-outputs/document1.json';
import './style.css';

/* Create the Excalibur game */
const game = new Engine({
  canvasElementId: 'game',
  width: 400,
  height: 300,
  pixelArt: true,
});

/* Create a Spritedeck document instance  */
const spritedeckDocument = buildDocument({
  documentJson,
  resolveAsset: ({ id }) => {
    /* Point to the local versions of the assets used in Spritedeck */
    const localAssets: Record<string, string> = {
      '1': '/images/skeleton-hero.png',
      '2': '/images/slime.png',
      '3': '/images/world-tiles.png',
    };
    const url = localAssets[id];
    if (!url) throw new Error(`No local image mapped for tile set ${id}`);
    return url;
  },
});

/* Load the images before we start the game */
await spritedeckDocument.loadAssets();

/* Find the Room we want to render. We'll start with the first one */
const room = spritedeckDocument.children.find((child) => child instanceof Room);
if (!room?.width || !room.height) {
  throw new Error('The Spritedeck document contains no sized Room.');
}

const { width, height, x = 0, y = 0 } = room;

const renderPlan = spritedeckDocument.getRenderPlan();
const roomOrigin = vec(x, y);

const characterActors = new Map<ObjectPlacement, Actor>();
for (const item of renderPlan) {
  if (!(item.entity instanceof ObjectPlacement) || item.parent !== room) continue;

  console.log(item)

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
      if (item.entity instanceof Rectangle) {
        const rectangle = item.entity;
        if (rectangle.background) {
          context.fillStyle = rectangle.background;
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
