# The island on foot

Start a story or continue an existing journey. The island's new trails are optional. The campaign, its ending and the Kingdoms unlock still follow the same chapters.

## The potters’ road

Find the cracked jar beside the first bend east of Gaia. Use Interact or follow **Legends → Island → The potters’ road**. Walk to each painted shard and land a jump on the handprint. At the cistern, strike the cracked stone and carry water from the spring. At the boatyard, light three lamps with live coals. An extinguished coal can be replaced at the kiln.

Each stop saves a memory and changes the scenery. The road pays out provisions, double flax harvests, then a sail and silver. Look in the Island journal to reread the family’s account.

## Reading the landscape

- Jump beside living olive trees for provisions. A tree needs 95 seconds of exploration to bear again.
- Follow the red cords and the painted potsherds across the northern hills. Land beside marked trunks and release a charged strike by split flint. The four pieces tell the story of a family from the quarry.
- From chapter two, read the painted jar. At each household stone, work out which sign fits the story. Pick it up by walking over it, carry it back and strike the carving. Trace all three seals in order at the Sealed Vault and strike the door.
- Listen for village calls. Carry water to fires, salvage beams, protect the fold, beat the tide to the wreckage, break open a buried lock or defend and repair the forge. The people you help remember. Leaving a call grants no prize.

Walk with WASD or arrows, or tap the ground. Jump with Q and strike with Space. Hold and release for a heavy blow. Escape or Leave abandons the active trail. Completed steps of the potters’ road, signed stones, discoveries, rescues, records and prizes use the existing journey save. A reload restarts the current encounter. No story materials are lost.

## Fields and halls

The eight competitions and the expeditions take over the same 3D play area. The world clock waits. Move or act to start. Use the arrow controls, WASD or the directional buttons. Space or E acts and C guards. Drag on the field to aim a throw or arrow and release to launch. The first victory in each event earns extra silver. A browser without WebGL keeps the atlas and its original accessible challenges. The potters’ road is available in 3D mode.

## Checks

Run `node test-world.mjs` and `node test-legends.mjs` for the field rules and hall routes. With Playwright available and KRONOS_URL pointing at the server, run `node test-world.cjs`, `node test-world.cjs mobile`, `node test-island.cjs`, `node smoke.cjs fixture mobile` and `node kingdom.cjs`. The tests inject setup helpers only in the browser’s local copy.
