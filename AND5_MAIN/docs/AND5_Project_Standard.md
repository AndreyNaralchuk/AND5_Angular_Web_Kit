# AND5 project standard

Date: 2026-12-20. This document is the source of the standard. The other AND5 repositories link to it:
`F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN\docs\AND5_Project_Standard.md`.

The layout follows AWC (Active Workspace Client): the `stage` folder is `AND5_MAIN`.

## Layout

```text
AND5_<Name>\                 git root = AND5_ROOT
  README.md                  SHORT: one paragraph, link to AND5_MAIN\README.md,
                             table AWC -> AND5, start commands, table of env variables
  LICENSE
  CLAUDE.md                  rules for Claude sessions: secrets, checks, link to the standard
  .gitignore  .gitattributes (paths with AND5_MAIN/ prefix)
  .github\workflows\ci.yml   runs the checks of AND5_MAIN
  AND5_MAIN\                 = AWC stage
    README.md                FULL description (badges, status, features, install, checks, license)
    AND5_initenv.ps1         environment variables (AWC initEnv); dot-source it
    AND5_aw.ps1              one entry for all commands (AWC aw): AND5_aw.ps1 <command> [args]
    AND5_build.ps1           full build into out\ (AWC awbuild)
    AND5_start.ps1           dev servers (AWC aw start)
    AND5_check.ps1           all checks, the same as CI
    AND5_deploy.ps1          upload to one.com            (only sites: FMS, andrey_fi)
    AND5_backup.ps1          copy from one.com            (only sites)
    AND5_release.ps1         .tgz files into out\releases\ (only the Kit)
    package.json             the ONE package.json of the stage (AWC stage\package.json)
    package-lock.json, tool configs (.prettierrc ...)
    node_modules\            the ONE node_modules of the stage (not in git)
    docs\                    INDEX.md, documents, YYYY_MM_DD\ reports
    src\
      solution\kit.json      the solution (solutionId, solutionName)
      image\                 shared images and icons
      <Kit>\kit.json         the group of modules (AWC kit): name, level, kitDeps, modules
      <Kit>\<module>\        one module: module.json, package.json or composer.json, src\, tests\
    tests\                   only tests over several modules
    out\                     all build output (not in git). No build\ or dist\ folders at other places
      site\                  a web site
      deploy\                files for the upload
      <package>\             one folder per package: a ready package with its package.json
      releases\              own .tgz (the Kit)
    repo\                    .tgz of other AND5 repos (AWC stage\repo: ready kits from outside)
    config\                  templates only: *.example.*
    tools\                   tools (check_docs.mjs, one-off checks)
    local\                   not in git: config, data, logs, tmp, backups
```

The modules are in one group folder, as kits in AWC: `src\AND5_Kit\<module>\` (Kit), `src\AND5_FMS\<module>\` (FMS), `src\AND5_andrey_fi\<module>\` (andrey_fi).
Assets that a tool takes only from its own folder (Angular) are copied from `src\image\` by a script, not kept twice in git.

## Rules

1. Every script starts with `AND5_` and is in `AND5_MAIN`.
2. Every script has this header:

```text
# ---------------------------------------------------------
# AND5_<name>.ps1  / <date> / ANa
# <what it does, 1-3 lines>
# ---------------------------------------------------------
```

3. Every script dot-sources `AND5_initenv.ps1` first.
4. `AND5_initenv.ps1` sets these variables:

| Variable | Value |
|---|---|
| `AND5_PROJECT` | name of the project, for example `AND5_Angular_Web_Kit` |
| `AND5_ROOT` | git root |
| `AND5_MAIN` | the `AND5_MAIN` folder |
| `AND5_SRC` | `AND5_MAIN\src` |
| `AND5_OUT` | `AND5_MAIN\out` |
| `AND5_LOCAL` | `AND5_MAIN\local` |
| `NODE_ENV` | `development` (build, check and release scripts of the Kit set `production`) |

5. The old name `AND5_KIT_HOME` is replaced by `AND5_ROOT`.
6. Never print or list environment variables by the prefix `AND5_`. A secret key variable has this prefix.
7. There are two READMEs (owner decision, 2026-12-19). The root one is short. `AND5_MAIN\README.md` is the full one. Exception, the Kit (2026-12-25): the full one is `AND5_MAIN\docs\README_FULL.md`, `AND5_MAIN\README.md` only links to it, and there is no `INDEX.md`. Style: `F:\DEV_HOME\AI_Projects\CodeStyles\AND5_program_documentation_style_EN.md`.
8. Texts: English first, short sentences, simple words (ASD-STE100). Kit: English only. FMS: English + `<name>_RU.md` pairs. andrey_fi: `TECH_STACK.md` in Russian.
9. `AND5_aw.ps1 <command> [args]` is the one entry, as `aw` in AWC. The commands `start`, `build`, `check`, `release` call `AND5_<command>.ps1` and pass the args. No command or `help` prints the list.
10. One `package.json` and one `node_modules` in `AND5_MAIN`. A module with its own `package.json` is an npm workspace of it.
11. Tests are in the module: `<module>\tests\` (browser tests: `<module>\tests\e2e\`). Only tests over several modules stay in `AND5_MAIN\tests\`.
12. `out\` has one folder for each result: `site\` for a web site, `deploy\` for the upload files, one folder per package (`out\ui`, `out\md`, `out\astro`), `releases\` for own `.tgz`. A package folder is ready: it has its `package.json`, so `npm pack` works from it.
13. `kit.json` `kitDeps` names the kits that the kit uses from other repos. FMS uses `"AND5_Kit"`. Their `.tgz` files are in `AND5_MAIN\repo\`.

## Where each project is

| Project | Modules |
|---|---|
| `AND5_Angular_Web_Kit` | `src\AND5_Kit\`: `ui`, `md`, `astro`, `demo` |
| `AND5_FMS` | `src\AND5_FMS\`: `server` (PHP Slim 4), `web` (Angular) |
| `AND5_andrey_fi` | `src\AND5_andrey_fi\`: `hosting_test`. Later `site` (Astro) and `api` (PHP) |

## AWC -> AND5

| AWC | AND5 |
|---|---|
| `stage` | `AND5_MAIN` |
| `stage\src` | `AND5_MAIN\src` |
| kit folder in `src` | `AND5_MAIN\src\<Kit>\` with `kit.json` |
| `kit.json` `kitDeps` | `kit.json` `kitDeps` (kits from other repos, for example `"AND5_Kit"`) |
| `src\solution\kit.json` | `AND5_MAIN\src\solution\kit.json` (same) |
| `src\image` | `AND5_MAIN\src\image` (same) |
| `out` | `AND5_MAIN\out` (same) |
| `stage\repo` | `AND5_MAIN\repo` (.tgz of other AND5 repos) |
| `stage\node_modules` | `AND5_MAIN\node_modules` |
| `stage\package.json` | `AND5_MAIN\package.json` |
| `initEnv` | `AND5_initenv.ps1` |
| `aw` | `AND5_aw.ps1` |
| `awbuild` | `AND5_build.ps1` |
| `aw start` | `AND5_start.ps1` |
