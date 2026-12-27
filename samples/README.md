# Sample projects

Small made-up applications with realistic tests, for trying out and testing Suiteloom. All names and data are invented.

| Folder | Frameworks | Recognised today |
| --- | --- | --- |
| `library-lending-python` | pytest, unittest | Yes |
| `storefront-web` | Vitest, Jest, Playwright, Cypress | No |
| `parcel-tracking-java` | JUnit 5, JUnit 4, TestNG | No |
| `room-booking-dotnet` | NUnit, xUnit | No |

Each project contains cases a recogniser should get right: parameterised tests, skipped tests, tags on tests and on whole classes, nested groups, and names that are built at run time.

Suiteloom only reads these files. To run the Python tests: `cd library-lending-python && python -m pytest`. The Playwright and Cypress tests in `storefront-web` describe a shop that is not included, so they cannot be run.
