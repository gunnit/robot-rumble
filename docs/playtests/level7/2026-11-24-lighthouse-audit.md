# The Last Lighthouse playability audit

24–25 November 2026 · Robot Rumble, Mission 7 · Packaged offline HTML

## Belfry ascent and rooftop duel verified on 25 November

The Glassworks now leads into a 535-pixel vertical climb. Both heroes reached all ten landings using the ordinary keyboard controls. A fall after the refuge lit returned the player to that landing. The brass hoist waited for a ring, carried the hero up and could be called back from the lower dock. Pausing froze the climb and its clock. Ringing the crown bell saved the roof checkpoint before the duel began.

The Bell Heron now conducts a three-note carillon between two combat movements. Fixed danger lanes match the lit ropes, and both a timed bell and a shot at the knot can redirect a note. The performance survived an otherwise lethal opening volley. The continuous-fire test took 22.62 seconds from the end of the entrance to the finishing shot. All four automated fighting styles saw all three notes and reached mission victory. The winning burst-fire attempt took 39.32 seconds.

The revised package passed 118 Lighthouse checks, 37 campaign-flow checks and 21 Clockfang Cavern checks. In offline Chrome, Ines and Mathias climbed the tower, faced all three rooftop beats, rescued all eight keepers, and finished without a continue. Their records survived reload. The browser recorded zero runtime errors and zero external requests.

Verified package SHA-256 `9d903953daaab4a8a17b7cf2a2bf23463e7cb12577aac023de25afe7d596fc7e`.

## Enemy expansion verified on 25 November

The Spindle Spider, Prism Snail and Gale Puffin replace six repeat encounters. Each appears in its own chapter and returns on the lighthouse approach. In a full run with the fire button held, the orchard spider dropped onto its marked platform, the glassworks snail caught 11 shots on its shutter, and the first puffin’s gust remained visible for 26 frames. Separate input checks confirmed that a grounded hero could duck the entire gust and that a bell could lower the spider safely or open the snail’s shell.

The expanded package passed 90 Lighthouse checks, 37 campaign-flow checks and 21 Clockfang Cavern checks. Four combat strategies cleared it at normal damage. In offline Chrome, both heroes rescued all eight keepers without a continue, on routes that delivered zero and three pennants. Their three-star records survived reload. The browser recorded zero runtime errors and zero external requests.

Package SHA-256 `061cc19224f992ee2c3f850f0fd7fb1f573705759d3364b0c801cf9290820bc2`.

## Fixes verified on 24 November

The Manta can hurt a grounded hero only at the marked landing during its bank. A correctly timed bell turns that same dive into a harmless glide. The Heron and Manta now show when their counters open, and a reflected lightning fork travels back into the lighthouse lens. In five automated runs at normal damage, every strategy cleared the mission. Holding fire exposed the first crab rush, ram wave and Heron spear. Tapping the bell five times per second still let the Heron launch its spear and the Manta fire live bolts.

The skiff saves arrival as it dismounts. Repeating the former failure at x5316 and losing the last life put the hero back on the landing island on Continue. Walking left stopped on the visible pier at x5265, y216. Both heroes collected the first envelope at the original canopy-contact position. A later delivery awarded the difference in points and the newly earned heal exactly once.

An answering buoy near the quay gives players a harmless first spark to reflect. Mirror instructions now show recharge, and grounding either coil identifies the remaining one. Fern and Ollie run along their starting ledges and fall onto lower supports. The results painting now covers the frame. At 360 × 202 on a standard-density display, downscaling retains more of the lettering. Large-window gameplay and pause captures kept their original pixels.

All **58 Lighthouse checks**, **37 campaign-flow checks** and **21 Clockfang Cavern checks** passed. In separate offline Chrome runs, Ines cleared the mission with zero pennants and Mathias cleared with three. Both rescued all eight keepers, used zero continues and retained their three-star records after reload. The browser logged zero runtime errors and made zero external requests. These were automated keyboard runs. First-time player difficulty still needs a human playtest.

Verified package SHA-256: `1a16d94e0ea4f10a43a9fb5c5f9a82829c928d420d3a3f6098859238d7082524`.

## Original audit

Both heroes can complete the six chapters. The skiff, the glassworks and the Manta's lightning harness give the bell three distinct uses. The first fixes should address the Manta's misleading attack warning and the flight checkpoint. The biggest design improvement would be giving players a reason to read the boss cues.

## Gameplay defects

