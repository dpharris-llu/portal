#!/usr/bin/env python3
"""Name That Tune — party game server.

Run:  python3 server.py
Then open http://localhost:8080/host on the laptop hooked to the speakers/TV.
Players scan the QR code on that screen with their phones (same Wi-Fi).

Songs:
  * Put audio files in the  songs/  folder, named like  "Artist - Title.mp3".
    The laptop plays them; order is shuffled.
  * OR, to play music yourself (Spotify, YouTube...), list songs in  songs.txt,
    one per line, in the order you will play them. No audio is played by the app.
"""
import json
import os
import re
import random
import atexit
import hmac
import socket
import subprocess
import sys
import threading
import time
import uuid
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, unquote, urlparse

PORT = int(os.environ.get("PORT", 8080))   # 8080 gets through LLU-EAP; 3000 does not
HOST_PASSWORD = os.environ.get("HOST_PASSWORD", "")   # set when hosted online: unlocks the big screen
ONLINE_URL = os.environ.get("PUBLIC_URL") or os.environ.get("RENDER_EXTERNAL_URL")  # Render sets this
ROUND_SECONDS = int(os.environ.get("ROUND_SECONDS", 20))   # time to answer
CLIP_START = int(os.environ.get("CLIP_START", 0))          # seconds into each song to start
MAX_ROUNDS = int(os.environ.get("ROUNDS", 0))              # 0 = every song
WIFI_NAME = os.environ.get("WIFI_NAME", "LLU-EAP")         # shown on the lobby screen
COUNTDOWN_SECONDS = 3
MAX_POINTS, MIN_POINTS = 1000, 500                          # fast correct = 1000, slow correct = 500

HERE = os.path.dirname(os.path.abspath(__file__))
SONG_DIR = os.path.join(HERE, "songs")
SONG_LIST = os.path.join(HERE, "songs.txt")
PUBLIC = os.path.join(HERE, "public")
AUDIO_EXT = (".mp3", ".m4a", ".aac", ".wav", ".ogg", ".flac")


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"
    finally:
        s.close()


SPOTIFY_RE = re.compile(r"(?:open\.spotify\.com/(?:intl-[a-z-]+/)?|spotify:)(track|playlist|album)[/:]([A-Za-z0-9]{10,})")
SPOTIFY_CACHE = os.path.join(HERE, "spotify-cache.json")   # saved song list, used when Spotify can't be reached
if not os.path.exists(SPOTIFY_CACHE) and os.path.exists(os.path.join(HERE, ".spotify-cache.json")):
    os.rename(os.path.join(HERE, ".spotify-cache.json"), SPOTIFY_CACHE)
_spotify = {}        # "kind:id" -> list of "Title — Artist"
_spotify_fail = {}   # "kind:id" -> time of last failed lookup
_fresh = set()       # looked up (or settled on the saved copy) since the game started
try:
    with open(SPOTIFY_CACHE, encoding="utf-8") as f:
        _spotify.update(json.load(f))
except (OSError, ValueError):
    pass


def _fetch_spotify(kind, sid):
    req = urllib.request.Request(
        "https://open.spotify.com/embed/%s/%s?t=%d" % (kind, sid, time.time()),
        headers={"User-Agent": "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Safari/605.1.15",
                 "Cache-Control": "no-cache"})
    html = urllib.request.urlopen(req, timeout=8).read().decode("utf-8", "replace")
    m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', html, re.S)
    e = json.loads(m.group(1))["props"]["pageProps"]["state"]["data"]["entity"]
    if kind == "track":
        artists = ", ".join(a["name"] for a in e.get("artists", []))
        name = e.get("title") or e["name"]
        titles = [name + (" — " + artists if artists else "")]
    else:
        titles = [t["title"] + (" — " + t["subtitle"] if t.get("subtitle") else "")
                  for t in e["trackList"]]
    if not titles:
        raise ValueError("empty")
    return titles


