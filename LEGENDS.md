# Cronus · Legends of the island

## Release plan

Make each detour change something the player can do, someone they meet, or the city they can build. Keep the eight chapters and their ending intact. All activities are optional. Use existing places as entrances and keep the pottery palette, silhouettes and in-world dialogue.

1. **Divine gifts**. Give the seven playable figures different ways to cross terrain, protect people, harvest and fight. Keep existing story powers available.
2. **Living island**. Stagger timed calls for help, visits from traders, discoveries and festivals. Let the player choose which to pursue when two coincide. Pause timers with the game.
3. **Combat**. Connect water, fire, projectiles, terrain and destructible cover to damage and recovery. Telegraph the results and leave a way to repair crossings.
4. **Expeditions**. Connect six island sites to three-room paper stages. Build each around a different rule, with free retries and a lasting reward.
5. **Training**. Earn renown from chapters and optional feats. Offer separate paths for Zeus and specialization for the rest of the cast. Avoid mandatory grinding.
6. **Travel**. Add a mount, chariot, skiff fittings, open-water discoveries and playable voyages. Tie upgrades to races and exploration.
7. **Games**. Run eight repeatable competitions with opponents and bronze, wreaths and prizes that matter outside the stadium.
8. **Households**. Give residents personal ambitions, reactions and memories. Carry acts of rescue and rebuilding across generations.
9. **Kingdoms**. Extend the existing playable settlement with employment, food, public policy, trade, outposts and military decisions. Connect these to building placement, time and actual raids.
10. **Painted chronicle**. Paint each player's progress on a revolving amphora. Let them revisit memories and take an image away.
11. **Curiosities**. Hide seven discoveries in animal movement, weather, time of day, the water and quiet interactions.

## Order of work and acceptance

- First add backward-compatible state, island hooks, progression, world interactions and a compact accessible entry point.
- Build the real-time paper stages and competition controls, then connect outcomes to the island and chronicle.
- Extend Kingdoms while preserving the completion gate and player boundaries.
- Exercise old saves, controls, the campaign, expedition routes, prizes, realm economy and raids. Test desktop and touch layouts. Publish only to the game repository.

## Playing the expansion

Open **Legends** in the top bar or press **L** after the prologue. Begin in **Gifts**. Train with two starting renown, then use the gold action or press **H**. Cronus can harvest in a wide arc. Zeus can equip a learned path at any time. The original story controls still work.

- **Island** lists active events and expedition entrances. Follow a route on the same island. To reach the western forge, take the skiff first. For the Sunken Palace, follow the marker while sailing. Explorations pause during an expedition. Leaving a hall or contest returns to the entrance. Your prize is saved on victory, with no partial run to resume.
- **Games** leads to the stadium. Use the arrows or WASD to move, Space or E to act, and C to guard. Touch players can use the buttons under the board. Stand beside an object to use it and walk into the right-hand doorway after completing each hall. Walk left from a return door to backtrack.
- **Travel** lists fittings. Take barley to the mare and earn silver for a chariot. Search open water for four uncharted silhouettes. A merchant can reveal the routes. A raised sail improves race and sailing speed, rowers add endurance, and the bronze prow helps fight at sea.
- **Secrets** gives clues. Watch the light and listen for rain. Three silver buys bread for the village. On the battlefield, strike flint boulders or dry grass, draw charges into stone, guard near a shot to reflect it, and guard beside the span to drop or repair the deck. A heavy strike from the west approach can cut the island bridge too.
- **Pottery** shows your journey. Select a band to open its chapter. After finishing the campaign you can replay a chapter without overwriting the original. The PNG is a souvenir. Use the existing player saves to transfer progress.
- After the final feast, open **Kingdoms**, build a home and select **Council**. Convening is optional. Rotate jobs by tapping a resident. The city consumes one barley per two residents, rounded up, every 45 seconds of peaceful play. High contentment adds timber. Low contentment weakens the watch. Train guards as before, then choose a captain and formation. Rescuing the shepherd’s daughter unlocks Kora. Each distinct stadium victory also brings one gold per settlement.
- Build a market, then a harbor on an outer plot. Ships support traders and overseas settlements. Crete sends food, the western shore sends tiles and the lamps send gold. These are managed outposts of your city. Treaty income depends on ships. War calls a larger raid and victory brings ten gold.

## Regression checks

Run `node test-legends.mjs`, `node test-watch.mjs` and `node test-polis.mjs` for the rules. With Playwright and the game served locally, run `node test-island.cjs` and `node test-island.cjs mobile` to exercise controls, active events, saves and the old-save upgrade. The placement fixture is injected into the test browser only. The full campaign and Kingdoms checks are in `kingdom.cjs`.
