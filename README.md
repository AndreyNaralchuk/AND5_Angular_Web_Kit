# AND5 Angular Web Kit

Layout like the AWC `stage` directory. `AND5_MAIN` is the stage: `package.json`, `node_modules`, key scripts, `src\` and `out\`. Full description: [AND5_MAIN\README.md](AND5_MAIN/README.md).

| AWC | AND5 |
|---|---|
| `stage\` | `AND5_MAIN\` |
| `stage\src\` (modules) | `AND5_MAIN\src\` (`md`, `astro`, `ui`, `demo`) |
| `stage\out\` (local build) | `AND5_MAIN\out\` (`out\ui`: built library) |
| `initEnv` | `AND5_MAIN\AND5_initenv.ps1` |
| `awbuild` | `AND5_MAIN\AND5_build.ps1` |
| `aw start` | `AND5_MAIN\AND5_start.ps1` |

```powershell
cd F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN
.\AND5_build.ps1      # npm run build
.\AND5_start.ps1      # npm run dev
. .\AND5_initenv.ps1  # only the environment variables
```

| Variable | Value |
|---|---|
| `AND5_MAIN` | the `AND5_MAIN` folder |
| `AND5_KIT_HOME` | the folder above it |
| `AND5_SRC` | `AND5_MAIN\src` |
| `AND5_OUT` | `AND5_MAIN\out` |
| `NODE_ENV` | `development` |
