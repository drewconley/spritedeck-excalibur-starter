# Spritedeck + Excalibur Starter

A small TypeScript game starter using Spritedeck, Excalibur, and Vite. It includes room rendering, animated tiles, and Spritedeck live preview support.

## Getting started

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. The starter opens an empty 400 × 300 game.

## Connect to Spritedeck

1. Open or create a project in Spritedeck.
2. Set your game's preview URL to the local Vite URL.
3. Select a room and open Spritedeck's game preview.

The SDK automatically receives your document when the game runs in Spritedeck's preview iframe. The game starts in the selected room, or the first room if none is selected. Reload the preview to see updated document content.

## Run with a local export

To run your game outside Spritedeck:

1. Export your document as JSON and replace `src/mock-outputs/document1.json`.
2. Add your tile set images to `public/images/`.
3. In `src/main.ts`, map each exported tile set ID to its local image URL in `localAssets`.

For example:

```ts
const localAssets: Record<string, string> = {
  worldTileSet: '/images/world-tiles.png',
};
```

The key must match the tile set ID in your export.

## Add your own game code

- `src/main.ts` creates the Excalibur engine and scene, loads the document, and starts the game.
- `src/addSpritedeckRoom.ts` draws rectangles and their animated tiles, and contains the switch where you can register your own object actors.
- `src/actors/` is where you can create your own Excalibur actor classes. The included `createPlacementGraphic()` helper turns a Spritedeck object placement into a graphic you can use with `this.graphics.use()`.

To spawn a custom actor, give your Object Type an export key in Spritedeck, import your actor class in `addSpritedeckRoom.ts`, and add a matching case to the switch. For example, after creating and importing `MyActor`:

```ts
case 'myObject':
  scene.add(new MyActor(placement, vec(room.x ?? 0, room.y ?? 0)));
  break;
```

Use the placement's position, dimensions, graphics, and custom properties to initialize your actor. Subtract the room's origin to convert document coordinates into room-local coordinates.

## Build

```sh
npm run build
```

The production build is written to `dist/`. Run `npm run preview` to test it locally.

## Art

Two character assets included in this repository are from the free version of [Cute Fantasy RPG](https://kenmi-art.itch.io/cute-fantasy-rpg).

Please consider purchasing the full asset pack.