def spotify_titles(kind, sid):
    """Look up a Spotify track/playlist/album via its public embed page.
    Re-checked once each time the game starts, so playlist edits are picked up;
    the copy saved on disk is used when there's no internet."""
    key = kind + ":" + sid
    if key in _fresh:
        return _spotify.get(key)
    if key not in _spotify and time.time() - _spotify_fail.get(key, 0) < 60:
        return None
    try:
        titles = _fetch_spotify(kind, sid)
        # Right after a playlist edit, some Spotify servers still hand out the old list.
        # Ask a few times; if any answer differs from what we saved, it's the newer one.
        if kind != "track" and key in _spotify:
            for _ in range(3):
                if titles != _spotify[key]:
                    break
                time.sleep(1.5)
                titles = _fetch_spotify(kind, sid)
    except Exception as err:
        if key in _spotify:
            _fresh.add(key)
            print("  (No internet for Spotify — using the saved song list for %s %s.)" % (kind, sid))
            return _spotify[key]
        _spotify_fail[key] = time.time()
        print("  ⚠️  Couldn't look up Spotify %s %s (%s). Check the link and the internet." % (kind, sid, err))
        return None
    if key in _spotify and _spotify[key] != titles:
        print("  🔄  Spotify %s changed since last time — using the new order (%d songs)." % (kind, len(titles)))
    _spotify[key] = titles
    _fresh.add(key)
    try:
        with open(SPOTIFY_CACHE, "w", encoding="utf-8") as f:
            json.dump(_spotify, f, ensure_ascii=False, indent=1)
    except OSError:
        pass
    return titles


_JUNK = r"remaster|version|from |soundtrack|live|mono|stereo|single|edit|mix|recorded|anniversary|deluxe|bonus"


def tidy(entry):
    """'Jingle Bells - Remastered 1999 — Frank Sinatra' -> 'Jingle Bells — Frank Sinatra'."""
    title, _, artists = entry.partition(" — ")
    title = re.sub(r"\s+-\s+[^-]*(?:%s).*$" % _JUNK, "", title, flags=re.I)
    title = re.sub(r"\s*[(\[][^)\]]*(?:%s)[^)\]]*[)\]]" % _JUNK, "", title, flags=re.I).strip()
    names = [a.strip() for a in artists.split(",") if a.strip() and a.strip() != "Disney"]
    if not names and artists:
        names = [artists.split(",")[0].strip()]
    return title + (" — " + ", ".join(names[:2]) if names else "")


