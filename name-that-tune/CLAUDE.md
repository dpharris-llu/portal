# Name That Tune: notes for Claude

This folder is a ready-to-run Christmas party game. The person you're helping is the **host**: they run the
big screen on a laptop connected to the TV and speakers, and play the songs from a Spotify playlist. Colleagues
scan a QR code and answer on their phones. Help the host run it; it should not need code changes.

## Run it

```bash
python3 server.py          # Windows: python server.py
```

- Run from this folder. Python 3.8+ only, standard library only: nothing to install (no pip, no npm).
- Big screen: open **http://localhost:8080/host** in a regular browser (Safari/Chrome/Edge), full screen on the TV.
  `start.command` (Mac) and `start.bat` (Windows) start the game and open this page for the host.
- Startup takes ~10 seconds: the game re-checks the Spotify playlist and prints the play order in the terminal.
- The terminal must stay open the whole party. Closing it or restarting the server clears players and scores.

## Network: read before changing anything

The party uses the **LLU-EAP** Wi-Fi. What was found by testing on it:

- **Port 8080 works. Port 3000 is blocked.** Keep the default port 8080. If 8080 is busy, stop the other copy
  rather than switching ports: other ports may be blocked too.
- Phones and the laptop must both be on LLU-EAP. The QR code on the big screen always shows the laptop's
  current address (e.g. `http://10.127.x.x:8080/`); it can change day to day.
- **Do not install tunnelling tools such as cloudflared or ngrok.** LLU's security software (SentinelOne /
  Microsoft Defender) removed cloudflared within a minute when it was tried. Don't try to work around that.
- If phones can't load the join page: check the phone is on LLU-EAP (not cellular), then test the address the
  QR shows. Fallbacks are a phone hotspot (~5-10 players max) or a travel router.
- The server listens on all interfaces. Host controls only work from the laptop itself (localhost), so players
  can't start or end the game.

## Songs: Spotify mode

`songs.txt` holds the Spotify playlist link ("Name that Tune - Christmas Edition", 30 songs). The game reads
titles and artists from Spotify's public embed page and plays **no audio itself**: the host plays the playlist in
Spotify. `spotify-cache.json` is the saved copy, used when Spotify can't be reached.

For the answers to match the music, Spotify must have: **shuffle off, repeat off, playlist sorted by "Custom
order", an empty queue, Autoplay off.** Compare the first few songs Spotify will play with the play order printed
in the terminal.

To change the playlist: replace the link in `songs.txt` and restart. Edits to the same playlist are picked up at
every start. Right after an edit Spotify can serve the old list for a few seconds; the game retries automatically.

## How a round works

1. Host presses **Next song** (or **Start the game**). The big screen says "Press play in Spotify" and listens through
   the laptop microphone; phones show a get-ready screen.
2. Host presses play in Spotify. When the mic hears music, the 4 answer choices appear on phones and the
   20-second timer starts. If the mic misses it: **Music's playing: start now** button or the space bar.
3. Round ends when everyone has answered or time runs out, then shows the answer and leaderboard.
4. Host pauses Spotify and skips to the next track **before** pressing Next song (the mic needs quiet first).

- Allow the browser's microphone prompt. Mic sensitivity (Low/Medium/High) is on the listening screen. Untick
  the mic option in the lobby to use a 3-second countdown with "Play song #N now!" instead.
- Scoring: right answer = 500-1,000 points (faster = more), wrong = 0. Tested with 100 simulated players.
- **End game & show leaderboard** (top of the big screen) ends at any time and shows the podium.
- Players who reload or lock their phone keep their score; latecomers can join mid-game at the address shown.

## Settings (environment variables)

| Variable | Default | Meaning |
|---|---|---|
| `ROUNDS` | all songs | Play only the first N songs, e.g. `ROUNDS=15 python3 server.py` |
| `ROUND_SECONDS` | 20 | Seconds to answer |
| `WIFI_NAME` | LLU-EAP | Wi-Fi name shown on the join screen |
| `PORT` | 8080 | Leave as is on LLU-EAP |
| `HOST_PASSWORD` | (none) | Only for hosting online; unlocks /host from other devices |

## Files

- `server.py`: the whole game server (game state in memory, JSON polling API, Spotify lookup).
- `public/host.html`: big screen. `public/play.html`: phone page.
- `songs.txt`, `spotify-cache.json`: song list. `songs/`: optional audio files, used only if `songs.txt` is absent.
- `HOST-GUIDE.md`: the host's step-by-step guide for party night. Point the host to it.
- `DEPLOY.md`: hosting the game online on Render (public https address, `HOST_PASSWORD` required), so phones can
  join on any network.
