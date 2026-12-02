# FreeTaboo

A free, single-page Taboo-style word guessing game. Pure HTML/CSS/JS, no backend, no build step.

## How to play

1. Set the seconds per round (default **60**, use `−10` / `+10` or type a value).
2. Press **Start**. A random card appears: describe the big word without saying any of the 5 words under it.
3. Press **Correct ✓** when your team guesses it, or **Skip ↷** to jump to another random card.
4. When the timer hits 0 the round ends (beep + flash). Press **New round** to play again; scores keep adding up until **Reset**.

Keyboard shortcuts: `Space` start/pause · `Enter` correct · `S` skip.

Cards are shuffled so none repeats until the whole deck (250 cards) has been used.

## Run locally

Just open `index.html` in a browser.

## Add cards

Edit `cards.js` and add a line in this format:

```js
["Word to guess", "Taboo 1", "Taboo 2", "Taboo 3", "Taboo 4", "Taboo 5"],
```

## Host for free with GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, branch `main`, folder `/ (root)`, then **Save**.
4. After a minute the game is live at `https://<your-username>.github.io/FreeTaboo/`.
