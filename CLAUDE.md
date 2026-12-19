# CLAUDE.md - AND5 Angular Web Kit

Rules for Claude sessions in this repository.

- Never print or list environment variables by the prefix `AND5_`. A secret key variable has this prefix.
- Before a commit run `AND5_MAIN\AND5_check.ps1`. It must end with exit code 0.
- The layout and the rules of the project: `AND5_MAIN\docs\AND5_Project_Standard.md`.
- Every script is in `AND5_MAIN`, starts with `AND5_` and dot-sources `AND5_initenv.ps1`.
- The one entry for all commands is `AND5_MAIN\AND5_aw.ps1` (`start`, `build`, `check`, `release`).
- Build output goes to `AND5_MAIN\out\`. Do not add other `build\` or `dist\` folders to Git.
- The `.tgz` files of a release are in `AND5_MAIN\out\releases\`. They are not in Git.
- Keep the MIT license (`LICENSE`).
- All texts in files are English. Use short sentences and simple words.
- Do not push without the request of the owner.
