import { Actor, Animation, AnimationStrategy, ImageSource, SpriteSheet, vec, type Vector } from 'excalibur';
import type { ObjectPlacement } from 'spritedeck';

export class Slime extends Actor {
  constructor(placement: ObjectPlacement, roomOrigin: Vector) {
    super({
      pos: vec(placement.x, placement.y).sub(roomOrigin),
      anchor: vec(0, 0),
      width: 64,
      height: 64,
      z: 1,
    });

    const image = placement.variant?.tile?.tileSet?.image;
    if (!image) throw new Error('The Slime sprite sheet has not been loaded.');

    const spriteSheet = SpriteSheet.fromImageSource({
      image: ImageSource.fromHtmlImageElement(image),
      grid: {
        rows: 3,
        columns: 8,
        spriteWidth: 64,
        spriteHeight: 64,
      },
    });

    const idle = Animation.fromSpriteSheet(
      spriteSheet,
      [0, 1, 2, 3],
      200,
      AnimationStrategy.Loop,
    );
    this.graphics.use(idle);
  }
}
