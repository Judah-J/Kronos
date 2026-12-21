# The High Shore

The end of Chapter VIII opens a settlement for Zeus. Choose **Build a kingdom as Zeus** at the feast or on the completed journey’s map. Kingdoms unlock separately for each player after all eight chapters. The Codex can reopen them once earned.

Each player names a separate kingdom. Your first visit to a kingdom from a completed journey gives Zeus a gold sash and supplies for a house. This gift happens once per kingdom. If you have wood, flint, clay or barley left, **Supply boat** lets you review and transfer those materials from your satchel. The transfer removes the listed supplies from the story. The kingdom works without them.

## Playing

* Choose a supply along the top to walk to the nearest ready source and gather it. You can queue more trips while Zeus works. The land starts with 35 renewable deposits. Wood and clay are enough for a first house.
* Tap the ground to walk, drag to look around, and use the lightning icon to centre the camera. Arrow keys and WASD step along the diagonal lanes. E gathers and B opens building plans. Scroll the plans horizontally to see more.
* Choose a plan and tap a plot for a preview. Gold marks a valid footprint. Check the cost before choosing **Build here**. Keep a lane to every resource and building. With the keyboard, move the outline with the arrows and confirm with Enter. Escape cancels.
* Tap a flint outcrop to mine it normally or choose **Clear rocks** and confirm. Cleared ground stays empty, even after rain. Build on it immediately or leave it open. With no outcrops, the flint button sends Zeus to collect beach pebbles.
* Use **Rotate** or **R** on a building or its preview. The gold direction marker turns a quarter turn. Moving, painting or upgrading preserves the direction. Connected walls and gates align automatically until you set a direction.
* Tap buildings to move them for free or reclaim their construction materials. Paint the roofs. Add an upper floor for a second household. Plant flowers and cypresses, light the lanes with braziers, and pave paths for faster travel.
* Open **Workers**, tap a household, or select a resident. Assign wood, flint, clay or barley. Residents walk out, gather a load and bring it back before your stock increases. Each upper floor adds a worker. Selecting a council profession replaces a gathering assignment and vice versa. Workers shelter when sails are sighted.
* Plant barley or olives. A well within three plots doubles the yield. Each resident can tend an available plot, bringing extra produce home. Crops and supplies renew during play.
* Build a kiln and fire two clay and one wood. Collect three roof tiles when it cools. At a market, trade two barley for four supplies of your choice. A sanctuary unlocks **Call rain** or V. The storm renews all deposits and crops every 45 seconds when called.
* With four residents and a sanctuary your settlement becomes a City of the Sky. You can keep building.

## Town watch

A first raid arrives about three minutes after the first house. Open **Watch** to prepare, see your guards or signal an early raid. The 25-second warning gives residents time to shelter. Centre the camera on the landing to see the attack. Raids pause when you leave and resume when you return.

* Build stone walls around homes and leave a gate for friendly traffic. Keep resource paths accessible.
* Each barracks allows three recruits, up to six per kingdom. Select a troop type and choose **Train**. Each barracks remembers its last choice. A spearman costs two barley and one wood, an archer costs two barley, two wood and one flint, and a horseman costs four barley, two wood and two flint. Spearmen hold the line, archers shoot over walls and cavalry gain damage on a running charge. Use **Release** to free a slot.
* Tap a red shield to direct the guard and strike. Zeus approaches if necessary. Space or Lightning targets the nearest attacker. A sanctuary lets strikes arc to nearby raiders.
* Defend at least one home and defeat the raiders before they withdraw. Residents and the guard recover. Repair each damaged structure with one flint. Losses cost up to three barley and leave the town standing.

## Sailing and raids

Build a house, kiln, market and coastal harbor. Choose **Sail** and outfit your first ship with four wood and one roof tile. The fleet is shared with the council. Each additional ship adds four cargo spaces. You can sail alone or take the soldiers you have trained. The three settlements are computer-controlled. No other player’s town is affected.

| Destination | Local supplies | Defenders | Treasury |
| --- | --- | --- | --- |
| Amber Strand | Barley and timber | 3 | 6 gold |
| Flintwatch | Flint and clay | 5 | 10 gold |
| Cape of Ash | Pottery clay and roof tiles | 7 | 16 gold |

* Tap the objective to see the island. Choose the lightning icon to find Zeus. Tap golden supply marks, a material in the top bar or **Gather** (E). The top counts show cargo while away.
* Tap a defender or use **Lightning** (Space). **Storm** (V) staggers nearby defenders. **Regroup** recalls troops to Zeus. **Advance** sends them against nearby enemies.
* Take the treasury after defeating the defenders, or leave with collected materials at any time. Gold uses no cargo space. Choose **Sail home** (H) and reach your ship to unload. A rescue returns half of each material, rounded down, without treasury gold.
* Home time pauses during the voyage. A refresh retains your island, surviving units and cargo. **Story** leaves the kingdom without unloading. Reopen that kingdom to resume the voyage. A plundered island restocks after 90 seconds at home, a gathering trip after 45 seconds and a rescue after 25 seconds.

## Player saves

After the prologue, choose **Saves**. Local players have separate slots. Refresh restores the last safe checkpoint and can reopen the active kingdom in that tab. Use **Save now** before leaving. During a battle or crossing the last stable checkpoint remains available.

Choose **Sign in with Puter** for automatic account sync. The first sign-in can copy your local game to an empty account. An existing account opens its own save. Check for **Synced with Puter** before changing devices and use the same account and game address on the other device. Sign out on shared devices. Local slots are visible to others using the same browser profile.

A pending upload stays cached on the device if storage is available. Reconnect and retry. If a different device changed the save, use **Load cloud copy** to accept that version. Avoid playing the same account on two screens at once. **Export** and **Import a copy** back up individual kingdoms after story completion. Earlier local settlements can be claimed after the unlock.

[Sign-in](https://docs.puter.com/Auth/signIn/) and [cloud storage](https://docs.puter.com/KV/set/) use the player's Puter account. No player data is committed to GitHub.

## Tests

Serve the repository over HTTP and set KRONOS_URL to the root. Run `node smoke.cjs`, `node smoke.cjs mobile raid` and `node smoke.cjs fixture` with Playwright installed. Run `node test-watch.mjs`, `node test-polis.mjs` and `node test-expeditions.mjs` for the simulation. Use `node test-fleet.cjs` and `node test-fleet.cjs mobile` for the raid controls. `node test-cloud.cjs` uses a test double for account isolation and device handoff.
