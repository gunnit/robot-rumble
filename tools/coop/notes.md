STATUS — Robot Jungle and Vigo Hills share one online room on GitHub Pages, with a separate Render room service.

## Room and mission

The public entry is https://gunnit.github.io/robot-rumble/#online. The host runs the game at its normal tick rate. Each input carries a sequence number for the current pairing and travels over the relay and a direct WebRTC data channel when available. The host applies each press once, in order. With older clients or relays, controls use the WebSocket alone. A direct WebRTC canvas track carries the picture. While it connects, or when the network blocks it, the room forwards compressed frames with a small acknowledgement window. Both browsers synthesize the music and game sounds locally.

Rooms live in memory with one host and one guest. A guest departure freezes the host simulation until someone rejoins the same code. A guest who loses their connection gets a rejoin button. Refreshing a joined guest tab keeps its invite. Codes can be typed or pasted with a space or dash between the two groups. Closing the host ends the room. A service restart also ends its rooms. The host tab must stay open in the foreground during play.

After Robot Jungle, Ines presses Enter on the victory screen to start Vigo Hills. The score carries over. Both heroes get full hearts, three shared revives and their starting weapons. Enter after Vigo Hills restarts the campaign. The room code, input channels and shared picture persist across both transitions. Vigo's opening shows both heroes coming out of the house. Either can collect an animal's reward or take the single tractor seat. Down + Z parks the tractor for the other hero. The guest synthesizes Vigo's animal calls, attack warnings and tractor sounds from the host's tone and noise events.

## Local checks

From the project directory, run `npm ci --prefix online` and `node online/server.mjs` (port 8124). Serve the game with `python -m http.server 8123 --bind 127.0.0.1`. Open two separate browser contexts at `http://127.0.0.1:8123/dev.html` or rebuild and open the served index. Create a room, join from the second context, and move and fire independently. Close the guest while holding an arrow, then rejoin with the same code. Test the relay picture by disabling WebRTC in the test browser.

Set `RR_GAME` to the project path and run:

```sh
node tools/harness/harness.mjs sim --level 1 --seed 1 --extra tools/coop/pilot.js
node tools/harness/harness.mjs sim --level 1 --seed 1
node tools/coop/campaign-test.mjs
node tools/coop/vigo-combat-test.mjs
```

The co-op pilot should reach the shared win, free seven prisoners and report zero errors. The solo seed-1 reference takes 8,957 frames, with a score of 15,050.

The campaign test pilots both heroes through both bosses and exercises the victory buttons, farm checkpoint, guest animal reward and tractor controls. The Vigo combat test covers both heroes as targets, including the boss attacks. The solo Vigo seed-1 reference takes 9,872 frames and scores 32,300.

Run `node tools/coop/rescue-test.mjs` to check both heroes' rescue calls, release and pause interruptions, offscreen and checkpoint returns. After the three automatic revives are spent, the surviving hero can hold Down on the ground for 60 consecutive updates. The recalled teammate drops alongside them with two hearts and three seconds of protection. If both go down, the checkpoint retry takes over.

## Room service

Render's `robot-rumble-rooms` Node web service uses the free instance in Frankfurt. It builds from `online/` on main with `npm ci --omit=dev` and starts with `npm start`. Its health check is `https://robot-rumble-rooms.onrender.com/health`. The game uses `wss://robot-rumble-rooms.onrender.com/v1`. The lobby retries while the service wakes. Run the server locally for localhost pages. The public relay accepts the GitHub Pages origin.
