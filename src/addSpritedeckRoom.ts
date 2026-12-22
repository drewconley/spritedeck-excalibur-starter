import { Actor, Canvas, vec, type Scene } from 'excalibur';
import { getFrameIndexAt, ObjectPlacement, Rectangle, Room, type SpritedeckDocument } from 'spritedeck';
// Import your Actor classes here.
// import { MyActor } from './actors/MyActor';

export const addSpritedeckRoom = (
  spritedeckDocument: SpritedeckDocument,
  scene: Scene,
  roomId: string | null = null,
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
    cache: false,
    draw: (context) => {
      context.save();
      context.translate(-(room.x ?? 0), -(room.y ?? 0));
      const time = performance.now();

      for (const item of renderPlan) {
        if (item.phase === 'layer' && item.entity instanceof Rectangle && item.parent === room) {
          const rectangle = item.entity;
          if (rectangle.background) {
            context.fillStyle = rectangle.background;
            context.fillRect(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
          }

          const frameIndex = getFrameIndexAt(item.frames, time);
          const renderData = item.frames[frameIndex]?.renderData ?? item.renderData;
          for (const group of renderData) {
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
  for (const item of renderPlan) {
    if (item.entity instanceof ObjectPlacement && item.parent === room) {
      const placement = item.entity;
      switch (placement.objectTypeId) {
        // case 'myObject':
        //   scene.add(new MyActor(placement, vec(room.x ?? 0, room.y ?? 0)));
        //   break;
      }
    }
  }
};
