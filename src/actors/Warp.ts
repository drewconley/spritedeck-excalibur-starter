import { Actor, vec, type Engine, type Vector } from 'excalibur';
import type { ObjectPlacement } from 'spritedeck';
import { createPlacementGraphic } from './createPlacementGraphic';
import { Hero } from './Hero';

export class Warp extends Actor {
  private warpId: unknown;
  private onWarp: (warpId: string) => void;
  private wasOverlapping: boolean;

  constructor(placement: ObjectPlacement, roomOrigin: Vector, onWarp: (warpId: string) => void, isArrival = false) {
    const graphic = createPlacementGraphic(placement);
    super({
      pos: vec(placement.x, placement.y).sub(roomOrigin),
      anchor: vec(0, 0),
      width: graphic.width,
      height: graphic.height,
      z: 1,
    });
    this.graphics.use(graphic);
    this.warpId = placement.customProperties.warpId;
    this.onWarp = onWarp;
    this.wasOverlapping = isArrival;
  }

  onPreUpdate(engine: Engine) {
    const hero = engine.currentScene.actors.find((actor) => actor instanceof Hero);
    if (!hero) return;

    const overlapping = this.collider.bounds.overlaps(hero.collider.bounds);
    if (overlapping && !this.wasOverlapping && typeof this.warpId === 'string') {
      this.onWarp(this.warpId);
    }
    this.wasOverlapping = overlapping;
  }
}
