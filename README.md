# Road Wars to Troodos

A live GPS battle game for a convoy of cars. Every car is a team. **Passengers play; drivers never touch the phone.** The driver is the captain and shouts which car to hit and when to raise the shield.

Play: **https://nikogior.github.io/road-wars/** (once GitHub Pages is on).

## How to play
1. Open the link on each passenger's phone and allow location.
2. Everyone types the **same room code**. Tap **Invite** to share a link that already has it.
3. Pick your car, or make a new one with a name and colour, and tick "I'm a passenger".
4. Pass a checkpoint and your car claims it: +100 points, 2 weapons, and a **10-second tap duel** against another car.
5. Use your weapons:
   - **Goat stampede**: the target car has to tap every goat away.
   - **Mountain fog**: they rub the screen to wipe it.
   - **Flat tyre**: they pump it 16 times.
   - **Shield**: blocks attacks on your whole car for 45 seconds.
6. At the end, tap **Stats › Copy trip report** and paste it into the [Hall of Fame](https://claude.ai/artifact/8ztHaE88WocZp6aWd7yTwy) to keep the leaderboard.

Nothing in the game rewards driving faster. Every car gets the same points at a checkpoint, whenever it arrives.

## Phones and tablets
- Works on any phone or tablet in portrait or landscape, iPhone or Android, with a current browser.
- **iPhone:** allow location under Settings › Privacy & Security › Location Services › Safari Websites. If you hear no music, flip the silent switch off. Keep the screen on: the game asks for a wake lock, or set Auto-Lock to Never for the trip.
- **Android:** allow location from the lock icon next to the address.

## How it works
- One static `index.html`, with no build step: Leaflet for the map (OpenTopoMap tiles) and mqtt.js for live updates through the public HiveMQ broker.
- **Privacy:** positions travel through a public server, so anyone who knows your room code can see the cars. Use a hard-to-guess code and close the page to stop sharing.
- Design notes and backlog live in the Claude project "No Name Game Cause We Don't Know Yet".
