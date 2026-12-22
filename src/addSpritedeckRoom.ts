import { Actor, BoundingBox, Canvas, vec, type Scene } from 'excalibur';
import { ObjectPlacement, Rectangle, Room, type SpritedeckDocument } from 'spritedeck';
import { Hero } from './actors/Hero';
import { Slime } from './actors/Slime';
import { Warp } from './actors/Warp';

export const addSpritedeckRoom = (
  spritedeckDocument: SpritedeckDocument,
  scene: Scene,
  onWarp: (warpId: string) => void,
  roomId: string | null = null,
  arrival?: ObjectPlacement,
) => {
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
  scene.add(map);

  /* Add the Objects as Excalibur actors */
  const roomOrigin = vec(room.x ?? 0, room.y ?? 0);
  for (const item of renderPlan) {
    if (item.entity instanceof ObjectPlacement && item.parent === room) {
      const placement = item.entity;
      switch (placement.objectTypeId) {
        case 'hero':
          scene.add(new Hero(placement, roomOrigin));
          break;
        case 'slime':
          scene.add(new Slime(placement, roomOrigin));
          break;
        case 'warp':
          scene.add(new Warp(placement, roomOrigin, onWarp, placement.id === arrival?.id));
          break;
      }
    }
  }

  let hero = scene.actors.find((actor) => actor instanceof Hero);
  if (!hero && arrival) {
    const heroPlacement = renderPlan.find((item) =>
      item.entity instanceof ObjectPlacement && item.entity.objectTypeId === 'hero',
    )?.entity;
    if (heroPlacement instanceof ObjectPlacement) {
      hero = new Hero(heroPlacement, roomOrigin);
      scene.add(hero);
    }
  }

  if (hero) {
    if (arrival) {
      const warpCenter = vec(arrival.x + (arrival.width ?? 16) / 2, arrival.y + (arrival.height ?? 16) / 2).sub(roomOrigin);
      hero.pos = hero.pos.add(warpCenter.sub(hero.center));
    }
    scene.camera.clearAllStrategies();
    scene.camera.pos = hero.center;
    scene.camera.strategy.lockToActor(hero);
    scene.camera.strategy.limitCameraBounds(new BoundingBox(
      0, 0,
      Math.max(room.width, scene.engine.drawWidth),
      Math.max(room.height, scene.engine.drawHeight),
    ));
  }
};
