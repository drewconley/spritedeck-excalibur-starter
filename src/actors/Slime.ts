import { Actor, vec, type Vector } from 'excalibur';
import type { ObjectPlacement } from 'spritedeck';
import { createPlacementGraphic } from './createPlacementGraphic';

export class Slime extends Actor {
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
}
