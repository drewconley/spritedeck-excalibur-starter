import { Scene } from 'excalibur';
import { ObjectPlacement, Room, type SpritedeckDocument } from 'spritedeck';
import { addSpritedeckRoom } from './addSpritedeckRoom';

export class RoomScene extends Scene {
  private document: SpritedeckDocument;
  private pendingWarpId: string | null = null;

  constructor(document: SpritedeckDocument) {
    super();
    this.document = document;
  }

  onInitialize() {
    this.loadRoom();
  }

  private loadRoom(roomId: string | null = null, arrival?: ObjectPlacement) {
    this.clear(false);
    addSpritedeckRoom(this.document, this, (warpId) => {
      this.pendingWarpId = warpId;
    }, roomId, arrival);
  }

  onPostUpdate() {
    if (this.pendingWarpId === null) return;

    const warpId = this.pendingWarpId;
    this.pendingWarpId = null;

    for (const room of this.document.children) {
      if (room instanceof Room) {
        const warp = room.children.find((child) => child instanceof ObjectPlacement && child.id === warpId && child.objectTypeId === 'warp');
        if (warp instanceof ObjectPlacement && room.width && room.height) {
          this.loadRoom(room.id, warp);
          return;
        }
      }
    }
  }
}
