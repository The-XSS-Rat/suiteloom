# Milestones

Suiteloom shows what an existing project already tests, at which level and in which environment, and where the gaps are.

Nothing below is built yet. Each milestone is a piece of work of its own, and its "Done" line is what has to be true to call it finished. The [sample projects](samples/README.md) contain planted problems, and [a record of them](samples/planted-problems.json) to check the results against.

## The rules Suiteloom follows

1. **Lowest level first.** Each behaviour is tested at the lowest level that can prove it: unit, then integration, then API, then GUI. GUI tests cost the most and fail the most often.
2. **No repeats within an environment.** Once a level proves a behaviour, a higher level does not test it again in the same environment.
3. **Repeats across environments are fine.** The same suite can run on the test, integration and acceptance environments, because each has its own configuration.
4. **The suite type matters.** A smoke suite may repeat what lower levels prove. Regression and full suites may not.
5. **Acceptance is usually manual.** A manual test there is normal, not a finding.

A guarantee is therefore a behaviour, proven at a level, in an environment. Every finding names the rule behind it. No AI is involved.

## 1. More languages

Recognise Java (JUnit 4 and 5, TestNG), JavaScript and TypeScript (Jest, Vitest, Playwright, Cypress), and C# (NUnit, xUnit).

**Done:** the scan lists every automated test in the four samples with the right framework, group, tags, skips and case count, and nothing else.

- **Hard part:** frameworks share names. `@Test` exists in three Java frameworks, and `describe` and `it` in four JavaScript ones.
- **Open:** how should a test be listed when its name is only known at run time?

## 2. One view of every test

Give each automated test a level, import manual cases from CSV and Markdown, and show the shape of the whole against the test pyramid.

**Done:** every automated test and manual case in the samples appears once, and at least 95% have the level given in the record without being corrected by hand.

- **Hard part:** folder names lie. The level has to come from what a test does, such as opening a browser, calling HTTP or writing files.
- **Hard part:** every team writes its manual cases in its own columns.
- **Open:** what mix of levels counts as healthy, and is it the same for every project?

## 3. Suites and environments

Save projects, group tests into smoke, regression and full suites using rules, and say in which environments each suite runs.

**Done:** after a restart, every suite, rule, environment and manual change is unchanged, and a suite of 10,000 tests opens within one second.

- **Hard part:** keeping what the code says apart from what a person changed.
- **Open:** does each project define its own environments, or is there a fixed list?
- **Open:** is a rule written as text, built from fields, or both?

## 4. Find the mess

Report duplicates, old skips, tests of removed features, tests without checks, mixed tags, tests no suite runs, and repeats at a higher level in the same environment.

**Done:** at least 90% of the planted problems of these kinds are found, and none of the tests recorded as `look-alike`, `worth-keeping` or `other-environment` is reported as waste.

- **Hard part:** recognising that a unit test and a manual case prove the same behaviour, when they share no code.
- **Open:** which kind of mess should be shown first?

## 5. Find the gaps

Read the application's source code, work out which tests reach which behaviour, and show what is untested or tested at too high a level.

**Done:** every recorded `gap` is found and at least 90% of the `too-high` tests, each with the recorded lowest level, and at most one in ten findings is wrong.

- **Hard part:** following calls from a test to the code, including through HTTP and the browser.
- **Hard part:** deciding the lowest level that can prove a behaviour from readable rules, such as "touches no file, network or clock, so a unit test can prove it".
- **Open:** what counts as one behaviour: a function, a branch, a route, or something a person names?

## 6. Rescans

Scan a project again and show what was added, changed, moved, renamed or removed, without losing manual changes.

**Done:** in a scripted set of 50 renames, moves and edits, at least 45 tests keep their identity and manual changes, and none is linked to the wrong test.

- **Hard part:** telling a renamed test from one that was removed while another was added.
- **Open:** how sure must a match be before it is made without asking?

## 7. Test runs and history

Import results, starting with JUnit XML, link them to tests, and show how each test behaves over time in each environment.

**Done:** results from every framework in the samples can be imported for two environments, with at least 95% linked to the right test and none to a wrong one.

- **Hard part:** frameworks name the same test differently in their reports.
- **Open:** how are manual acceptance runs recorded, and by whom?

## 8. Generating test code

Write tests for the gaps in a chosen framework, using templates and fixed rules only.

**Done:** 20 tests generated for recorded gaps run without being edited, and a rescan recognises each one at the level it was meant for.

- **Hard part:** never overwriting code that a person has edited.
- **Open:** which framework comes first?
