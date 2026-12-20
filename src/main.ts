import { Actor, Canvas, Engine, vec } from 'excalibur';
import { buildDocument, Rectangle, Room } from 'spritedeck';
import documentJson from './mock-outputs/document1.json';
import './style.css';

const document = buildDocument({
  documentJson,
  resolveAsset: ({ originalSource }) => originalSource,
});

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
const mapGraphic = new Canvas({
  width,
  height,
  cache: true,
  draw: (context) => {
    context.save();
    context.translate(-x, -y);

    for (const item of renderPlan) {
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

void game.start();
