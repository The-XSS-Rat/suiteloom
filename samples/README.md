# Sample projects

Small made-up applications with the kind of tests you find when you take over a project: copied, forgotten, tested at the wrong level, or missing. All names and data are invented.

| Folder | Application | Frameworks | Recognised today |
| --- | --- | --- | --- |
| `library-lending-python` | Library loans, with SQLite and an HTTP interface | pytest, unittest | Yes |
| `storefront-web` | A small web shop | Vitest, Jest, Playwright, Cypress | No |
| `parcel-tracking-java` | Parcel states and prices, with an HTTP interface | JUnit 5, JUnit 4, TestNG | No |
| `room-booking-dotnet` | Room booking, saved to a file | NUnit, xUnit | No |

Every project also has manual re-test cases in `manual/`, some of them for the acceptance environment, and commands for a smoke, regression and full suite. The shop's smoke suite can run on three environments: `SHOP_ENV=acceptance npm run test:smoke`. The addresses are invented, so only `test` works.

## The planted problems

[planted-problems.json](planted-problems.json) lists every problem that was put in on purpose, so that a feature that finds them can be checked against it. It also states the level of each test file, whatever folder it is in. It includes tests that look like a problem but are not: `look-alike`, `worth-keeping` and `other-environment`.

If you change a test here, update that file too. `npm test` checks that everything it names exists.

## Running them

Suiteloom only reads these files, so none of this is needed to use it.

- `library-lending-python`: `make full` (needs pytest)
- `storefront-web`: `npm install`, then `npm start` to open the shop, or `npm test`
- `parcel-tracking-java`: `./run-tests.sh full` (needs Java 21 and Maven)
- `room-booking-dotnet`: `./run-tests.sh full` (needs .NET 8 and access to NuGet)
