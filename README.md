# CodeCrafter AIX

Create extensions for **MIT App Inventor** (and Kodular, Niotron, Android Builder) with blocks, right in the browser.
CodeCrafter AIX turns blocks into clean Java, shows the whole **CapForge CLI** project, and builds the `.aix` file
in **GitHub Actions**, so you need no server and nothing installed on your computer.

Open it: https://iagolirapasssos.github.io/CodeCrafterAIX/

[![Donate](https://img.shields.io/badge/Donate-Stripe-db2777?style=for-the-badge&logo=stripe&logoColor=white)](https://buy.stripe.com/14A8wO2Efb9teHd2JK04802)

If CodeCrafter AIX helps you, you can support it with a [donation](https://buy.stripe.com/14A8wO2Efb9teHd2JK04802).

## What is new in version 2

- A new interface with a light and a dark theme, icons from Google Material Symbols and a resizable code panel.
- Blockly 13, kept inside the repository (`vendor/blockly`), so the editor works offline after the first load.
- A new Java generator: functions, events, designer properties, getters, helper classes, constructors,
  try/catch, switch, loops, background threads, the UI thread, timers, lists, dictionaries, colors and raw Java.
- 42 ready-made examples, from "Hello, world" to HTTP requests, JSON, weather, sharing, storage and timers.
  Every example compiles with CapForge CLI.
- Builds with [CapForge CLI](https://github.com/iagolirapasssos/capforge-cli), which replaces Fast CLI.
- Portuguese, English and Spanish.
- The old Python and Node servers are gone. The editor is a static site.

## How the build works without a server

1. You give the editor a GitHub token once. It stays in your browser and is sent only to `api.github.com`.
2. The editor creates a private repository in your account called `codecrafter-builds` (you can choose another name).
3. It uploads the CapForge project to a temporary branch `build/<id>`, together with a small workflow.
4. The workflow uses `iagolirapasssos/capforge-cli@v1` and runs `capforge build`.
5. The `.aix` file and the build log go to a branch `result/<id>`. The editor downloads them and then deletes both branches.

The build usually takes under a minute. You can follow it live in the Build tab, or open the run on GitHub.

### Token

Create a **fine-grained token** at https://github.com/settings/personal-access-tokens/new with access to
**All repositories** (so the editor can create the build repository) and these permissions, all **Read and write**:

- Administration (only needed the first time, to create the repository)
- Contents
- Actions
- Workflows

A classic token with the `repo` and `workflow` scopes also works.

By default the token is kept only until you close the tab. Tick "Remember in this browser" to keep it.

### Building on your own computer

Use "Download CapForge project (.zip)", unzip it and run:

```
capforge build
```

The `.aix` file appears in `out/`.

## Project structure

The project the editor makes is a normal CapForge CLI project:

```
MyExtension/
├── capforge.yml              # version, min_sdk, dependencies...
├── README.md
├── assets/
│   └── icon.png
├── deps/                     # local .jar or .aar libraries
└── src/
    ├── AndroidManifest.xml   # permissions and <application> entries
    ├── proguard-rules.pro
    └── com/example/myextension/
        └── MyExtension.java
```

Projects that still use `rush.yml` can be opened too. The zip also contains a `.ccaix` file, which is the
editor's own project file with all the blocks.

## Running locally

The editor is a static site. Serve the folder with any web server, for example:

```
python3 -m http.server 8080
```

and open http://localhost:8080.

## Files

- `index.html`: the page.
- `css/app.css`: the design, with the light and dark themes.
- `js/blocks.js`: all extension and Java blocks and their code.
- `js/java-generator.js`: turns the workspace into Java files.
- `js/toolbox.js`: the block categories.
- `js/examples.js` and `js/example-builder.js`: the examples.
- `js/builder.js`: the CapForge project files and the GitHub Actions build.
- `js/i18n.js`: interface text in Portuguese, English and Spanish.
- `js/app.js`: the application.

## License

MIT. See [LICENSE](LICENSE). Blockly and JSZip keep their own licenses in `vendor/`.

Made by Francisco Iago Lira Passos.
