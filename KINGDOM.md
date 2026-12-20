# The High Shore

The end of Chapter VIII opens a settlement for Zeus. Choose **Build a kingdom as Zeus** at the feast or on the completed journey’s map. Kingdoms unlock separately for each player after all eight chapters. The Codex can reopen them once earned.

Each player names a separate kingdom. Your first visit to a kingdom from a completed journey gives Zeus a gold sash and supplies for a house. This gift happens once per kingdom. If you have wood, flint, clay or barley left, **Supply boat** lets you review and transfer those materials from your satchel. The transfer removes the listed supplies from the story. The kingdom works without them.

## Playing

* Choose a supply along the top to walk to the nearest ready source and gather it. You can queue more trips while Zeus works. The land has 35 renewable deposits. Wood and clay are enough for a first house.
* Tap the ground to walk, drag to look around, and use the lightning icon to centre the camera. Arrow keys and WASD step along the diagonal lanes. E gathers and B opens building plans. Scroll the plans horizontally to see more.
* Choose a plan and tap a plot for a preview. Gold marks a valid footprint. Check the cost before choosing **Build here**. Keep a lane to every resource and building. With the keyboard, move the outline with the arrows and confirm with Enter. Escape cancels.
* Tap buildings to move them for free or reclaim their construction materials. Paint the roofs. Add an upper floor for a second household. Plant flowers and cypresses, light the lanes with braziers, and pave paths for faster travel.
* Plant barley or olives. A well within three plots doubles the yield. Each resident can tend an available plot, bringing extra produce home. Crops and supplies renew during play.
* Build a kiln and fire two clay and one wood. Collect three roof tiles when it cools. At a market, trade two barley for four supplies of your choice. A sanctuary unlocks **Call rain** or V. The storm renews all deposits and crops every 45 seconds when called.
* With four residents and a sanctuary your settlement becomes a City of the Sky. You can keep building.

## Town watch

A first raid arrives about three minutes after the first house. Open **Watch** to prepare, see your guards or signal an early raid. The 25-second warning gives residents time to shelter. Centre the camera on the landing to see the attack. Raids pause when you leave and resume when you return.

* Build stone walls around homes and leave a gate for friendly traffic. Keep resource paths accessible.
* A barracks lets you hire three guards at two barley and one wood each. Build a second barracks to reach six.
* Tap a red shield to direct the guard and strike. Zeus approaches if necessary. Space or Lightning targets the nearest attacker. A sanctuary lets strikes arc to nearby raiders.
* Defend at least one home and defeat the raiders before they withdraw. Residents and the guard recover. Repair each damaged structure with one flint. Losses cost up to three barley and leave the town standing.

## Player saves

After the prologue, choose **Saves**. Local players have separate slots. Refresh restores the last safe checkpoint and can reopen the active kingdom in that tab. Use **Save now** before leaving. During a battle or crossing the last stable checkpoint remains available.

Choose **Sign in with Puter** for automatic account sync. The first sign-in can copy your local game to an empty account. An existing account opens its own save. Check for **Synced with Puter** before changing devices and use the same account and game address on the other device. Sign out on shared devices. Local slots are visible to others using the same browser profile.

A pending upload stays cached on the device if storage is available. Reconnect and retry. If a different device changed the save, use **Load cloud copy** to accept that version. Avoid playing the same account on two screens at once. **Export** and **Import a copy** back up individual kingdoms after story completion. Earlier local settlements can be claimed after the unlock.

[Sign-in](https://docs.puter.com/Auth/signIn/) and [cloud storage](https://docs.puter.com/KV/set/) use the player's Puter account. No player data is committed to GitHub.

## Tests

Serve the repository over HTTP and set KRONOS_URL to the root. Run `node smoke.cjs`, `node smoke.cjs mobile raid` and `node smoke.cjs fixture` with Playwright installed. Run `node test-watch.mjs` and `node test-polis.mjs` for the simulation. `node test-cloud.cjs` uses a test double for account isolation and device handoff.
