# The Bronze Gates

## Encounter plan

Place the encounter at Chapter VIII’s existing lit-lantern objective, between Hermes's descent and Persephone's reunion. Keep the same chapter indices and saved destinations. Follow the established paper cutout style. Keep every threat readable without sound or color. The guardian survives.

1. **The Awakening** — Run right, escape claw strikes and jump over collapsing ledges. Losing the light or all hearts restarts this phase.
2. **Three Heads** — Jump the low bite, duck the venom and flash the lamp as the roar lands. A clean defense breaks a chain. The rematch has six chains.
3. **The Pursuit** — Run automatically. Duck falling arches and leap rubble and gaps while the hound closes in.
4. **The First Bloom** — Defend to wake each seed. Reach it, plant roots and open the gate. The heads bow as the cave fills with daylight.

## Controls and rewards

Move with A/D or arrows, jump with Q, duck with S, flash or bloom with Space, V or E. Tap controls work throughout. Escape or P pauses. A checkpoint at each new story phase keeps retries free. A chapter replay runs in the existing temporary save.

After the harvest, Persephone's lantern restores crops and health on a 15-second interval. Each kingdom receives a statue plan and three obsidian shards. Spend one on a wall to halve raid damage or two at a Cerberus statue for stronger weapons throughout the watch. Each harder rematch at the Bronze Gates earns two more. Settlements record the cumulative grant to prevent duplicate payments on reload. A completed legacy save can visit the gates without replaying Chapter VIII.

## Checks

Run `node test-hound.mjs` for timing and idle checks. Set KRONOS_URL to a running copy of the site and run `node test-gates.cjs`, `node test-gates.cjs mobile` and `node smoke.cjs` with Playwright. The test-only positions exist in intercepted browser responses. No test save is part of the game.
