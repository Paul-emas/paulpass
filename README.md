# PaulPass

PaulPass is a peer-to-peer password and notes manager for the desktop. Entries are kept in a local [Autopass](https://github.com/holepunchto/autopass) vault and synced directly between your own devices over [Hyperswarm](https://github.com/holepunchto/hyperswarm). There is no server, account or cloud storage. App updates are delivered the same way, peer to peer, through [Pear](https://docs.pears.com).

## Table of Contents

- [Tech Stack](#tech-stack)
- [UI Design](#ui-design)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Scripts](#scripts)
- [Architecture](#architecture)
- [Testing](#testing)
- [Planned Improvements](#planned-improvements)
- [Deployment](#deployment)

## Tech Stack

| Layer                   | Technology                                                                                                                                                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P2P runtime and updates | [Pear](https://docs.pears.com) (`pear-runtime`): runs the Bare workers and delivers peer-to-peer over-the-air (OTA) updates                                                                                                                         |
| Desktop shell           | [Electron](https://www.electronjs.org) and [Electron Forge](https://www.electronforge.io) for packaging and installers                                                                                                                              |
| UI                      | [React 19](https://react.dev) with [zustand](https://zustand.docs.pmnd.rs) for state, bundled by [esbuild](https://esbuild.github.io)                                                                                                               |
| Styling                 | [Tailwind CSS v4](https://tailwindcss.com) with `@tailwindcss/forms` and `@fontsource` fonts                                                                                                                                                        |
| Vault and sync          | [Holepunch Autopass](https://github.com/holepunchto/autopass) on [Corestore](https://github.com/holepunchto/corestore) and [Hyperswarm](https://github.com/holepunchto/hyperswarm), running in a [Bare](https://github.com/holepunchto/bare) worker |
| Testing                 | [Jest](https://jestjs.io) with `babel-jest`                                                                                                                                                                                                         |
| Code quality            | [Prettier](https://prettier.io) (`prettier-config-holepunch`) and [lunte](https://github.com/holepunchto/lunte)                                                                                                                                     |

## UI Design

I used AI to help plan and draft the UI, turning the idea I had in my head into a prototype before building it in React and Tailwind. You can view the prototype here: [PaulPass UI prototype (Google Stitch)](https://stitch.google.com/preview/9618408089156542877?node-id=node_18235590812342428402).

## Prerequisites

- [Node.js](https://nodejs.org) 22 or newer.
- npm. Do not use pnpm or yarn: pnpm breaks `forge.config.js`.
- git.
- The [Pear CLI](https://docs.pears.com), via `npx pear`. You need it to create an upgrade key with `pear touch`.
- macOS only: Xcode Command Line Tools (`xcode-select --install`), for the native modules built during install.

## Setup

1. **Clone the repository**

   ```sh
   git clone <repo-url> paulpass
   cd paulpass
   ```

2. **Install dependencies**

   ```sh
   npm install
   ```

   If native module builds fail on macOS, use the scripted install, which skips install scripts and then rebuilds the native modules:

   ```sh
   npm run install:mac
   ```

3. **Check the upgrade key**

   `package.json#upgrade` must hold a valid `pear://` link. `npm start`, `npm run package` and `npm run make` all refuse to run without one. To create a key of your own:

   ```sh
   npx pear touch
   ```

   Copy the printed `pear://…` link into the `upgrade` field of `package.json`.

4. **Start the app in development**

   ```sh
   npm start
   ```

   This builds the renderer (`scripts/build-renderer.js`), launches Electron with updates disabled, and spawns the two Bare workers. Development data is stored in `<tmpdir>/pear/PaulPass`.

5. **(Optional) Run a second instance**

   To try syncing between two vaults on one machine, start another instance with its own storage directory:

   ```sh
   npm start -- --storage /tmp/paulpass-peer-2
   ```

6. **Run the tests and the linter**

   ```sh
   npm test
   npm run lint
   ```

7. **Package the app or build installers**

   ```sh
   npm run package   # → out/PaulPass-<platform>-<arch>/
   npm run make      # → installers in out/make/
   ```

   Always check a packaged build after changing anything under `workers/`. Bare resolves modules differently in a packaged app, so a worker can work under `npm start` and still crash in the package.

## Scripts

| Script                   | What it does                                                               |
| ------------------------ | -------------------------------------------------------------------------- |
| `npm start`              | Development run with updates turned off                                    |
| `npm start -- --updates` | Development run that also downloads updates (they can't be applied in dev) |
| `npm test`               | Runs the Jest unit tests in `test/`                                        |
| `npm run lint`           | `prettier --check . && lunte` (this is what CI runs)                       |
| `npm run format`         | `prettier --write . && lunte --fix`                                        |
| `npm run build:renderer` | Bundles React and Tailwind into `renderer/dist/`                           |
| `npm run watch:renderer` | Same as `build:renderer`, rebuilding on every change                       |
| `npm run package`        | Packages the app into `out/`                                               |
| `npm run make`           | Builds platform installers into `out/make/`                                |

## Architecture

The renderer is sandboxed and cannot reach the network or the disk. All vault work happens in a Bare worker, and the Electron main process only brokers messages between the two.

```
┌──────────────────────────────┐
│ Renderer (React + Tailwind)  │  renderer/
│  components → hooks          │
│  zustand store: bridge.js    │
└──────────────┬───────────────┘
               │ window.bridge.autopass.*      electron/preload.js
               ▼
┌──────────────────────────────┐
│ Electron main (IPC broker)   │  electron/main.js
│  ipcMain 'autopass:request'  │  allow-lists methods, matches replies by id
└──────────────┬───────────────┘
               │ FramedStream pipe, JSON frames
               ▼
┌──────────────────────────────┐   ┌──────────────────────────────┐
│ Bare worker: autopass.js     │   │ Bare worker: main.js         │
│  Autopass vault              │   │  pear-runtime updater        │
│  Corestore + Hyperswarm      │   │  P2P OTA updates             │
└──────────────────────────────┘   └──────────────────────────────┘
```

### Request flow

1. A component calls a store action such as `addEntry(key, value)` in `renderer/bridge.js`.
2. The store calls `window.bridge.autopass.add(key, value)`, which the preload exposes.
3. The main process gives the request an id and writes `{ id, method, params }` to the worker pipe.
4. `workers/autopass.js` runs the method on the Autopass vault and replies with `{ id, result }` or `{ id, error }`.
5. When the vault changes, whether locally or from a paired device, the worker emits `{ event: 'update' }` and the store reloads its entries.

The worker supports these methods: `invite`, `pair`, `add`, `get`, `list` and `remove`.

### Project layout

```
electron/        main process (window, worker spawning, IPC broker) and preload bridge
workers/         Bare workers: autopass.js (vault) and main.js (updater)
renderer/
  bridge.js      zustand store wrapping window.bridge
  root.jsx       React entry point
  components/    UI: top bar, jar, items panel, countertop, dialogs, ui primitives
  hooks/         use-vault, use-theme, use-jar-lid, use-copy-to-clipboard
  styles.css     Tailwind v4 entry and design tokens
scripts/         build-renderer.js (esbuild + Tailwind CLI)
test/            Jest unit tests
build/, flatpak/ packaging assets and store manifests
docs/            deployment manual
```

### Storage

| Context     | Location                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------- |
| Development | `<tmpdir>/pear/PaulPass`                                                                  |
| macOS       | `~/Library/Application Support/PaulPass`                                                  |
| Linux       | `$XDG_CONFIG_HOME/PaulPass` (or `~/.config/PaulPass`), Snap: `$SNAP_USER_COMMON/PaulPass` |
| Windows     | `%USERPROFILE%\AppData\Local\PaulPass`                                                    |
| Custom      | `--storage <dir>`                                                                         |

The vault lives in `pear-runtime/pass` inside that directory.

## Testing

The unit tests use Jest and target the zustand store in `renderer/bridge.js`. Each test replaces `window.bridge` with a mock and loads a fresh copy of the store, so no Electron or Bare worker runs.

| Area               | What is checked                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Loading the invite | The invite loads at startup, failures set `inviteError`, and `refreshInvite` recovers from an earlier error |
| Adding a note      | `autopass.add` gets the note, entries are reloaded, and failures return `false` with `entriesError` set     |
| Removing a note    | `autopass.remove` gets the key, entries are reloaded, and failures return `false` with `entriesError` set   |

```sh
npm test
```

## Planned Improvements

- **Master password encryption:** encrypt vault entries with a key derived from a master password, so secrets are unreadable on disk and the app opens locked until the password is entered.
- **Multiple vaults:** create, switch between and pair separate vaults (for example personal and work), each with its own invite and entries.
- **Pairing with a shared invite code:** a "join vault" screen that calls `autopass.pair(invite)` to link a second device. The worker already supports it.
- **Better loading states:** show progress while the worker starts, the vault opens and devices pair, instead of empty views.
- **Smaller components:** split large components such as `app.jsx` into smaller, focused ones.
- **More tests:** cover `useVault`, the React components and the worker methods.
- **TypeScript:** catch errors during development and make the bridge, store and worker protocol type-safe.

## Deployment

Releasing PaulPass peer to peer is covered step by step in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): staging, provisioning, multisig, CI and store submissions.
