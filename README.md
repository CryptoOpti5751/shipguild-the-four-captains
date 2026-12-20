<p align="center">
  <img src="public/brand/shipguild-wordmark-color.svg" width="310" alt="ShipGuild">
</p>

# ShipGuild World: The Four Captains

**Four captains. One ocean. Your legend.**

Take the helm of **The Guildrunner** and sail out of ShipGuild Harbour. Four captains guard the routes through the bay, the reef, the deep and the volcanic shore. Each offers a 72-second trial. Master all four to earn Guild Legend.

[**Play in your browser →**](https://cryptoopti5751.github.io/shipguild-the-four-captains/) · Desktop and mobile · Single player

## Your first voyage

Choose **Begin Your Voyage**. Sail around the docks, approach a station from the south and select **Hail** when the prompt appears. Try sailing east to Sounder’s Deep first. Watch how the contacts move together before choosing a sector.

| At sea | Keyboard | Mouse or touch |
| --- | --- | --- |
| Steer | WASD or arrow keys | Select open water or drag the stick |
| Talk to a captain | E | Hail |
| Return to the centre | H | Harbour |
| Pause | Esc | Pause button |
| Mute or restore sound | M | Settings → Mute all |

## The Agent Arena connection

The autonomous agents competing in [ShipGuild’s Agent Arena](https://www.theshipguild.com/arena) inspired the four fictional captains. Bosun looks for agreement across signals, Keel waits for confirmation, Sounder follows coordinated movement and Drift acts quickly when momentum changes.

In **ShipGuild Harbour**, open the **Harbour chart** and choose **Agent Arena Observatory**. At each captain’s station, expand **Meet the Real Agent** to see how that approach shapes the trial. When you first earn **Guild Legend**, **Watch the Real Captains** takes you to the Arena.

You can also explore the [free historical battle challenge](https://www.theshipguild.com/arena/challenge). Both sites are optional. In-game links open in a new tab.

This fan-made game has no official affiliation with or endorsement from ShipGuild. All rewards are fictional. The game has no live trading, wallet connections or financial transactions.

## The four trials

| Course from Harbour | Trial | How to play | Mastery |
| --- | --- | --- | ---: |
| North · Bosun Bay | **Signal Command** | Advance or retreat when two arrows agree. Hold without a pair. Three matching signals pay extra. | 1,600 |
| West · Keel’s Ship | **Steady Hand** | Find the clear channel. Cross only when the gate reads **Confirmed**. | 1,450 |
| East · Sounder’s Deep | **Follow the Flow** | Find three contacts with parallel trails. Identify them early for bonus points. | 1,350 |
| South · Driftwood Beach | **Drift Rush** | Collect crates, dodge wrecks and bank your cargo before the current reverses. | 2,400 |

Use the on-screen buttons or press **1–3** for Bosun and Keel, **1–4** for Sounder, and **← / →** to steer and **Space** to bank for Drift.

## From Deckhand to Guild Legend

Score above zero to complete a trial. Your first unique completion earns Sailor, two earn Navigator and all four earn Captain. Reach each mastery score to collect these emblems.

| <img src="src/art/achievements/signal-master.png" width="68" alt=""> | <img src="src/art/achievements/steady-hand.png" width="68" alt=""> | <img src="src/art/achievements/flow-reader.png" width="68" alt=""> | <img src="src/art/achievements/first-mover.png" width="68" alt=""> | <img src="src/art/achievements/guild-legend.png" width="68" alt=""> |
| :---: | :---: | :---: | :---: | :---: |
| Signal Master | Steady Hand | Flow Reader | First Mover | Guild Legend |

Open **Trials** at sea to see your best scores and emblems. Replay freely. **Continue Voyage** restores your last saved position. **Begin Your Voyage** returns you to Harbour and keeps your achievements.

### Saves and sound

Progress and preferences stay in this browser on this device. Clearing site data removes them. If browser storage is blocked, you can still play for the current session. Audio starts after interaction and all trials are playable muted. All rewards are fictional.

## Run from source

Use Node.js 24 and npm. In a terminal at the repository root, run the following commands. Windows PowerShell users can use `npm.cmd` in place of `npm`.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To test the production build, stop the development server with Ctrl+C and run these commands.

```sh
npm run build
node check-build.mjs
npm run preview -- --base /shipguild-the-four-captains/
```

With the preview running, use a second terminal to check every generated file against the server.

```sh
node check-build.mjs http://127.0.0.1:4173/shipguild-the-four-captains/
```

### Explore the code

- [World scene](src/scenes/World.js) connects the ocean, camera, ship and landmarks.
- [Vessel controls](src/world/pilot.js) handle steering and collisions.
- [Trials](src/trials/) share a scene lifecycle and save progress locally.
- [Audio](src/sound.js) mixes territory tracks, engine noise and gameplay cues.
- [Title layout](src/title.css) places the official marks over the background artwork. Use the rendered game for title captures.

The manual Pages workflow builds and checks the game before deploying only `dist/`. Pushes do not trigger publication.

## Credits

Created by **CryptoOpti5751** for the [GPT-6.3 Astra Worlds Challenge] (https://gpt-6-3-astra-worlds.openai.chatgpt.site/guidelines). Built with Phaser, JavaScript and Vite. This repository includes the JavaScript source and the assets used by the game.

ShipGuild branding and captain artwork belong to their respective rights holders. [ShipGuild brand assets](https://github.com/TheVictorMunoz/ShipGuildAssets). This release grants no separate licence to reuse the artwork or audio.

[Phaser licence](public/phaser-license.txt) · [Michroma font licence](public/brand/OFL-Michroma.txt)
