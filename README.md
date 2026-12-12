# Cyprus Quest

Discover Cyprus in a game. Drive a little car across a 3D map of the island, check in at real castles, monasteries, beaches, mountain villages, tavernas and cafés, collect passport stamps, learn facts and Greek words, and challenge other players. In English and Greek. No GPS needed: everything happens on the map.

Play: **https://nikogior.github.io/road-wars/**

## What's in it
- **A 3D island:** real terrain (Troodos and Pentadaktylos rise out of the map), satellite imagery with roads and labels on top, 3D buildings in towns, sky and haze. Switch between Realistic and Map style in the menu, or press 3D to go flat.
- **Simple main screen:** one suggested next stop at a time (or "You're here → Check in"), with search, filters and nearby places one swipe up. Three tabs: Explore, Play, Passport.
- **Explore:** 70 hand-picked highlights with real photos, plus about 5,000 live restaurants, cafés, bakeries, wineries, beaches, viewpoints, museums and sights from OpenStreetMap, refreshed daily. Descriptions come from Wikipedia, in Greek when you play in Greek.
- **Drive and check in:** a cinematic drive along the 3D map with a fact on the way. Driving uses fuel, which refills over time and with a coffee stop. Each check-in is a quick mini-game:
  - **Meze rush** at restaurants: tap the real Cypriot dishes (with photos) and skip the impostors.
  - **Cypriot coffee** at cafés: pour three perfect cups.
  - **Snap the perfect photo** at sights.
- **Rewards:** a stamp slams into your passport, XP counts up with coins, quest bars fill, confetti, level-ups, and a "Did you know?" fact about Cyprus. English players also learn a Greek word each time.
- **Quests and passport:** 12 quests such as Castle hunter, Meze marathon and Island explorer, with stamps in 8 regions.
- **Guess the place:** see a real photo, pin where it is on a satellite map with no labels. Solo or with friends in a room.
- **Road trip race:** race between two towns on the 3D map. Tap GAS (keep it in the turbo zone, don't overheat), honk at goats, brake on hairpins, snap the sights you pass to earn goats, and throw goats at the car ahead. Against 3 local bots or against friends.
- **Duels:** 1v1, best of 3: pin a place, a compass clash ("which is further north?"), then a tap duel. Against anyone online, or practise against Goat Bot.
- **Live:** other players' cars appear on the map. A public leaderboard (XP, stamps, duel wins, best guess, race wins) and friend rooms you join with a code or link.
- **Sound:** music, separate sound effects (coins, stamps, church bells, waves, coffee pour, goats, horns, engine) and ambient sound that follows where you are: sea on the coast, wind in Troodos, cicadas in summer, birds in winter. Music and sounds can be switched off separately.
- Works on phones, tablets and desktop browsers.

## How it works
- A static site with no build step: `index.html` and `js/` (`app.js`, `data.js`, `i18n.js`, `net.js`, `sound.js`).
- 3D map: MapLibre GL JS with an OpenFreeMap vector style (roads, labels, 3D buildings), Esri World Imagery, and Terrain Tiles (AWS open data) for elevation and hill shading. No API keys needed.
- Guess and duel maps use Leaflet with satellite imagery and no labels, so the answer is never written on the map.
- Places: a GitHub Action (`.github/workflows/places.yml`, `scripts/fetch_osm.py`) downloads places from the OpenStreetMap Overpass API every night into `data/osm/`. The game reads that snapshot, and falls back to Overpass live.
- Text: `js/i18n.js` holds the English and Greek interface, 31 facts about Cyprus, Greek words and the dishes for Meze rush.
- Multiplayer and leaderboard use a public MQTT broker (HiveMQ) over secure websockets. Topics: `cyq/v1/…`. The leaderboard is kept as retained messages.
- Data attributions: © OpenStreetMap contributors, OpenFreeMap, Esri World Imagery (Esri, Maxar, Earthstar Geographics), Terrain Tiles (Mapzen, AWS Open Data), and Wikipedia (CC BY-SA).

## Known limits (backlog)
- The leaderboard lives on a free public server. It can be reset, and scores are not verified. A real backend (e.g. Supabase or Firebase) with accounts would fix both.
- Cars drive straight between places, not along real roads. A routing service would add real roads.
- Star ratings and reviews would need a paid source such as Google Places, with its key kept on a server.
- Greek names for the OpenStreetMap places come from OpenStreetMap itself, so some appear only in English.
- More countries later: the place list, regions and quests in `js/data.js` and the facts in `js/i18n.js` are the parts to copy per country.
