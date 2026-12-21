import { Engine } from 'excalibur';
import { addSpritedeckRoom } from './addSpritedeckRoom';
import documentJson from './mock-outputs/document1.json';
import './style.css';

/* Create the Excalibur game */
const game = new Engine({
  canvasElementId: 'game',
  width: 400,
  height: 300,
  pixelArt: true,
});

await addSpritedeckRoom(documentJson, game);

void game.start();
