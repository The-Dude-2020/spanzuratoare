# Spânzurătoarea

A Romanian hangman game for the browser. It has seven themes and a two-player mode.

## Run

- Run `npm ci`.
- Run `npm start`. Open `http://localhost:3030`.
- Set `PORT` to use a different port.

## Test

- Run `npm test`.

## Deploy with Docker

- Create the network once: `docker network create proxy-net`.
- Run `scripts/deploy.sh`.

A reverse proxy can serve the game under a path prefix. The proxy must remove the prefix.

## Server

- Node 22 and Express 4.
- The server keeps the games in memory. A restart removes them.
- A game expires 24 hours after its last use.
- The server keeps at most 5,000 games.
- One client address can start 40 games a minute.
- The server reads `X-Forwarded-For` only from a proxy on a private address.

## Words

The word lists are in `server/words/`, one file for each theme.

- Use comma-below `ș` and `ț`.
- Separate words with commas.
- `usor` words are words that a young child knows.
- Run `npm test` to check the rules.

The HTTP contract is in `docs/design.md`.