def load_songs():
    """Return (songs, external). external=True means the host plays music themselves."""
    if os.path.exists(SONG_LIST):
        titles = []
        with open(SONG_LIST, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#"):
                    continue
                links = SPOTIFY_RE.findall(line)
                if not links:
                    titles.append(line)
                for kind, sid in links:         # pasted Spotify links (several per line is fine)
                    titles.extend(tidy(t) for t in spotify_titles(kind, sid) or [])
        if titles:
            return [{"title": t, "file": None} for t in titles], True
    songs = []
    if os.path.isdir(SONG_DIR):
        for name in sorted(os.listdir(SONG_DIR)):
            if name.lower().endswith(AUDIO_EXT) and not name.startswith("."):
                songs.append({"title": os.path.splitext(name)[0].strip(), "file": name})
    random.shuffle(songs)
    return songs, False


class Game:
    def __init__(self):
        self.lock = threading.RLock()
        self.players = {}          # pid -> dict
        self.reset()

    # ---- setup ---------------------------------------------------------
    def reset(self, keep_players=True):
        with self.lock:
            self.songs, self.external = load_songs()
            if MAX_ROUNDS:
                self.songs = self.songs[:MAX_ROUNDS]
            self.phase = "lobby"   # lobby | listening | countdown | question | reveal | final
            self.auto = False
            self.round = -1
            self.options = []
            self.correct = -1
            self.phase_ends = 0.0
            self.question_start = 0.0
            for p in self.players.values():
                p.update(score=0, answer=None, points=0, correct=None, streak=0)
            if not keep_players:
                self.players = {}

    def make_options(self, idx):
        titles = [s["title"] for s in self.songs]
        right = titles[idx]
        others = list({t for t in titles if t != right})
        random.shuffle(others)
        opts = others[:3] + [right]
        random.shuffle(opts)
        return opts, opts.index(right)

    # ---- phase machine -------------------------------------------------
    def tick(self):
        with self.lock:
            now = time.time()
            if self.phase == "countdown" and now >= self.phase_ends:
                self.begin_question()
            elif self.phase == "question":
                active = [p for p in self.players.values() if now - p["seen"] < 10]
                everyone = active and all(p["answer"] is not None for p in active)
                if now >= self.phase_ends or everyone:
                    self.do_reveal()

    def do_reveal(self):
        self.phase = "reveal"
        for p in self.players.values():
            if p["answer"] is None:
                p["correct"], p["points"], p["streak"], p["timeout"] = None, 0, 0, True

    def start_round(self, idx, listen=False):
        self.round = idx
        self.auto = bool(listen and self.external)
        self.options, self.correct = self.make_options(idx)
        for p in self.players.values():
            p.update(answer=None, points=0, correct=None, timeout=False)
        if self.auto:
            # Wait for the big screen's microphone to hear the music, then go straight to the question.
            self.phase = "listening"
        else:
            self.phase = "countdown"
            self.phase_ends = time.time() + COUNTDOWN_SECONDS

    def begin_question(self):
        now = time.time()
        self.phase = "question"
        self.question_start = now
        self.phase_ends = now + ROUND_SECONDS

    def host_action(self, action, listen=False):
        with self.lock:
            if action == "start" and self.phase == "lobby":
                self.songs, self.external = load_songs()
                if MAX_ROUNDS:
                    self.songs = self.songs[:MAX_ROUNDS]
                if len(self.songs) < 2:
                    return "Add at least 2 songs (songs/ folder or songs.txt) first."
                self.start_round(0, listen)
            elif action == "next" and self.phase == "reveal":
                if self.round + 1 >= len(self.songs):
                    self.phase = "final"
                else:
                    self.start_round(self.round + 1, listen)
            elif action == "go" and self.phase == "listening":
                self.begin_question()
            elif action == "reveal" and self.phase in ("question", "countdown", "listening"):
                self.do_reveal()
            elif action == "end":
                self.phase = "final"
            elif action == "restart":
                self.reset()
            elif action == "clear":
                self.reset(keep_players=False)
            return None

    # ---- players -------------------------------------------------------
    def join(self, pid, name):
        name = " ".join((name or "").split())[:20]
        if not name:
            return None, "Please enter a name."
        with self.lock:
            if pid and pid in self.players:
                self.players[pid]["name"] = name
                self.players[pid]["seen"] = time.time()
                return pid, None
            if any(p["name"].lower() == name.lower() for p in self.players.values()):
                return None, "That name is taken — try another."
            pid = uuid.uuid4().hex
            self.players[pid] = dict(id=pid, name=name, score=0, answer=None, points=0,
                                     correct=None, streak=0, timeout=False, seen=time.time())
            return pid, None

    def answer(self, pid, rnd, choice):
        with self.lock:
            self.tick()
            p = self.players.get(pid)
            if not p or self.phase != "question" or rnd != self.round or p["answer"] is not None:
                return
            if not isinstance(choice, int) or not 0 <= choice < len(self.options):
                return
            elapsed = time.time() - self.question_start
            p["answer"] = choice
            p["time"] = round(elapsed, 1)
            if choice == self.correct:
                frac = max(0.0, 1 - elapsed / ROUND_SECONDS)
                p["points"] = round(MIN_POINTS + (MAX_POINTS - MIN_POINTS) * frac)
                p["streak"] += 1
                p["correct"] = True
                p["score"] += p["points"]
            else:
                p["points"], p["streak"], p["correct"] = 0, 0, False
            self.tick()

    def kick(self, pid):
        with self.lock:
            self.players.pop(pid, None)

    # ---- views ---------------------------------------------------------
    def ranked(self):
        return sorted(self.players.values(), key=lambda p: (-p["score"], p["name"].lower()))

    def common(self):
        now = time.time()
        v = dict(phase=self.phase, round=self.round + 1, total=len(self.songs),
                 roundSeconds=ROUND_SECONDS, external=self.external, auto=self.auto)
        if self.phase in ("countdown", "question"):
            v["endsIn"] = max(0, int((self.phase_ends - now) * 1000))
        if self.phase in ("question", "reveal"):
            v["options"] = self.options
        if self.phase == "reveal":
            v["correct"] = self.correct
        return v

    def host_view(self):
        lobby_count = len(load_songs()[0]) if self.phase == "lobby" else None   # outside the lock
        with self.lock:
            self.tick()
            now = time.time()
            v = self.common()
            v["players"] = [dict(id=p["id"], name=p["name"], score=p["score"],
                                 answered=p["answer"] is not None, points=p["points"],
                                 correct=p["correct"], streak=p["streak"],
                                 online=now - p["seen"] < 10)
                            for p in self.ranked()]
            v["songCount"] = lobby_count if lobby_count is not None else len(self.songs)
            if 0 <= self.round < len(self.songs) and self.phase != "lobby":
                song = self.songs[self.round]
                if song["file"]:
                    v["audio"] = "/songs/" + quote(song["file"])
                    v["clipStart"] = CLIP_START
                if self.phase in ("reveal", "final"):
                    v["title"] = song["title"]
            v["joinUrl"] = LINK["url"] or "http://%s:%d/" % (lan_ip(), PORT)
            v["publicLink"] = bool(LINK["url"])
            v["tunnel"] = LINK["status"]
            v["wifi"] = WIFI_NAME
            return v

    def player_view(self, pid):
        with self.lock:
            self.tick()
            p = self.players.get(pid)
            if not p:
                return {"phase": "unknown"}
            p["seen"] = time.time()
            v = self.common()
            ranked = self.ranked()
            v["me"] = dict(name=p["name"], score=p["score"], answer=p["answer"],
                           points=p["points"], correct=p["correct"], streak=p["streak"],
                           timeout=p.get("timeout", False), rank=ranked.index(p) + 1, of=len(ranked))
            if self.phase in ("reveal", "final"):
                v["top"] = [dict(name=x["name"], score=x["score"]) for x in ranked[:5]]
                if self.phase == "reveal":
                    v["title"] = self.songs[self.round]["title"]
            return v


GAME = Game()


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 256      # many phones check in at once; the default (5) turns some away


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def is_host(self):
        """The big screen. Online: whoever knows HOST_PASSWORD. On a laptop: only the laptop itself."""
        if HOST_PASSWORD:
            ok = hmac.compare_digest(self.headers.get("X-Host-Key", ""), HOST_PASSWORD)
            if not ok and self.headers.get("X-Host-Key"):
                time.sleep(1)               # slow down password guessing
            return ok
        return self.is_local()

    def deny_host(self):
        return self.send_json({"error": "password"}, 401)

    def is_local(self):
        # Requests through the public link also arrive from 127.0.0.1 (via cloudflared),
        # but Cloudflare marks them with these headers: those are players, never the host.
        if any(self.headers.get(h) for h in ("Cf-Connecting-Ip", "Cf-Ray", "X-Forwarded-For", "Cf-Warp-Tag-Id")):
            return False
        return self.client_address[0] in ("127.0.0.1", "::1", "::ffff:127.0.0.1")

    def send_json(self, obj, code=200):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, path, ctype):
        try:
            size = os.path.getsize(path)
        except OSError:
            return self.send_error(404)
        start, end = 0, size - 1
        rng = self.headers.get("Range")
        if rng and rng.startswith("bytes="):     # Safari needs range support for audio
            a, _, b = rng[6:].partition("-")
            start = int(a) if a else 0
            end = min(int(b), size - 1) if b else size - 1
            self.send_response(206)
            self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
        else:
            self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        with open(path, "rb") as f:
            f.seek(start)
            left = end - start + 1
            while left > 0:
                chunk = f.read(min(65536, left))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    return
                left -= len(chunk)

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        try:
            return json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            return {}

    def do_GET(self):
        url = urlparse(self.path)
        q = parse_qs(url.query)
        if url.path == "/":
            return self.send_file(os.path.join(PUBLIC, "play.html"), "text/html; charset=utf-8")
        if url.path == "/host":
            if not HOST_PASSWORD and not self.is_local():
                return self.send_error(403, "The host screen only opens on the game laptop.")
            return self.send_file(os.path.join(PUBLIC, "host.html"), "text/html; charset=utf-8")
        if url.path == "/api/state":
            if q.get("role") == ["host"]:
                if self.is_host():
                    return self.send_json(GAME.host_view())
                if HOST_PASSWORD:
                    return self.deny_host()
            return self.send_json(GAME.player_view((q.get("pid") or [""])[0]))
        if url.path.startswith("/songs/") and self.is_local():
            name = os.path.basename(unquote(url.path[len("/songs/"):]))
            ext = os.path.splitext(name)[1].lower()
            ctype = {".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".aac": "audio/aac",
                     ".wav": "audio/wav", ".ogg": "audio/ogg", ".flac": "audio/flac"}.get(ext)
            if ctype:
                return self.send_file(os.path.join(SONG_DIR, name), ctype)
        if url.path.startswith("/static/"):
            name = os.path.basename(url.path)
            if name.endswith(".js"):
                return self.send_file(os.path.join(PUBLIC, name), "text/javascript")
        self.send_error(404)

    def do_POST(self):
        url = urlparse(self.path)
        data = self.read_json()
        if url.path == "/api/join":
            pid, err = GAME.join(data.get("pid"), data.get("name"))
            return self.send_json({"pid": pid, "error": err})
        if url.path == "/api/answer":
            rnd = data.get("round")
            if isinstance(rnd, int):
                GAME.answer(data.get("pid"), rnd - 1, data.get("choice"))
            return self.send_json({"ok": True})
        if url.path == "/api/host":
            if not self.is_host():
                return self.deny_host() if HOST_PASSWORD else self.send_error(404)
            if data.get("action") == "kick":
                GAME.kick(data.get("pid"))
                return self.send_json({"ok": True})
            return self.send_json({"error": GAME.host_action(data.get("action"), bool(data.get("listen")))})
        self.send_error(404)


