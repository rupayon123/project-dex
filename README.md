# Project Dex

Rupayon Haldar’s personal portfolio. The [landing page](https://rupayon123.github.io/project-dex/) pairs a scrolling index with a project viewer. A separate [gallery](https://rupayon123.github.io/project-dex/projects.html) shows all eight projects together.

## Use the viewer

Scroll down the homepage, select a marker below the screen, use the previous and next buttons or swipe horizontally on the display. When the viewer has keyboard focus, the arrow keys also change projects. Open a screenshot using the expand button. Escape closes the enlarged image.

## Run locally

Open `index.html` or run `python3 -m http.server 8000` in this directory. There is no build step. Project descriptions, links and the gallery remain available without JavaScript. The viewer, motion-aware workbench, mobile menu and local theme choice use plain JavaScript.

Keep the entries in `index.html`, `projects.html` and the image catalog in `projects.js` in the same order. The workbench is position 00. The project count excludes it.

## Project images

- [MealMirror](https://github.com/rupayon123/MealMirror/tree/ebbfaf380e2242beeef42e9af3263e8e5d005d7e/docs/screenshots) supplies the original light and dark simulator captures.
- [PipHackLup](https://piphacklup.vercel.app/) shows its public homepage and demo dashboard.
- [Arduino Blocks Lab](https://rupayon123.github.io/arduino-blocks-lab/) shows the editor and simulated Uno running Blink.
- [GTA Free STEM](https://gta-free-stem.pages.dev/), [WeekZer0](https://rupayon123.github.io/weekzer0/) and [Job Assist](https://all-in-one-resume-builder-job-assis.vercel.app/jobs) use captures of their public web interfaces.
- [Schematics](https://github.com/rupayon123/Schematics/blob/main/templates/parts-list.md) shows the parts-list template. Lassonde Frosh has a text overview.

## Credits

The team uses sprites from [Pokémon Database](https://pokemondb.net/sprites). The [female Pikachu GIF](https://img.pokemondb.net/sprites/black-white/anim/normal/pikachu-f.gif) and [matching PNG](https://img.pokemondb.net/sprites/black-white/normal/pikachu-f.png) are served unchanged. [Sylveon](https://pokemondb.net/sprites/sylveon) uses the original Bank PNG. The six animated sprites switch to still images when reduced motion is requested.

Jersey 10 by the Soft Type Project Authors is bundled under the [SIL Open Font License](assets/type/OFL.txt). Pokémon and the Pokémon sprites belong to their respective owners. This independent portfolio has no affiliation with Pokémon.
