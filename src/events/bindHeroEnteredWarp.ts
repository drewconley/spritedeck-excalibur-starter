import { vec, type Engine, type Scene } from 'excalibur';
import { ObjectPlacement, Room, type SpritedeckDocument } from 'spritedeck';
import { addSpritedeckRoom } from '../addSpritedeckRoom';

/* Listen for Hero entering a Warp */
export const bindHeroEnteredWarp = (game: Engine, spritedeckDocument: SpritedeckDocument, roomScene: Scene) => {
  let isChangingRoom = false;
  game.on('heroEnteredWarp', (goToWarpId) => {
    if (isChangingRoom || typeof goToWarpId !== 'string') return;

    for (const room of spritedeckDocument.children) {
      if (room instanceof Room) {
        const warp = room.children.find((child) => child instanceof ObjectPlacement && child.id === goToWarpId && child.objectTypeId === 'warp');
        if (warp instanceof ObjectPlacement) {
          isChangingRoom = true;
          /* Wait until all actors have finished updating before clearing the scene */
          game.once('postupdate', () => {
            roomScene.clear(false);
            const heroStartPosition = vec(warp.x - (room.x ?? 0), warp.y - (room.y ?? 0));
            addSpritedeckRoom(spritedeckDocument, roomScene, room.id, heroStartPosition);
            isChangingRoom = false;
          });
          return;
        }
      }
    }
  });
};