CLOUDFLARED = os.path.join(HERE, "tools", "cloudflared")
LINK = {"url": None, "status": "off"}   # off | starting | on | failed


def start_public_link():
    """Give the game a temporary public https link with Cloudflare, so phones can join from
    any network (work Wi-Fi that blocks device-to-device traffic, cellular, ...)."""
    if ONLINE_URL:                      # hosted online: the site's own address is the join link
        LINK["url"], LINK["status"] = ONLINE_URL.rstrip("/") + "/", "on"
        return
    if os.environ.get("PUBLIC_LINK", "1") == "0" or not os.path.exists(CLOUDFLARED):
        return
    LINK["status"] = "starting"
    proc = subprocess.Popen([CLOUDFLARED, "tunnel", "--no-autoupdate", "--url", "http://localhost:%d" % PORT],
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    atexit.register(proc.terminate)

    def watch():
        for line in proc.stdout:
            m = re.search(r"https://[a-z0-9-]+\.trycloudflare\.com", line)
            if m and not LINK["url"]:
                LINK["url"], LINK["status"] = m.group(0) + "/", "on"
                print("  🌍  Public link ready: %s  (works on any Wi-Fi or cellular)\n" % LINK["url"])
        if LINK["status"] != "on":
            print("  ⚠️  The public link couldn't start (no internet?). Phones must use the local address.\n")
        else:
            print("  ⚠️  The public link stopped. Restart the game to get a new one.\n")
        LINK["url"], LINK["status"] = None, "failed"
    threading.Thread(target=watch, daemon=True).start()


def main():
    sys.stdout.reconfigure(line_buffering=True, errors="replace")   # show messages right away in hosting logs
    os.makedirs(SONG_DIR, exist_ok=True)
    songs, external = load_songs()
    try:
        server = Server(("0.0.0.0", PORT), Handler)
    except OSError:
        print("\n  Port %d is busy — is the game already running in another window?" % PORT)
        print("  Close it, or run with another port:  PORT=8081 python3 server.py\n")
        return 1
    server.daemon_threads = True
    if ONLINE_URL and not HOST_PASSWORD:
        print("\n  ⚠️  Running online without HOST_PASSWORD: the big screen can't be unlocked. Set it in the host's settings.\n")
    print("\n  🎄  Name That Tune is running!\n")
    print("  Big screen (this laptop):  http://localhost:%d/host" % PORT)
    print("  Players join at:           %s   (or scan the QR code)" % (ONLINE_URL or "http://%s:%d/" % (lan_ip(), PORT)))
    src = "songs.txt (you play the music)" if external else "songs/ folder"
    print("  Songs found: %d  from %s\n" % (len(songs), src))
    if external:
        n = MAX_ROUNDS or len(songs)
        print("  Play order (Spotify must match — shuffle OFF, sort: Custom order):")
        for i, song in enumerate(songs[:n], 1):
            print("   %2d. %s" % (i, song["title"]))
        print()
    start_public_link()
    if LINK["status"] == "starting":
        print("  🌍  Getting a public link from Cloudflare (a few seconds)…\n")
    print("  Press Ctrl+C to stop.\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBye! 🎅")


if __name__ == "__main__":
    sys.exit(main())
