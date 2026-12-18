# Christmas Games 🎄

A very small starter for running live party games with your friends: a TV screen, phones that join by QR code, and a host remote. Everything updates in real time.

This is the bare skeleton of the Christmas Games we ran at our party this year. All the personal stuff is gone. What's left is the part that's annoying to get right: the connection between the screens, plus phones that reconnect on their own.

It ships with one player example (John Doe) and one question (capital of France? Paris). Replace those with your own.

## What's inside

| Route   | Who uses it           | What it does                                          |
| ------- | --------------------- | ----------------------------------------------------- |
| `/tv`   | The TV everyone sees  | QR code to join, current question, live scoreboard    |
| `/`     | Guests' phones        | Enter a name, answer questions, see your score        |
| `/host` | You                   | Reveal the answer, go to the next question, reset     |

- **Next.js** for the screens
- **Convex** for the database and real-time sync
- **Vercel** for hosting (optional, any Next host works)

### Reconnection

Each phone gets a random token saved in `localStorage`. If a guest refreshes, locks their phone or drops off wifi, they come back as the same player with the same score. Phones also send a heartbeat every 10 seconds, so the TV shows who is online (green dot).

## Run it

```bash
npm install
npx convex dev      # first run: log in and create a project. Keep it running.
npm run dev         # in a second terminal
```

Open http://localhost:3000/tv on the big screen and http://localhost:3000/host on your phone. Guests scan the QR code.

> To join from phones at home, everyone needs to be on the same network and the TV has to show your computer's LAN address (e.g. `http://192.168.1.20:3000/tv`). Deploying (below) is easier.

## Deploy

1. `npx convex deploy` to create a production Convex backend.
2. Push this repo to GitHub and import it in Vercel.
3. In Vercel, set the build command to `npx convex deploy --cmd 'npm run build'` and add `CONVEX_DEPLOY_KEY` (from the Convex dashboard).

## Make it yours

The files you'll edit:

- `convex/questions.ts` holds the questions. Add as many as you want.
- `convex/schema.ts` holds the data model (game, players, answers). Add teams, rounds, timers, photos...
- `convex/game.ts` holds all the game logic: joining, answering, reveal, next, reset.
- `src/app/*` holds the three screens.

### Using an AI coding agent

Give it this repo and as much context as you can: your friends, inside jokes, old photos, the party schedule, the room you have and the props lying around. Ask it to extend `convex/game.ts` and the three screens. Some ideas:

- Teams instead of solo players
- A timer per question
- Photo rounds ("who is this baby?")
- Charades or drawing rounds where the host awards points
- A Secret Santa reveal at the end

### Before the party

- `/host` has no password. Add one (an env var checked in the host mutations is enough) so nobody resets the game mid-party.
- Test with 3 or 4 real phones, including turning wifi off and on again.

## License

MIT. Have fun, and merry Christmas.
