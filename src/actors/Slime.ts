import { Actor, Animation, AnimationStrategy, ImageSource, SpriteSheet, vec, type Engine, type Vector } from 'excalibur';
import type { ObjectPlacement } from 'spritedeck';
import { Hero } from './Hero';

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

  onPreUpdate(engine: Engine, elapsed: number) {
    const hero = engine.currentScene.actors.find((actor) => actor instanceof Hero);
    if (!hero) return;

    const direction = hero.center.sub(this.center);
    const distance = direction.magnitude;
    const speed = 40;
    const stoppingDistance = 20;

    if (distance > stoppingDistance) {
      const step = Math.min(speed * elapsed / 1000, distance - stoppingDistance);
      this.pos = this.pos.add(direction.normalize().scale(step));
    }
  }
}
