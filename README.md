# Rizel Thomas

My portfolio. It's my CV lying on a desk, with the story behind each line written in the margin.

I'm a software engineer at IACT in the Netherlands. I'm Indian and grew up in the UAE, so you'll find a little of all three places on the page.

**See it live:** https://rizelthms.github.io/

## What you'll find

The CV arrives in a sealed envelope. Open it and you get my real CV.

Lines with a small pink number have a story behind them. Run the highlighter over one (or just click it) and a note opens next to it. Most notes have a small thing you can try:

| CV line | What you can try |
| --- | --- |
| TRIMM | Change the colours of the whole page |
| GoMeddo | Book a room |
| CODHAS | Go offline, switch roles and see what changes |
| One2many | Chat with a small bot that knows about me, in English or Dutch |
| Parantion | Select some text and leave feedback, with a pretend teacher |
| Front-desk jobs | A receipt of what those jobs taught me |
| Arduino game | Read the blinking light, guess the word, beat the clock |
| Chat app | Send messages to a tiny chat server |

Click my avatar at the top of the CV for a short hello.

## The pencil case

Swipe across a line with a pink number to open its story. The tray on the left holds two tools: tap one (or press `1` or `2`) to pick it up, and again to put it down.

- **Stamp:** stamp my CV. Now and then you get a pink CERTIFIED DIVA.
- **Pen:** draw on it in rainbow. Only you can see it.

## Little extras

- You can drag and throw everything at the top of the page.
- Pull the light bulb cord to switch to dark mode.
- Flip the little EN / NL tag to read everything in Dutch.
- Click a skill to see which stories use it.
- A clock shows the time here and in the UAE, and guesses what I'm up to.
- The "hi" changes language: hi, marhaba, namaste, hallo.
- Read every story and the highlighter turns gold.
- Printing gives you a plain, simple CV.
- Press `?` to see the keyboard shortcuts.

## How it's built

Plain TypeScript and CSS, built with Vite. No framework. The CV itself is ordinary HTML in `index.html`, so it still works without JavaScript and prints cleanly.

The button clicks are real recordings from [button-sounds](https://buttons.joshwcomeau.com) by Josh W. Comeau (MIT). Lift the needle on the record player in the corner to turn them off.

```
src/
  main.ts            connects everything
  stories.ts         the stories (stories-nl.ts has them in Dutch)
  nl.ts, i18n.ts     the Dutch version of the page
  note.ts            the note that opens beside a line
  highlighter.ts     the highlighter
  intro.ts           the envelope
  avatar.ts          the cartoon me
  desk.ts            things you can drag, and the postcard
  demos/             one file per thing to try
  styles/            all the CSS
```

## Run it yourself

```sh
npm install
npm run dev      # start it locally
npm test         # run the tests
npm run build    # build the site
```

Every push to `main` runs the tests and puts the new version online.
