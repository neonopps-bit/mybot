# weekday Minecraft bot

A lightweight Node.js / Mineflayer bot for a Minecraft Java server.

## Requirements

- Node.js 20 or newer
- Permission from the server owner/admin to run a bot
- A Minecraft account if the server uses online-mode authentication

## Environment variables

Set these in your hosting provider's environment-variable settings. Do not put passwords, access tokens, or account credentials in this repository.

| Variable | Required | Default | Meaning |
| --- | --- | --- | --- |
| `MC_HOST` | Yes | — | Server address, without `https://` |
| `MC_PORT` | No | `25565` | Java server port |
| `MC_USERNAME` | Yes | — | Minecraft account name/email, depending on auth mode |
| `MC_AUTH` | No | `microsoft` | `microsoft` for online-mode, `offline` only for an offline-mode server |
| `MC_VERSION` | No | Auto-detect | Set only if version auto-detection fails |
| `MIN_MOVE_SECONDS` | No | `45` | Minimum delay between small movements |
| `MAX_MOVE_SECONDS` | No | `90` | Maximum delay between small movements |
| `MC_RECONNECT` | No | `true` | Reconnect after a disconnect unless set to `false` |
| `MC_SERVER_AUTH_MODE` | No | `login` | `register` for the bot account's first registration, then change to `login` |
| `MC_SERVER_AUTH_PASSWORD` | Yes | — | Password for the server's Simple Login plugin; keep it private |

For an offline-mode server protected by Simple Login, set `MC_AUTH=offline` and `MC_SERVER_AUTH_PASSWORD` in the host's private environment settings. On the bot account's first join, set `MC_SERVER_AUTH_MODE=register`; after it registers successfully, change that setting to `login` for future joins. Use a unique password of at least 8 characters. Never commit it to GitHub or send it in chat.

## Run locally

```bash
npm install
npm start
```

For Microsoft authentication, watch the first startup logs for the Microsoft device-login instructions and complete them yourself. Keep any generated authentication data private.

## Deploy

Use **Node.js** as the runtime and `npm start` as the start command. Add the environment variables above in the host's private settings, then deploy.

The bot makes brief movements at random intervals. It can still be kicked by server rules, maintenance, anti-cheat, or network problems; reconnecting cannot override those rules. Avoid placing it somewhere dangerous, such as near a cliff, lava, or hostile mobs.
