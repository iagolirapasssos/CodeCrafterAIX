# CodeCrafter AIX

Build extensions for **MIT App Inventor** with blocks, right in your browser.

**[Open CodeCrafter AIX](https://iagolirapasssos.github.io/CodeCrafterAIX/)**

<!--
  Video: to show a player right here, open this file in the GitHub editor,
  drag Midia/codecrafter-aix-2-preview.mp4 onto this spot and save.
  GitHub turns it into a link that plays inside the README.
-->
[![Watch the 20-second tour of CodeCrafter AIX 2](Midia/codecrafter-aix-2-preview.jpg)](Midia/codecrafter-aix-2-preview.mp4)

*Watch the 20-second tour: the new interface, the examples, the structure of an extension and a build.*

[![Donate](https://img.shields.io/badge/Donate-Stripe-db2777?style=for-the-badge&logo=stripe&logoColor=white)](https://buy.stripe.com/14A8wO2Efb9teHd2JK04802)

CodeCrafter AIX is a visual IDE for creating Java extensions for MIT App Inventor (and Kodular, Niotron and
Android Builder). You build the extension with drag-and-drop blocks powered by Blockly, CodeCrafter turns
them into clean Java, and **CapForge CLI** compiles the `.aix` file in GitHub Actions.
You need no server and nothing installed on your computer. It suits both beginners and advanced developers.

> **Also try [CapForge Studio](https://iagolirapasssos.github.io/capforge-studio/):** an extension editor based on
> MIT App Inventor, with a modern structure.

## Key features

- **Drag-and-drop blocks:** build functions, events, designer properties, helper classes and more with Blockly 13.
- **Live Java code:** the Java updates as you move blocks, with syntax colors and warnings.
- **Build in the browser:** CapForge CLI compiles the `.aix` in GitHub Actions in your own account. No server.
- **42 examples:** from "Hello, world" to HTTP requests, JSON, weather, timers, storage and sharing.
- **The whole project in view:** `capforge.yml`, `AndroidManifest.xml`, ProGuard rules, icon and dependencies.
- **Light and dark themes,** with icons from Google Material Symbols.
- **English by default, plus Portuguese and Spanish** (choose in the menu).
- **Save and load:** projects are saved in the browser, and you can download them as `.ccaix` or as a CapForge `.zip`.

## Getting started

1. Open https://iagolirapasssos.github.io/CodeCrafterAIX/.
2. Click **Examples** and pick one, or start from the blank extension.
3. Drag blocks from the categories on the left. The Java appears in the panel on the right.
4. Click the project name at the top to set the package, version, icon, permissions and dependencies.
5. Click **Build .aix**.

## Building without a server

The build runs with [CapForge CLI](https://github.com/iagolirapasssos/capforge-cli), which replaces Fast CLI.

1. You give CodeCrafter a GitHub token once. It stays in your browser and is sent only to `api.github.com`.
2. CodeCrafter creates a private repository in your account called `codecrafter-builds`.
3. It uploads the project to a temporary branch with a small workflow that runs `capforge build`.
4. The `.aix` file and the build log come back to the browser, and the temporary branches are deleted.

A build usually takes under a minute. You can follow each step in the **Build** tab.

### Creating the token

The easiest way is a **classic token** with the `repo` and `workflow` scopes. This link opens the form with both
already ticked: https://github.com/settings/tokens/new?scopes=repo,workflow&description=CodeCrafter%20AIX

You can also use a **fine-grained token**. It needs access to **All repositories** (a token limited to selected
repositories cannot create the build repository) and **Read and write** on:

- Administration (only the first time, to create the build repository)
- Contents
- Actions
- Workflows

If your token cannot create repositories, create an empty private repository called `codecrafter-builds`
yourself and build again. The token is kept only until you close the tab, unless you tick
**Remember in this browser**.

### Building on your own computer

Prefer to build locally? Click **Download CapForge project (.zip)**, unzip it and run:

```
capforge build
```

The `.aix` file appears in `out/`.

## Structure of an extension

Every extension made in CodeCrafter is a normal CapForge CLI project:

```
MyExtension/
├── capforge.yml              # version, min_sdk, dependencies...
├── README.md
├── assets/
│   └── icon.png              # the extension icon
├── deps/                     # local .jar or .aar libraries
└── src/
    ├── AndroidManifest.xml   # permissions and <application> entries
    ├── proguard-rules.pro
    └── com/example/myextension/
        └── MyExtension.java  # the code generated from your blocks
```

Projects that use the older `rush.yml` open too.

## From blocks to Java

This is the Java that the **Greeter** example makes: two designer properties and one function.

```java
@Extension(
    description = "Greets the person set in the Designer",
    icon = "icon.png"
)
public class Greeter extends AndroidNonvisibleComponent {

    public Greeter(ComponentContainer container) {
        super(container.$form());
    }

    private String propPersonName = "Maria";

    @SimpleProperty(description = "Name used by Greet.", category = PropertyCategory.BEHAVIOR)
    public String PersonName() {
        return propPersonName;
    }

    @DesignerProperty(editorType = PropertyTypeConstants.PROPERTY_TYPE_STRING, defaultValue = "Maria")
    @SimpleProperty
    public void PersonName(String value) {
        this.propPersonName = value;
    }

    // The Excited property (propExcited) is made the same way.

    @SimpleFunction(description = "Greets PersonName.")
    public String Greet() {
        String message = "Hello, " + propPersonName;
        if (propExcited) {
            message += "!";
        }
        return message;
    }
}
```

The blocks cover:

- Extension class, constructor, imports and helper classes
- Functions, events, designer properties and read-only properties
- Control: if, loops, for each, switch, try/catch, throw
- Math, logic, text, lists, dictionaries and colors
- Android: toasts, the UI thread, background threads, timers, lifecycle and errors
- Plain Java for anything the blocks don't cover

## Learning Java with blocks

CodeCrafter is a good way to learn Java through visual programming:

1. Start with a simple example, like **Hello, world** or **Calculator**.
2. Change the blocks and watch the Java change next to them.
3. Read the generated code to learn its structure and syntax.
4. Build your own functions, events and classes.

## Running it locally

CodeCrafter is a static site. Serve the folder with any web server, for example:

```
git clone https://github.com/iagolirapasssos/CodeCrafterAIX.git
cd CodeCrafterAIX
python3 -m http.server 8080
```

Then open http://localhost:8080.

| File | What it does |
| --- | --- |
| `index.html` | The page |
| `css/app.css` | The design and the light and dark themes |
| `js/blocks.js` | All extension and Java blocks and their code |
| `js/java-generator.js` | Turns the workspace into Java files |
| `js/toolbox.js` | The block categories |
| `js/examples.js`, `js/example-builder.js` | The examples |
| `js/builder.js` | The CapForge project and the GitHub Actions build |
| `js/i18n.js` | Interface text in Portuguese, English and Spanish |
| `js/app.js` | The application |

## Related projects

- **[CapForge Studio](https://iagolirapasssos.github.io/capforge-studio/):** an extension editor based on MIT App
  Inventor, with a modern structure.
- **[CapForge CLI](https://github.com/iagolirapasssos/capforge-cli):** the command-line tool that compiles the `.aix`
  in GitHub Actions.

## How to contribute

Contributions are welcome, especially from:

- **Frontend developers:** improve the interface and the block editing experience.
- **Java and App Inventor developers:** add blocks and examples, and improve the generated code.
- **Designers:** improve the look of the blocks and the interface.
- **Translators:** add new languages in `js/i18n.js`.

To contribute:

1. Fork the repository.
2. Create a branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -m "Add new feature"`
4. Push the branch: `git push origin feature-name`
5. Open a pull request.

You can also open an issue to report a bug or ask for a feature, or join the Discussions to share ideas.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE). Blockly and JSZip keep their own
licenses in `vendor/`.

## Support my work

If my projects, tutorials, extensions, components or other resources have been useful to you, please consider
supporting my work with a voluntary contribution. Your support helps me keep creating, maintaining and sharing
free resources with the community.

**[Support my work](https://buy.stripe.com/14A8wO2Efb9teHd2JK04802)**

Thank you for your support!

Made by Francisco Iago Lira Passos.
