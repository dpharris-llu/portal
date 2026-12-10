# Name That Tune: host guide

The host runs the big screen on a laptop connected to the TV and speakers, and plays the songs from Spotify.
Colleagues scan a QR code and answer on their phones. Faster right answers score more.

## Before the party: dry run

Do one full test at the venue a few days ahead. The one thing that can sink the game is the Wi-Fi.

- [ ] Connect the laptop to **LLU-EAP**.
- [ ] Start the game: double-click **start.command** (Mac; the first time, right-click it and choose **Open**) or
      **start.bat** (Windows). Click **Allow** if the computer asks about incoming connections.
- [ ] On your phone, join **LLU-EAP**, scan the QR code on the big screen, and join with your name.
- [ ] If the join page never loads on your phone, LLU-EAP is blocking it. Use a phone hotspot instead (about 5–10
      players at most): the laptop and every player join the hotspot.
- [ ] Play two songs end to end with Spotify at party volume, checking the microphone starts each timer when you press
      play (allow the microphone when asked), then press **End game & show leaderboard**.
- [ ] Check the laptop's sound reaches the room speakers, and the big screen fits the TV or projector.

The song list is saved in the game folder, so the game works even if the internet is down. Only the QR code needs
internet; without it, players type the address shown under the code.

## Party night setup

Set up about 15 minutes before you want to play, so people can join while they grab food.

- [ ] Plug the laptop into power and connect it to the TV and speakers.
- [ ] Connect the laptop to **LLU-EAP**.
- [ ] Start the game (start.command or start.bat). A terminal window opens, and about 10 seconds later the big screen
      opens in your browser at **http://localhost:8080/host**. Leave the terminal window open all night; closing it
      stops the game and clears the scores.
- [ ] Put the browser window on the TV and make it full screen (Mac: Control + Command + F; Windows: F11).
- [ ] In Spotify, open the playlist **Name that Tune - Christmas Edition**. Turn **shuffle off** and **repeat off**,
      sort the playlist by **Custom order**, clear anything in the queue, and select song 1 without playing it.
- [ ] Check the first few songs in Spotify match the play order printed in the terminal window.
- [ ] Set the volume, then announce: join LLU-EAP, scan the code, type your name.
- [ ] Watch names appear under **Who's here**. Tap a name to remove a duplicate or a joke name.

The lobby shows the join steps and the rules, so you don't need to explain them out loud. When everyone is in, press
**Start the game**.

## Running each round

Each song takes about a minute. You do two things per round: press **Next song** on the big screen, then press play
in Spotify. The laptop's microphone hears the music start and starts the 20-second answer timer by itself.

1. Press **Next song** (for song 1, **Start the game**). The big screen says **Press play in Spotify** and shows a
   live microphone level bar. Phones show a get-ready screen, with no answers yet.
2. Press play in Spotify. Within about half a second the microphone hears it, the four titles appear on phones, and
   the timer starts. If it doesn't catch the music, press **Music's playing: start now** or the space bar.
3. Players tap a title on their phones. The big screen shows how many have answered, for example 12/15.
4. The round ends on its own when everyone has answered or 20 seconds pass. To end it early, press **Reveal now**.
5. The big screen shows the right answer and the leaderboard; phones show each player's points and place. Let the
   song play while people react.
6. **Pause Spotify and skip to the next track** before pressing Next song. The microphone needs a moment of quiet to
   hear the new song start. Back to step 1.

The first time, the browser asks to use the microphone: click **Allow**. The laptop has to be close enough to the
speakers to hear them.

**Mic sensitivity** sits on the listening screen. Choose Low if party chatter starts the timer before you press play,
or High if a song with a quiet intro isn't picked up. The white line on the level bar is where the timer starts.

To run rounds without the microphone, untick the microphone option in the lobby before starting. Each round then uses
a 3-second countdown, and the big screen says **Play song #N now!** when it's time to press play.

Scoring is automatic: a right answer earns 1,000 points if instant and 500 if at the last second; a wrong answer
earns 0. A fire icon next to a name means three or more right in a row.

Latecomers can join mid-game, starting at 0. The QR code only shows before the game starts, so have them type the
address that was under it (on LLU-EAP it looks like 10.127.x.x:8080) or get it from a colleague's phone. If a phone
locks or reloads, the player keeps their score once they reopen the page.

## Ending the game and the leaderboard

The game ends by itself after the last song, or whenever you press **End game & show leaderboard** at the top of the
big screen. That button works at any moment, even mid-song, and asks you to confirm first.

- The big screen shows a podium for the top 3, everyone else ranked below, and a line such as "Game ended after
  song 9 of 30".
- Each phone shows that player's final place, score, and the top 5.
- Points already earned in the song you stopped on still count.

| Button | What it does |
| --- | --- |
| Play again | Same players, scores back to 0, back to the lobby |
| New group | Removes every player and returns to the lobby, for a new set of people |

Play again restarts at song 1 of the playlist, so skip Spotify back to the first track.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| A phone can't open the join page | Check it is on LLU-EAP, not cellular data. If nobody can connect, switch everyone to a phone hotspot. |
| "That name is taken" | Someone already used it; pick a different name, or remove the old one by tapping it in the lobby. |
| A player's phone shows the join screen again | They closed or switched browsers. Have them reopen the same page in the same browser; otherwise they rejoin at 0. |
| The big screen looks frozen | Check the terminal window is still open. Reload the browser page; the game picks up where it was. |
| Terminal says "Port 8080 is busy" | The game is already running in another window. Use that one, or close it and start again. Don't switch ports: LLU-EAP blocks some (3000 is blocked; 8080 works). |
| No QR code, just a message | The laptop has no internet. Players type the address shown below it. |
| The laptop went to sleep | Keep it plugged in. Closing the terminal window or restarting the laptop clears all scores. |
| The answer choices don't match the song | Spotify is out of order. Turn shuffle off, sort by Custom order, and skip to the song number shown on screen. |

## Settings and changing songs

Starting the game normally plays the whole playlist (30 songs, about 30 minutes; end early any time with **End game &
show leaderboard**) with 20 seconds per answer. To change that, start the game from a terminal in the game folder:

| Setting | Mac command | Windows command |
| --- | --- | --- |
| Play only the first 15 songs | `ROUNDS=15 python3 server.py` | `set ROUNDS=15 && python server.py` |
| Give 15 seconds to answer | `ROUND_SECONDS=15 python3 server.py` | `set ROUND_SECONDS=15 && python server.py` |
| Show a hotspot's name instead of LLU-EAP | `WIFI_NAME="My iPhone" python3 server.py` | `set WIFI_NAME=My iPhone && python server.py` |

Then open http://localhost:8080/host in your browser.

To use a different playlist, open **songs.txt** and replace the Spotify link with the new one (in Spotify: the three
dots, Share, Copy link to playlist). Changes to the playlist itself are picked up automatically each time the game
starts, as long as the laptop has internet then.
