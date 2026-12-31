<div align="center">
  <img src="public/icon.svg" width="96" alt="Mochi, the NUDGE cat mascot" />
  <h1>NUDGE</h1>
  <p><strong>A cozy little nudge toward what matters.</strong></p>
  <p>Plan your day, find your focus, and make progress at your own pace. 🌸</p>
  <p>
    <a href="https://nudge-ultimate-to-do-app.lovable.app"><strong>Open NUDGE ↗</strong></a>
  </p>
  <br />
  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=20232A" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-ready-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/TanStack-Start-FF4154?style=flat-square" alt="TanStack Start" />
    <img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  </p>
</div>

---

## ☁️ A softer way to stay on track

NUDGE is a desktop-first task workspace with a warm, pastel feel. It brings everyday planning, a customizable focus timer, and a little lofi corner together in one calm place.

| ✨ Make a plan | 🌷 Find your flow |
| --- | --- |
| Sort work into Today, Inbox, Upcoming, and your own pages. Add due dates, tags, subtasks, and notes. | Pick a focus and tea-break length, start a Pomodoro session, and celebrate each finish. |
| 🗂️ See the whole picture | 🎧 Set the mood |
| Switch between list, board, and calendar views. | Choose a cozy lofi station or paste a Spotify playlist link. |

You can also switch between Milk Tea and Cozy Midnight themes, search with **Ctrl/⌘ + K**, and quick-add a task with **Ctrl/⌘ + N**.

## 🐾 Your workspace, your devices

Google sign-in supports your account and profile. Tasks and notes are saved in that browser's local storage, so they **do not currently sync between devices or browsers**. Spotify's embedded player may ask you to sign in to Spotify for full-length playback.

## 🛠️ Run it locally

You’ll need [Bun](https://bun.sh/) and access to a Lovable Cloud project configured for Google sign-in.

```bash
bun install
bun run dev
```

For local sign-in, create a `.env` file in the project root and set the public app configuration:

```dotenv
VITE_SUPABASE_URL=your_lovable_cloud_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Use only the publishable key here—never put a private or service-role key in a `VITE_` variable. If you host the app on another domain, add that domain to the sign-in redirect settings for your project.

Useful checks:

```bash
bun run test
bun run build
```

## 🌱 Built with

React · TypeScript · TanStack Start · Tailwind CSS · Zustand · Lovable Cloud

<div align="center">
  <br />
  <sub>Made for small steps, soft starts, and the occasional iced matcha. 🍵</sub>
</div>
