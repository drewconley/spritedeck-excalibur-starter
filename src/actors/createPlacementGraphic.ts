import { Canvas } from 'excalibur';
import type { ObjectPlacement } from 'spritedeck';

export function createPlacementGraphic(placement: ObjectPlacement): Canvas {
  const renderData = placement.getRenderData();

  return new Canvas({
    width: placement.width ?? placement.objectType?.width ?? 0,
    height: placement.height ?? placement.objectType?.height ?? 0,
    cache: true,
    draw: (context) => {
      context.save();
      context.translate(-placement.x, -placement.y);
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
      context.restore();
    },
  });
}
