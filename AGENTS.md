# Working on Hello World

- Keep the example small enough to follow in one C file. Use the [README](README.md) for prerequisites and the [Makefile](Makefile) for build flags.
- Work on a branch and open a pull request into `main`. Leave merging to the maintainer. Keep machine paths, ROMs, card images and generated files out of Git.
- Run `make test` after changes. Check the opening, idle and SPACE screenshots in `build/`. Use `make run` for an interactive check.
- Keep the JNEXT scripts in `tests/` aligned with the program’s state values. Use the map from the same build to look up symbols.
- Treat the two `.scr` files as reviewed expectations. For an intentional display change, capture a candidate with JNEXT’s `screenshot` command using a `.scr` filename under `build/`. Check the matching PNG by eye, replace only the affected reference and explain the change in the pull request. Never regenerate references in CI.
- Update the pinned compiler image and emulator package through pull requests. Verify their digests and review the resulting screenshots before merging.
