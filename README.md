# Saudi Arabia vs Spain — Score Predictor 🇸🇦⚽🇪🇸

A small website where you and your friends predict the final score. Everyone's
guess is saved to a shared board that updates live. When you (the host) enter
the real final score, the page reveals it with a confetti animation and
highlights whoever called it exactly.

## What's inside

```
wc-app/
├── server.js          ← the backend (Node + Express)
├── package.json
├── public/
│   ├── index.html      ← the page your friends see and use
│   └── admin.html       ← the page ONLY YOU use, to set the final result
├── predictions.json     ← created automatically, stores all guesses
└── result.json           ← created automatically, stores the official result
```

---

## 1. Run it on your laptop (to test before sharing)

You said Node is already installed, so:

```bash
cd wc-app
npm install
npm start
```

You should see:
```
Saudi vs Spain predictor running on http://localhost:3000
```

Open **http://localhost:3000** in your browser — that's the page your friends will use.
Open **http://localhost:3000/admin.html** — that's your private page to set the result.

The default admin key is:
```
changeme123
```
**Change this before sharing the link with anyone** — see step 2.

---

## 2. Set your own admin key (important)

Anyone who knows the admin key can set the "official result," so don't leave
it as `changeme123`. Open `server.js` and find this line:

```js
const ADMIN_KEY = process.env.ADMIN_KEY || 'changeme123';
```

When you deploy (step 3), you'll set `ADMIN_KEY` as an environment variable on
the hosting platform — that overrides this default, so you never have to
commit your real key into the code.

---

## 3. Deploy it for free so it has a real public link

The easiest free option that keeps a backend (not just static files) alive is
**Render**. Steps:

### a) Put the project on GitHub
1. Create a free GitHub account if you don't have one: https://github.com
2. Create a new repository (e.g. `ksa-spain-predictor`)
3. Upload this whole `wc-app` folder to it (drag-and-drop works on github.com,
   or use `git push` if you're comfortable with git)

### b) Connect it to Render
1. Go to https://render.com and sign up (free, can use your GitHub account)
2. Click **New +** → **Web Service**
3. Connect your GitHub repo
4. Render will detect it's a Node app. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   - `ADMIN_KEY` = (pick your own secret, e.g. `Saudi2026Win!`)
6. Click **Create Web Service**

Render will give you a live URL like:
```
https://ksa-spain-predictor.onrender.com
```

That's the link you send to friends. Your admin page is the same link with
`/admin.html` at the end:
```
https://ksa-spain-predictor.onrender.com/admin.html
```

**Note:** Render's free tier "sleeps" the app after ~15 minutes of no traffic,
so the first visit after a quiet period takes ~30 seconds to wake up. That's
fine for casual friend-group use — just open it a minute before sharing it
around match time so it's already awake.

---

## 4. On match day

1. Share the main link with friends — they enter their name + score
2. Everyone's predictions show up on the page for everyone (it polls for
   updates every 5 seconds, so no one needs to refresh manually)
3. After the real match ends, open **your** `/admin.html` link, enter your
   admin key and the real final score, and click **Publish Result**
4. Everyone's page automatically lights up with confetti and highlights the
   winner(s) — no refresh needed

---

## Troubleshooting

- **"Could not reach the server"** on the page → the backend isn't running
  (locally) or hasn't finished deploying (on Render). Check the terminal /
  Render logs for errors.
- **Admin key rejected** → make sure you're typing the exact value you set as
  `ADMIN_KEY` on Render (or the local default `changeme123` if testing
  locally without setting one).
- **Want to reset everything** → delete `predictions.json` and `result.json`
  and restart the server.
