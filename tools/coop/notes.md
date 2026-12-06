STATUS — Online Robot Jungle runs on GitHub Pages with a separate Render room service.

## Room and mission

The public entry is https://gunnit.github.io/robot-rumble/#online. The host runs the game at its normal tick rate. The guest sends held actions and new presses. A direct WebRTC canvas track carries the picture when available. While it connects, or when the network blocks it, the same secure WebSocket room forwards compressed frames with a small acknowledgement window. Both browsers synthesize the music and game sounds locally.

Rooms live in memory with one host and one guest. A guest departure freezes the host simulation until someone rejoins the same code. Closing the host ends the room. A service restart also ends its rooms. The host tab must stay open in the foreground during play.

## Local checks

From the project directory, run `npm ci --prefix online` and `node online/server.mjs` (port 8124). Serve the game with `python -m http.server 8123 --bind 127.0.0.1`. Open two separate browser contexts at `http://127.0.0.1:8123/dev.html` or rebuild and open the served index. Create a room, join from the second context, and move and fire independently. Close the guest while holding an arrow, then rejoin with the same code. Test the relay picture by disabling WebRTC in the test browser.

Set `RR_GAME` to the project path and run:

```sh
node tools/harness/harness.mjs sim --level 1 --seed 1 --extra tools/coop/pilot.js
node tools/harness/harness.mjs sim --level 1 --seed 1
```

The co-op pilot should reach the shared win, free seven prisoners and report zero errors. The solo seed-1 reference takes 8,957 frames, with a score of 15,050.

## Room service

Render's `robot-rumble-rooms` Node web service uses the free instance in Frankfurt. It builds from `online/` on main with `npm ci --omit=dev` and starts with `npm start`. Its health check is `https://robot-rumble-rooms.onrender.com/health`. The game uses `wss://robot-rumble-rooms.onrender.com/v1`. The lobby retries while the service wakes. Run the server locally for localhost pages. The public relay accepts the GitHub Pages origin.