| Priority | What the player experiences | Reproduction and proposed correction |
|---|---|---|
| High | The Manta warns the player to clear its landing, then hurts them at takeoff. | During the banking attack, remain under the Manta at x10364. The only marker appears at x10114. The player loses a heart before the Manta moves, 250 game pixels from the marker. Show the danger at takeoff as well, or activate contact damage when the Manta reaches the marked zone. [Attack collision](../../../src/level7_enemies.js) · [Landing warning](../../../src/level7_enemies.js) |
| High | A game over on the landing pier repeats a completed flight and can withhold its delivery bonus. | The skiff dismounts at x5316. The dock checkpoint activates at x5346. After a zero-mail landing, staying on the pier until game over returned the hero to the launch. A three-pennant delivery on the retry awarded pickup points and zero landing points. Commit the checkpoint on dismount, together with the delivery reward. [Docking and payout](../../../src/level7_skiff.js) · [Checkpoint](../../../src/level7.js) |
| Medium | Walking left from the dock takes the hero below the screen. | Hold Left for about two seconds after dismount. The hero's feet settle at y292 on a 270-pixel canvas, leaving only the top of the character visible. Walking right recovers. Give the pier a visible turnaround or a physical edge. [Ground profile](../../../src/level7.js) · [Dismount state](../../../src/level7_skiff.js) |
| Medium | A pennant can pass through the middle of the kite canopy without counting. | At the first pennant, x3738, the craft was at y159. The envelope overlapped the canopy and the tally stayed at zero. Extend collection to the visible sail or give the hull a visible mail catcher. [Canopy](../../../src/level7_skiff.js) · [Pickup bounds](../../../src/level7_skiff.js) |

## Encounter balance

The times below cover active combat from the end of each entrance to the finishing hit. Every run used normal damage. These are scripted input comparisons. Human first-play difficulty remains unmeasured.

| Keyboard strategy | Bell Heron | Storm Manta |
|---|---|---|
| Hold fire, ring at required machines, use no grenades | 3.40 seconds. One chime. | 9.75 seconds. Fan, bank and lightning fork appeared. Two hits taken. |
| Hold fire, approach closely, ring five times per second regardless of cues | 2.90 seconds. Zero attacks released. | 6.47 seconds. One fan appeared. Zero hits taken across both fights. |
| Fire in short bursts, jump occasionally and use no parries | 8.60 seconds. All three attacks appeared. | 33.43 seconds on the winning attempt, after one continue. |

The bell recharges in 50 frames and a successful interrupt stuns a boss for 64. Repeated taps can therefore suppress most of the finale without requiring the player to recognize an attack. Keep well-timed counters rewarding and give at least one signature attack a visible payoff even when countered. For example, a reflected lightning fork could strike the Manta's harness and expose a clasp. [Bell recharge](../../../src/level7_signal.js) · [Boss stun](../../../src/level7_enemies.js)

In one continuous-fire run, all eleven quay crabs and all six squall rams died before beginning their warnings. Even the intermittent-fire run produced zero ram shockwaves. Introduce one ram in a position where the player can see its first wave and practice jumping or ringing. [Ram attack timing](../../../src/level7_enemies.js)

## Teaching and presentation

- **Introduce the projectile counter earlier.** The quay teaches the bell as a switch. The first direct combat instruction appears during a boss encounter, and the lamp-charge message appears after a successful counter. A single slow shot from the first Coil Kite would give the player a safe opportunity to learn what the bell can do. [Combat hint](../../../src/level7.js) · [Counter feedback](../../../src/level7_signal.js)
- **Give the last action priority in puzzle feedback.** At mirror I, “TAP V” remains visible during recharge. A second tap nine frames later did nothing. After the first door coil grounded, the generic instruction hid the specific one-coil confirmation. Show recharge or the successful action before repeating the general instruction. [Puzzle messages](../../../src/level7_signal.js)
- **Let elevated keepers leave by their platforms.** Fern moved from y125 to y225 in one frame when her rescue animation ended. The shared escape behavior snaps fleeing keepers to ground height. Let her run to the ledge and fall from its edge. [Keeper placement](../../../src/level7.js) · [Escape behavior](../../../src/engine.js)
- **Finish the results-screen background.** At mission clear, a strip of the combat HUD peeks out above the dawn painting and brick floor shows below it. Fill the whole results canvas or retain the cinematic borders. [Fleet painting](../../../src/level7_story.js) · [End sequence](../../../src/level7_story.js)
- **Check small-window text.** At 360 × 202 CSS pixels on a standard-density display, the pixel font loses strokes in “V BELL” and the mirror directions. At 960 × 540 these labels were legible. This scaling behavior also affects the wider campaign. [Canvas sizing](../../../src/core.js)

## Verification

Eight instrumented campaign runs exercised different combat policies. Two additional accelerated offline Chrome runs drove the real keyboard handlers from the mission menu through victory, one for each hero. Both rescued eight keepers. One delivered zero pennants and the other delivered all three. The best score and star record survived a page reload in both cases. The campaign awards its third star for clearing without a continue, so pennants contribute a separate delivery goal. [Campaign scoring](../../../src/engine.js)

All 25 Lighthouse regression checks and 37 campaign-flow checks passed. Both puzzle gates could be solved after walking back from the closed door. Rescuing the same keeper again gave no duplicate points or health. The offline Chrome runs logged zero runtime errors and zero external requests.

Audited package SHA-256: `c3e8b9bc08ce1eec503da6f8da20c00f913ee38c4bf7d832aa53b6f46664ecab`.
