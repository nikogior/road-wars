# Cyprus Quest

Discover Cyprus in a game. Drive a little virtual car around the island, check in at real castles, monasteries, beaches, mountain villages, tavernas and cafés, collect passport stamps, finish quests, and challenge other players. No GPS needed: everything happens on the map.

Play: **https://nikogior.github.io/road-wars/** (once GitHub Pages is on for this repository)

## What's in it
- **Explore:** more than 70 hand-picked highlights across the whole island, plus live restaurants, cafés, bakeries, wineries, beaches, viewpoints, museums and sights from OpenStreetMap. Zoom in to load them. Photos and short descriptions come live from Wikipedia.
- **Drive and check in:** driving uses fuel, which refills over time and with a coffee stop. Each check-in is a mini-game:
  - **Meze rush** at restaurants: tap the Cypriot dishes and learn what they are.
  - **Cypriot coffee** at cafés.
  - **Snap the perfect photo** at sights.
- **Quests and passport:** 12 quests such as Castle hunter, Meze marathon and Island explorer, with stamps in 8 regions. XP and levels.
- **Guess the place:** you see a real photo and pin where it is in Cyprus. Play solo or with friends in a room.
- **Road trip race:** race between two towns. Tap GAS in rhythm, honk at goats, brake on hairpins, snap the sights you pass, and throw goats or oil at the leader. Play against 3 bots or against friends.
- **Duels:** 1v1, best of 3. Pin a place on the map, then a compass clash ("which is further north?"), then a tap duel. Play against anyone online, or practise against Goat Bot.
- **Live:** other players' cars appear on the map. There's a public leaderboard (XP, stamps, duel wins, best guess, race wins), and friend rooms you join with a code or link.
- Works on phones, tablets and desktop browsers. Music and sound are made in the browser.

## How it works
- A static site with no build step: `index.html` and `js/` (`app.js`, `data.js`, `net.js`, `sound.js`).
- Map: Leaflet with OpenStreetMap, OpenTopoMap (terrain) and Esri World Imagery (satellite) tiles; no API keys needed. Guess and duel maps use satellite imagery without labels, so the answer is never written on the map. Places come from the OpenStreetMap Overpass API, cached for 12 hours per area, and from the Wikipedia API.
- Multiplayer and leaderboard use a public MQTT broker (HiveMQ) over secure websockets. Topics: `cyq/v1/…`. The leaderboard is kept as retained messages.
- Data attributions: © OpenStreetMap contributors, OpenTopoMap (CC-BY-SA), Esri World Imagery (Esri, Maxar, Earthstar Geographics), and Wikipedia (CC BY-SA).

## Known limits (backlog)
- The leaderboard lives on a free public server. It can be reset, and scores are not verified. A real backend (e.g. Supabase or Firebase) with accounts would fix both.
- Cars drive straight between places, not along real roads. A routing service would add real roads.
- Star ratings and reviews would need a paid source such as Google Places, with its key kept on a server.
- More countries later: the place list, regions and quests in `js/data.js` are the parts to copy per country.
