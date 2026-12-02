# garden-harvest-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kingbuno-source/garden-harvest-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kingbuno-source/garden-harvest-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Garden Harvest — 12 beds, 6 crops with different growth schedules (1 to 5 days), 4 seasons in a 30-day run, a watering can with a 100-point meter, aphids and weeds to clear, a 6-seed shop, 3 daily quests, a harvest basket, end-of-day summaries and a final score screen. Plant on the season's bonus crop for ×2 sell value, keep the soil wet so crops grow, and sell the harvest before the Autumn run ends.

## Run it

```sh
# serve the game folder with any static server, then open it in desktop Chrome
python3 -m http.server 8080 --directory game
# or just open game/index.html directly in Chrome
```

Play with mouse and keyboard: click a bed to plant, W waters, E harvests, R nets pests, Q is the trowel, 1–6 pick a seed, Space ends the day. WebAudio bleeps, no network, no build step — every file the game loads lives under `game/`.

## How it plays

- **12 beds, 6 crops:** Lettuce (1 day), Carrot (2), Tomato (3, regrows), Corn (4), Strawberry (4, regrows), Pumpkin (5). Each crop has a favourite season that doubles its sell price.
- **Water and soil carry between days:** moisture decays 18 points a night; dry beds stall. The can holds 100 and refills free at the well.
- **Pests and weeds:** aphids eat a day of growth, weeds halve it — click them away for +5 score each.
- **Daily quests:** harvest 6 crops, earn 150 coins, water 8 beds — each pays a coin bonus.
- **30-day run:** Spring, Summer and Autumn, 10 days each, then a final score screen with coins earned, crops harvested and quests done.

---

<sub>Entered on [make.fun](https://make.fun/?ref=tj9qhgkg&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
