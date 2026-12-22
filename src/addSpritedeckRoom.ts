import { Actor, Canvas, vec, type Engine } from 'excalibur';
import { buildDocument, ObjectPlacement, Rectangle, Room } from 'spritedeck';
import { Hero } from './actors/Hero';
import { Slime } from './actors/Slime';
import { Warp } from './actors/Warp';

export const addSpritedeckRoom = async (
  documentJson: unknown,
  game: Engine,
  roomId: string | null = null,
) => {
  /* Create a Spritedeck document instance */
  const spritedeckDocument = buildDocument({
    documentJson,
    resolveAsset: ({ id }) => {
      /* Point to the local versions of the assets used in Spritedeck */
      const localAssets: Record<string, string> = {
        'heroTileSet': '/images/skeleton-hero.png',
        'slimeTileSet': '/images/slime.png',
        'worldTileSet': '/images/world-tiles.png',
      };
      const url = localAssets[id];
      if (!url) throw new Error(`No local image mapped for tile set ${id}`);
      return url;
    },
  });

  /* Load the images before we start the game */
  await spritedeckDocument.loadAssets();

  /* Find the Room we want to render, defaulting to the first Room */
  const rooms = spritedeckDocument.children.filter((child) => child instanceof Room);
  const room = roomId === null ? rooms[0] : rooms.find((room) => room.id === roomId);
  if (!room?.width || !room.height) {
    throw new Error(`No sized Room found for ${roomId ?? 'the first room'}.`);
  }

  const renderPlan = spritedeckDocument.getRenderPlan();

  /* Draw the Rectangles */
  const mapGraphic = new Canvas({
    width: room.width,
    height: room.height,
    cache: true,
    draw: (context) => {
      context.save();
      context.translate(-(room.x ?? 0), -(room.y ?? 0));

      for (const item of renderPlan) {
        if (item.entity instanceof Rectangle && item.parent === room) {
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

  const map = new Actor({ pos: vec(room.width / 2, room.height / 2) });
  map.graphics.use(mapGraphic);
  game.add(map);

  /* Add the Objects as Excalibur actors */
  const roomOrigin = vec(room.x ?? 0, room.y ?? 0);
  for (const item of renderPlan) {
    if (item.entity instanceof ObjectPlacement && item.parent === room) {
      console.log(item)

      const placement = item.entity;
      switch (placement.objectTypeId) {
        case 'hero':
          game.add(new Hero(placement, roomOrigin));
          break;
        case 'slime':
          game.add(new Slime(placement, roomOrigin));
          break;
        case 'warp':
          game.add(new Warp(placement, roomOrigin));
          break;
      }
    }
  }
};
