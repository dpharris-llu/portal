#!/bin/bash
# Double-click this file to start Name That Tune.
cd "$(dirname "$0")"
# Open the big screen as soon as the game is ready (it checks Spotify first, ~10 seconds).
(for i in $(seq 1 60); do curl -s -o /dev/null http://localhost:8080/ && break; sleep 1; done; open "http://localhost:8080/host") &
python3 server.py
