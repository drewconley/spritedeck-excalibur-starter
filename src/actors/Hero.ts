import { Actor, Keys, vec, type Engine, type Vector } from 'excalibur';
import type { ObjectPlacement } from 'spritedeck';
import { createPlacementGraphic } from './createPlacementGraphic';

export class Hero extends Actor {
  constructor(placement: ObjectPlacement, roomOrigin: Vector) {
    const graphic = createPlacementGraphic(placement);
    super({
      pos: vec(placement.x, placement.y).sub(roomOrigin),
      anchor: vec(0, 0),
      width: graphic.width,
      height: graphic.height,
      z: 1,
    });
    this.graphics.use(graphic);
  }

  onPreUpdate(engine: Engine) {
    const keyboard = engine.input.keyboard;
    const speed = 80;
    this.vel = vec(0, 0);
    if (keyboard.isHeld(Keys.Up)) this.vel.y = -speed;
    if (keyboard.isHeld(Keys.Down)) this.vel.y = speed;
    if (keyboard.isHeld(Keys.Left)) this.vel.x = -speed;
    if (keyboard.isHeld(Keys.Right)) this.vel.x = speed;
  }
}
