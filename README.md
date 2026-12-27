# Suiteloom

A test management platform that reads the automated tests you already have, whatever language they are written in, and organises them into test cases and suites.

Recognition is deterministic: source code is parsed, not guessed at, and never run. The product makes no AI or model calls.

## What works today

Point Suiteloom at a folder and it lists the pytest and unittest tests it finds, with their classes, descriptions, tags, skips and number of cases. Nothing is saved yet. [MILESTONES.md](MILESTONES.md) describes what comes next.

## Run it

You need Node 22 or later.

```bash
npm ci
npm run build
npm start
```

Open http://localhost:4310 and enter the full path of a folder, such as `samples/library-lending-python` inside this repository. Set `PORT` to use another port.

After the build, `dist/` runs with Node alone: no internet connection and no `node_modules`.

## Develop it

| Command | What it does |
| --- | --- |
| `npm test` | Unit and server tests |
| `npm run test:e2e` | Builds, then tests in the installed Chrome. Set `CHROME_PATH` if it is not found |
| `npm run check` | Type check and all tests |
| `npm run dev:web` | Interface with live reload, next to a running `npm start` |

| Path | Contents |
| --- | --- |
| `src/python.ts` | Recognises Python tests from the syntax tree |
| `src/recognisers.ts` | List of supported languages |
| `src/scan.ts` | Walks a folder and collects tests and problems |
| `src/server.ts` | Local web server and API |
| `web/` | Browser interface |
| `samples/` | Made-up projects in four languages, with neglected tests and a record of what is wrong |
| `vendor/grammars/` | Parser grammars, bundled for offline use |

To add a language, implement `Recogniser` from `src/types.ts` and add it to `src/recognisers.ts`. The grammars for Java, JavaScript, TypeScript and C# are already bundled.

## Known limits

- Custom pytest naming rules (`python_files`, `python_classes`, `python_functions`) are not read.
- Tests inherited from a base class are listed once, on the class that defines them.
- A base class from another file counts as a unittest case only if its name ends in `TestCase`.

## License

[MIT](LICENSE)
