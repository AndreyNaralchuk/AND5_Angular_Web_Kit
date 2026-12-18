# AND5 Angular Web Kit

A web framework for static sites with articles: design tokens, Angular components, Markdown to HTML and an Astro site build. The layout is like the AWC `stage` folder: `AND5_MAIN` is the stage. Full description: [AND5_MAIN\README.md](AND5_MAIN/README.md). Project standard: [AND5_Project_Standard.md](AND5_MAIN/docs/AND5_Project_Standard.md).

| AWC | AND5 |
|---|---|
| `stage\` | `AND5_MAIN\` |
| `stage\src\` (modules) | `AND5_MAIN\src\` (`AND5_Kit\`: `md`, `astro`, `ui`, `demo`) |
| `src\solution\kit.json` | `AND5_MAIN\src\solution\kit.json` |
| `src\image\` | `AND5_MAIN\src\image\` |
| `stage\out\` (local build) | `AND5_MAIN\out\` (`out\ui`: built library) |
| `initEnv` | `AND5_MAIN\AND5_initenv.ps1` |
| `awbuild` | `AND5_MAIN\AND5_build.ps1` |
| `aw start` | `AND5_MAIN\AND5_start.ps1` |

```powershell
cd F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN
.\AND5_build.ps1      # npm run build
.\AND5_start.ps1      # npm run dev
.\AND5_check.ps1      # all checks, like CI
.\AND5_release.ps1    # .tgz files into releases\
. .\AND5_initenv.ps1  # only the environment variables
```

| Variable | Value |
|---|---|
| `AND5_PROJECT` | `AND5_Angular_Web_Kit` |
| `AND5_ROOT` | git root (the folder above `AND5_MAIN`) |
| `AND5_MAIN` | the `AND5_MAIN` folder |
| `AND5_SRC` | `AND5_MAIN\src` |
| `AND5_OUT` | `AND5_MAIN\out` |
| `AND5_LOCAL` | `AND5_MAIN\local` (not in Git) |
| `NODE_ENV` | `development`. `AND5_build.ps1`, `AND5_check.ps1` and `AND5_release.ps1` set `production` (in development mode Astro puts drafts into the site) |

License: MIT, see [LICENSE](LICENSE).
