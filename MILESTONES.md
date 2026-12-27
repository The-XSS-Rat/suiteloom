# Milestones

Each milestone is a piece of work of its own. Nothing below is built yet. The open questions are design choices to settle before starting.

## 1. More languages

Recognise Java (JUnit 4 and 5, TestNG), JavaScript and TypeScript (Jest, Vitest, Playwright, Cypress), and C# (NUnit, xUnit).

**Done when** every test in `samples/` is listed with the right framework, group, tags, skips and case count.

**Hard parts**
- Several frameworks share names: `@Test` exists in JUnit 4, JUnit 5 and TestNG, and `describe` and `it` in four JavaScript frameworks.
- JavaScript test names can be built at run time, inside loops or templates.

**Open questions**
- What should the list show for a test whose name is only known at run time?
- When a file does not say which framework it uses, should Suiteloom look at the project's configuration or leave it unidentified?

## 2. Suites

Save scanned tests, group them into suites that follow the code's folders, classes and tags, and let people reorganise them and add rules such as "everything tagged smoke".

**Done when** a project survives a restart, tests can be moved, renamed and tagged in the browser, and rule-based suites stay up to date.

**Hard parts**
- Keeping what the code says separate from what a person changed.
- Staying fast with ten thousand tests.

**Open questions**
- Can a test be in more than one suite?
- Are rules written as text, built from fields, or both?

## 3. Rescans

Scan a project again and show what was added, changed, moved, renamed or removed, without losing manual changes.

**Done when** renaming a test, moving a file and reformatting code all keep the test's identity, history and manual edits.

**Hard parts**
- Telling a renamed test from one that was removed while another was added.
- Not reporting tests as removed because a file could not be read.

**Open questions**
- How sure must a match be before it is made without asking?
- What happens to manual changes on a test that disappears?

## 4. Test runs and history

Import results, starting with JUnit XML, link them to the recognised tests, and show how each test has behaved over time.

**Done when** results from every sample framework are linked to the right tests, and a test's page shows its history.

**Hard parts**
- Frameworks name the same test differently in their reports.
- Parameterised tests produce many results for one recognised test.

**Open questions**
- Should people also be able to record manual runs?
- How long is history kept?

## 5. Generating test code

Write new test files in a chosen framework from the cases managed in Suiteloom, using templates and fixed rules only.

**Done when** generated files run in their framework and are recognised by a rescan as the cases they came from.

**Hard parts**
- Producing code that people want to keep, in the style of the project.
- Never overwriting code that a person has edited.

**Open questions**
- What does a case need to contain before code can be generated from it?
- Which framework comes first?
