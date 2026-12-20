# The High Shore

The end of Chapter VIII opens a settlement for Zeus. Choose **Build a kingdom as Zeus** at the feast or on the completed journey’s map. To play the builder independently, skip the prologue and choose **Codex → Kingdoms · Build as Zeus**. These are entrances to the same player list.

Each player names a separate kingdom. Your first visit to a kingdom from a completed journey gives Zeus a gold sash and supplies for a house. This gift happens once per kingdom. If you have wood, flint, clay or barley left, **Supply boat** lets you review and transfer those materials from your satchel. The transfer removes the listed supplies from the story. The kingdom works without them.

## Playing

* Choose a supply along the top to walk to the nearest ready source and gather it. You can queue more trips while Zeus works. The land has 35 renewable deposits. Wood and clay are enough for a first house.
* Tap the ground to walk, drag to look around, and use the lightning icon to centre the camera. Arrow keys and WASD step along the diagonal lanes. E gathers and B opens building plans. Scroll the plans horizontally to see more.
* Choose a plan and tap a plot for a preview. Gold marks a valid footprint. Check the cost before choosing **Build here**. Keep a lane to every resource and building. With the keyboard, move the outline with the arrows and confirm with Enter. Escape cancels.
* Tap buildings to move them for free or reclaim their construction materials. Paint the roofs. Add an upper floor for a second household. Plant flowers and cypresses, light the lanes with braziers, and pave paths for faster travel.
* Plant barley or olives. A well within three plots doubles the yield. Each resident can tend an available plot, bringing extra produce home. Crops and supplies renew during play.
* Build a kiln and fire two clay and one wood. Collect three roof tiles when it cools. At a market, trade two barley for four supplies of your choice. A sanctuary unlocks **Call rain** or V. The storm renews all deposits and crops every 45 seconds when called.
* With four residents and a sanctuary your settlement becomes a City of the Sky. You can keep building.

## Saves

The game stores names and settlement data locally under the Kronos origin in this browser. A player name selects a save slot on the device. It is not a login. People using the same browser profile can see the same list. There is no cloud sync.

Completed actions save immediately. The position and settlement clock also save every two seconds and when leaving. A refresh while building reopens that kingdom in the tab. An unfinished action can be tried again. **Island** returns to the campaign. Refreshing still resets the campaign.

Use **Kingdoms → Export** to back up a settlement before changing devices, clearing site data or leaving private browsing. **Import a copy** creates a new slot and preserves the original. If browser storage is unavailable, export before leaving.

## Verification

Serve the repository over HTTP and set KRONOS_URL to its root. With Playwright and Chromium available, run `node kingdom.cjs` and `node kingdom.cjs mobile` to exercise the on-screen controls, refresh and separate save slots. The full campaign test in `smoke.cjs` includes the feast and supply boat. Run `node test-polis.mjs` with Node 24 to grow a settlement, check all plans, verify connected paths and test backup validation without a browser.
