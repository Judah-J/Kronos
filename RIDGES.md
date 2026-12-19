# Island paths and the palace

The eight chapters can be finished without solving any side quest. The mainland extends farther north, west and east. The harbour, southern shipping lanes and the opening near Gaia remain close to their original positions.

## Travelling east

- Walk above Metis’s Spring to reach the potters on foot. At the west bridgehead use the handline, catch the cord by the reeds, haul the deck and bind the two planks. Cross normally in either direction. A cart brings storage jars to the field market.
- Take the south path to the gorge. Release the line on the upswing with Interact, or choose assisted release. The net maker secures the return line. At the cape follow the eastern track down or slide from Swallows’ Ledge. Release the counterweight on the beach to open the ladder.
- Dive in the waterfall grotto to clear the millrace. One sheaf makes two rations at the water mill. The rear passage leads back to the spring. The lower Tide Cave rescue opens a skiff landing at the cove.
- The Watch Gate stands in the quarry prison wall. Freeing the prisoner silences the signal and provides a service entrance during the siege. The Bronze Gates farther north lead to the Cinder Path.

## Palace and settlements

At a doorway press Interact. Each house has a host or workbench and a south exit. In the palace, Map shows the rooms already explored, the current story stop and a route back to the entrance. For the feast visit the stores, gate court, gallery and courtyard. Return to the family rooms after hearing the oracle. Later audiences and the drawing of lots take place in the throne hall.

If the palace was fortified, break both hinges with charged strikes as Zeus or use the unlocked kitchen entrance. The courtyard clears before the challenge begins. Walls stay outside even after a defeat. The court is a separate playable floor with the same movement, conversation and combat controls as the island.

## Maintenance

- `ridges.js` defines the river channel and terrain relief. `districts.js` owns streets, building plots, palace fixtures and collision. Reserve lanes and doorways there before adding scenery.
- `terrain.js` paints paths into the ground. `paper-world.js` draws the crossings, villages, gate assemblies, palace and indoor furnishings. `survey.js` and `map.js` track discoveries for this page session only.
- Run `node smoke.cjs` and `node smoke.cjs fixture` against a local HTTP server. Add `mobile` to each command for touch layouts. Set `KRONOS_URL` to the server URL and `BROWSER_CHANNEL` to the installed Playwright browser channel if needed. The fixture suite injects test state in the browser only.
