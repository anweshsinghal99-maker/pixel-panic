# Pixel Panic | Temple Runners

**[Play Pixel Panic in your browser](https://anweshsinghal99-maker.github.io/pixel-panic/)** · [Play the original 3D version](https://anweshsinghal99-maker.github.io/pixel-panic/3d.html)

Choose one of four runners, dodge three guardians and collect nine crystals in 60 seconds. Each run starts with a cannon launch into a new temple maze.

[![Pixel Panic temple maze](assets/temple-preview.jpg)](https://anweshsinghal99-maker.github.io/pixel-panic/)

## Run locally

Double-click **index.html** in Chrome, Edge or Firefox. No installation, build, internet connection or account is needed. Click Play to unlock audio. For an event kiosk, use F11 for fullscreen.

For a consistent storage origin, open a terminal in this folder and run `python -m http.server 8080 --bind 127.0.0.1`. Visit http://127.0.0.1:8080 and keep that terminal open. Stop with Ctrl+C. Best scores, settings and the tutorial flag are stored per browser and origin. Private browsing and file URLs can have limited persistence.

## Play

The gold cannon launches your runner onto a random junction during the countdown. The turquoise cannon fires two crystals, then launches a replacement immediately after each pickup until nine have been fired. Watch the satchel fill as you collect them. Each restart generates a connected maze with no dead ends, new enemy positions and fresh landing zones. The 60-second clock starts after both opening crystals land.

Collect nine crystals before 60 seconds expire. Avoid the red hunter, violet interceptor and cyan patrol drone. Watch for the red proximity ring. The last 15 seconds trigger Panic Mode.

- Use WASD, arrow keys or swipe. Tap a direction once to keep moving. Queue turns ahead of intersections. Reverse at any time.
- Classic has balanced movement. Cyber is faster. Glitch boosts for 2.3 seconds every 9 seconds. Shadow passes through enemies for 1.8 seconds every 12 seconds. Press Space or tap the ability label.
- Press P or Escape to pause. Use the speaker for separate music and effects switches. Click the trophy for the local top five.
- Each crystal starts at 100 points. Each successive pickup less than four seconds later increases the multiplier by one. Winning adds 10 points per remaining second rounded up.

## Deploy

Use this folder as the Vercel project root. Import it as a static project with the Other preset, no build command and the root as the output directory. Alternatively run `vercel` here using an authenticated Vercel CLI. The included vercel.json selects static hosting.

## Source

- index.html and style.css define the responsive shell.
- assets/temple.js draws the jungle, stonework, torches, launchers and satchel. assets/art.js contains original pixel lettering, sprites and crystal artwork.
- js/maze.js builds the walkable graph and handles grid travel. js/player.js and js/enemies.js implement movement, abilities, difficulty and shortest-path AI.
- js/state.js owns round data and storage. js/engine.js advances the simulation in substeps, resolves collisions and pickups, and runs the single animation loop.
- js/render.js draws the cached maze, effects and particles. js/ui.js handles screens, controls and scores. js/audio.js synthesizes the original looping music and effects in real time.

Classic scripts are loaded in dependency order so local file launch works without an HTTP server.

