# Psia Przystań · Paw Haven

[Zagraj / Play](https://bkotrys.github.io/advent-of-slop-19-your-own-sims/) · [Advent of AI Slop, dzień 19](https://advent-of-slop.quesma.com/day/19/)

Załóż rodzinę z jednym do czterech psów. Klikaj portrety, żeby przejąć sterowanie. W dzienniku otwórz **Przygodę** i rusz na Szlak Złotej Łapy. Możesz też po prostu mieszkać w miasteczku, uczyć psy sztuczek i poznawać sąsiadów. Gra jest domyślnie po polsku. Przycisk **EN** zmienia język.

Choose a human and up to four dogs. Rotate the 3D preview, pick a coat, age and temperament for each dog, then pose the whole family together. Eight breeds live here, including a black Siberian husky, Hungarian vizsla, whippet and miniature schnauzer. Explore nine districts, adopt dogs, work, furnish a home, make friends and play the 12 chapters of the Golden Paw Trail. Dogs grow from puppies to seniors and stay in the family. The town stays open after the story ends.

## Controls

- Click or tap the ground to move. WASD and the arrow keys also work. Choose a portrait or use 1–5 to change characters.
- Tap a dish to feed a dog, a bed or a bench to nap, or a bathtub to wash. The kitchen feeds the human. The shelf opens the journal. Water your garden to grow daisies, sunflowers, carrots, berries and pumpkins.
- Drag to pan, pinch or scroll to zoom, press Q/E to rotate and C to center. M opens the map, J opens the journal and Space pauses.
- Select the place name for local activities. Jump with Space on the agility course. Use 1–4 or tap the buttons in the scent game and trick show. While playing fetch, move the pointer to preview the landing spot, tap to throw or let the human aim.
- At the lake, tap a duckling or steer with the arrow keys. Lead all three to their mother for a reward. Space toggles a guided route and Escape returns to the pier. A swim without collecting the ducklings still counts toward the story.
- Press P or tap the camera to take a portrait. Choose a pose and the meadow, party, night sky or current location. Drag to turn or reframe, pinch or scroll to zoom, C to reset and Escape to return. Save the finished picture as a high-resolution PNG.

A WebGL 2 browser runs the entire simulation. One household is saved in this browser’s local storage. Starting a new family replaces it after confirmation. Clearing site data removes it. Photos are generated locally.

## Sources and production

- The [Advent template](https://github.com/QuesmaOrg/advent-of-slop-template) supplies the calendar badge and publishing workflow.
- The 3D models, hand-authored skeletons, gait and reach solvers, portrait fur, map geometry, procedural animation, navigation and game logic are original TypeScript using [Three.js](https://threejs.org/). Sound effects and music are synthesized with [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API).
- The opening scene, portraits and illustrated map were generated for this game with the built-in OpenAI ImageGen tool. [Asset names and prompts](./artwork.txt) are included. The share image is a screenshot of the running game.
- [Lucide](https://lucide.dev/) supplies interface icons. [Baloo 2](https://fontsource.org/fonts/baloo-2) and [Nunito](https://fontsource.org/fonts/nunito) are bundled through Fontsource.

## How it was made

OpenAI Codex used the `gpt-6.3-astra` model for implementation, simulation testing and visual checks with Browser Use and Chrome. At the pre-publication checkpoint, the Day 19 session counters recorded 116,394,229 input tokens (114,960,850 cached) and 406,898 output tokens, totaling 116,801,127 tokens. The counts include repeated context reads.

Use the Node version in `.nvmrc` and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm stress
pnpm build
pnpm preview
```

Tests cover gait and paw placement, alignment at the food bowl, taking turns with meals, shared sleep and furniture, street geometry and visibility, framing and coat selection, coordinated interaction between all 32 human and breed pairings, catch and retrieval, swimming, rescue routes and water clearance, animal behavior, relationships, adoption, spending, story progression, competitions, aging and recovery of saved games. The stress run plays 1,000 seeded commands and checks movement and needs. GitHub Actions runs tests and builds the site on every push to `main`, then deploys `dist/` to Pages.
