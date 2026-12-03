# Getting started as a contributor

1. Read the [README](../../README.md), [AGENTS.md](../../AGENTS.md), [where to make changes](../../WHERE_TO_CHANGE.md), and the GitHub issue.
2. Check issue dependencies, start from the current `main`, and state which files your change will touch.
3. Documentation checks need Python 3.11 or newer. From the repository root, run `python3 scripts/generate_requirement_views.py --check` and `python3 -m unittest discover -s tests -v`.
4. When you change the requirements source, run the generator without `--check` to refresh derived views. Do not edit them by hand.
5. After verification, use a small reviewed commit directly on `main`. Include `Refs #<Issue>` and record the checks actually run. No new branches, required pull requests, or force pushes.

For a first contribution, read the [documentation map](../README.md) and check [the English documentation tracker](https://github.com/mazer666/PhairCom/issues/19) or another open issue for a clearly scoped task. If you do not have write access, open an issue or comment on an existing one to discuss your contribution with a maintainer. Use English for project documentation, but keep user-facing examples in the language they test.

There is no pilot-ready app build. For isolated M0 test builds, device evidence, and remaining platform work, see [the device spike](https://github.com/mazer666/PhairCom/issues/7).
