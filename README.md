# FocusFlow

A distraction-free Pomodoro timer that lives in one browser tab. Work in 25-minute sprints, take real breaks, and keep a running count of today's sessions.

## Features

- Focus (25 min), short break (5 min) and long break (15 min) modes
- Smooth circular progress ring and live tab title
- Automatic break suggestion after every fourth focus session
- Daily session and focused-minute counters saved in `localStorage`
- Gentle completion chime via the Web Audio API
- Keyboard shortcuts: `Space` to start/pause, `R` to reset
- Responsive, dark, glassy UI

## Run it

No install, no build, no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Stack

Plain HTML, CSS and JavaScript. Everything is local — no network calls, no tracking.

## License

MIT
