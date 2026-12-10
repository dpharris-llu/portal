# Name That Tune: hosting it online (Render)

Hosting the game online gives it a public `https://…` address, so phones can join from any Wi-Fi or on
cellular data. That avoids the LLU-EAP questions altogether. You still play the music from Spotify on the
laptop, and the big screen still listens through the laptop's microphone.

The game runs as one program that keeps the players and scores in memory. So it needs a host that keeps one
copy running all the time (Render's **Web Service** does). Serverless hosts such as Vercel don't work for this.

## Set it up once

1. Sign in at [render.com](https://render.com) and connect your GitHub account.
2. **New → Web Service**, and choose the `dpharris-llu/portal` repository.
3. Fill in:

   | Setting | Value |
   |---|---|
   | Branch | the branch this folder is on (`claude/wonderful-lamport-y0ycay`) |
   | Root Directory | `name-that-tune` |
   | Runtime | Python 3 |
   | Build Command | `echo ready` (nothing to install) |
   | Start Command | `python3 server.py` |
   | Instances | 1 (never more: each copy would have its own players) |

4. Under **Environment**, add:

   | Variable | Value |
   |---|---|
   | `HOST_PASSWORD` | a password only you know. **Required**: without it nobody can open the big screen online. |
   | `ROUNDS` | optional, e.g. `15` to play only the first 15 songs |
   | `ROUND_SECONDS` | optional, seconds to answer (default 20) |

   Render sets `PORT` and the site's address (`RENDER_EXTERNAL_URL`) itself; leave those alone.

5. **Create Web Service.** After a minute or two the log shows `Name That Tune is running!` and the play order.

## Party night

- On the laptop, open **`https://<your-service>.onrender.com/host`** and enter the host password once. The laptop
  remembers it.
- Allow the microphone when the browser asks (it works on the `https` address).
- The QR code on the big screen now points at the public address, and the lobby says any Wi-Fi or cellular data
  works.
- Everything else is as in [HOST-GUIDE.md](HOST-GUIDE.md): Spotify with shuffle off, Next song, press play.

## Things to know

- **Restarting clears the game.** A redeploy, a restart from the Render dashboard, or the service going to sleep
  starts the game fresh: players and scores are gone. Don't deploy changes during the party.
- **Free plans may go to sleep** when nobody has used the site for a while, and take a little time to wake. Check
  Render's current plan details. Open the big screen 15 minutes before the party so it's awake, or use a paid
  instance for the night.
- **Spotify:** the server reads the song titles from the playlist in `songs.txt` when it starts. If Spotify can't be
  reached it uses `spotify-cache.json`, so commit that file whenever the playlist changes.
- **Changing the playlist:** edit `songs.txt` (or the playlist in Spotify) and redeploy, before the party.
- **On LLU's network instead:** nothing here changes the laptop version. `start.command` / `start.bat` still run it
  locally as before.
