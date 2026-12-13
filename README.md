<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/spec0-studio-dark.svg">
    <img alt="Spec0 Studio" src=".github/assets/spec0-studio-light.svg" width="340">
  </picture>
</h1>

<p align="center">
  <a href="https://github.com/spec-0/studio/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/spec-0/studio?label=release&color=5B4CF5"></a>
  <a href="https://github.com/spec-0/studio/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/spec-0/studio/ci.yml?branch=main&label=CI"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/github/license/spec-0/studio?color=52525B"></a>
  <a href="https://studio-docs.spec0.io/"><img alt="User guide" src="https://img.shields.io/badge/docs-user%20guide-5B4CF5"></a>
</p>

<h3 align="center">The API client your coding agent can use too.</h3>

<p align="center">
  A desktop app for calling, testing and mocking APIs, built around your OpenAPI spec.<br>
  Free, open source (MIT), and it works without an account.<br>
  <sub>Spec0 is said &ldquo;spec zero&rdquo;.</sub>
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="https://studio-docs.spec0.io/">User guide</a> ·
  <a href="#how-it-differs">Compared with Postman, Bruno…</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="https://github.com/spec-0/studio/discussions">Discussions</a>
</p>

<p align="center">
  <img alt="Starting a local mock of the sample Orders API, choosing it as the target, and sending GET /orders: the response comes back 200 OK and matches the spec" src=".github/assets/readme/hero-local-mock.gif" width="960"><br>
  <sub>Starting a local mock from a spec and sending a request to it. The response is checked against the spec.</sub>
</p>

## Quick start

<a id="download"></a>Download Studio for your platform. These links always point to the newest version:

| Platform | File | Notes |
|---|---|---|
| macOS 11 or later | [spec0-studio-macos-universal.dmg](https://github.com/spec-0/studio/releases/latest/download/spec0-studio-macos-universal.dmg) | Apple silicon and Intel. Signed and notarized by Apple. |
| Windows 10 and 11, x64 | [spec0-studio-windows-x64-setup.exe](https://github.com/spec-0/studio/releases/latest/download/spec0-studio-windows-x64-setup.exe) | Installs for your user only, no admin rights needed. Not code-signed, see the note below. |
| Linux x86_64 | [spec0-studio-linux-x86_64.AppImage](https://github.com/spec-0/studio/releases/latest/download/spec0-studio-linux-x86_64.AppImage) | Most distributions. Run `chmod +x` on it, then run it. |
| Debian, Ubuntu, x86_64 | [spec0-studio-linux-amd64.deb](https://github.com/spec-0/studio/releases/latest/download/spec0-studio-linux-amd64.deb) | `sudo apt install ./spec0-studio-linux-amd64.deb` |

Checksums, WebView2 on Windows and the Linux requirements are in
[Install](https://studio-docs.spec0.io/install/). Studio updates itself when you
ask (*Check for Updates…*), and every update is signed.

Then, in Studio:

1. Press `⌘O` (`Ctrl+O` on Windows and Linux) and choose **URL**. Paste
   `https://petstore3.swagger.io/api/v3/openapi.json` to try it with a public spec, or open
   one of your own.
2. Pick an operation, such as `GET /pet/findByStatus`, and press `⌘↵` (`Ctrl+Enter`) to send
   it. At the top of the response, Studio says whether it matches the schema in the spec, and
   if not, which fields are wrong.
3. Press **Local mock** in the API's bar. Studio starts a mock of the spec on your computer,
   and you can send the same request to it straight away.

The [quick start guide](https://studio-docs.spec0.io/quick-start/) goes on from there to
collections and connecting a coding agent, in about ten minutes.

> [!TIP]
> No account needed. Requests, response checks, collections, local mocks and the
> MCP server all run on your computer, without signing in.

> [!NOTE]
> The Windows installer isn't code-signed yet, so SmartScreen will probably warn you. Click
> **More info**, then **Run anyway**, or see [Install](https://studio-docs.spec0.io/install/) to
> check the download first.

## Why Studio

More and more API work is done by coding agents. An agent drafts the spec,
writes the handlers and tests them, and a developer guides it and reviews the
result, much as with code. So an API tool has to work for both of them.

| When agents do the API work… | …Studio |
|---|---|
| The agent can't use a click-only tool, so it falls back to `curl` and guesses | A local MCP server gives it the APIs open in Studio: it sends requests, runs collections and starts mocks, and you approve where its requests go |
| Someone has to review each change quickly, without reading a YAML diff | Collections show the values passing between steps, every run has a log, and a step that no longer matches a changed spec is marked |
| Judging a change needs a map of how the domain fits together | The Graph tab shows which schemas refer to which, and which operations use them |
| Tests fall behind when the API changes with every prompt | One click starts a local mock, and a collection can be re-run after every change |
| Requests, mocks and checks drift away from the spec | All of them are built from the spec, and every JSON response is checked against the schema it declares |

It's young. Tell us what breaks in [Discussions](https://github.com/spec-0/studio/discussions).

## What you can do

### Send requests built from the spec, and check what comes back

Allowed values become dropdowns and bodies start with the real field names.
Every JSON response is checked against the schema for its status code,
including fields the spec doesn't mention.

<p align="center">
  <img alt="A 200 OK response to GET /orders from a local mock, marked Matches the spec, above the JSON body" src=".github/assets/readme/request-check.png" width="442"><br>
  <sub>A response that matches the schema the spec declares.</sub>
</p>

See [Requests](https://studio-docs.spec0.io/requests/) and [Checking responses](https://studio-docs.spec0.io/checking-responses/).

### See how the schemas fit together

The Graph tab shows which schemas refer to which, and which operations use
them. Click a schema to see its fields and an example. Drag the boxes around
and the lines follow; **Tidy up** puts them back.

Switch to **Tree** to read a schema or an operation field by field, or to see
every field and endpoint that uses a schema before you change it.

<p align="center">
  <img alt="The Graph tab of the sample Orders API, laid out in columns with each line starting at its field: the Money, Customer and Address boxes are dragged to new places and their lines follow, then Tidy up lays the graph out again" src=".github/assets/readme/schema-graph.gif" width="720"><br>
  <sub>The Graph tab of the sample Orders API.</sub>
</p>

See [Schemas](https://studio-docs.spec0.io/schemas/) and [Schema graph](https://studio-docs.spec0.io/schema-graph/).

### Chain requests into collections, and see why a run failed

A collection runs steps in order, often across several specs: create an order,
get it, pay for it. The Chain view shows every value passed between steps, and
each run gets a log that says why a step failed. Postman collections can be
[imported](https://studio-docs.spec0.io/collections/postman/).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme/chain-dark.png">
    <img alt="The Chain view of a three-step Checkout collection: lines run from the order id in step 1's response to the fields it fills in steps 2 and 3, with the value each one passed" src=".github/assets/readme/chain-light.png" width="720">
  </picture><br>
  <sub>The Chain view of a three-step checkout collection.</sub>
</p>

<details>
<summary><b>A run log</b></summary>
<br>
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme/run-log-dark.png">
    <img alt="A collection's run log: two steps passed and the third failed with a schema difference. The second and third steps are open, showing the target, the values used, the request, the response and the schema result" src=".github/assets/readme/run-log-light.png" width="720">
  </picture><br>
  <sub>A run log where the third step failed with a schema difference.</sub>
</p>
</details>

See [Collections](https://studio-docs.spec0.io/collections/).

### Mock any API on your computer in one click

A local mock answers every operation in the spec, from its examples. It needs
no account and no network, and it stops when Studio quits.

<p align="center">
  <img alt="A request sent to the local mock of the sample Orders API on port 4011, with a 200 OK response marked local mock that matches the spec" src=".github/assets/readme/local-mock.png" width="720">
</p>

See [Local mocks](https://studio-docs.spec0.io/local-mocks/) and [Hosted mocks](https://studio-docs.spec0.io/hosted-mocks/).

### Let a coding agent work with your APIs

Coding agents such as Claude Code or Cursor connect to Studio's local MCP
server, read the APIs in your library (including specs you haven't published),
and test them through Studio. To stay in Studio, press **Agent** in the top bar
(<kbd>⇧</kbd><kbd>⌘</kbd><kbd>J</kbd>) to chat with Claude, Codex or Gemini CLI.

<p align="center">
  <img alt="A terminal: Claude Code asks Studio's MCP server which APIs are open, then writes a curl command for the Orders mock that reads the key from an environment variable" src=".github/assets/readme/mcp-terminal.gif" width="720"><br>
  <sub>A coding agent asks Studio which APIs are open, then calls a mock.</sub>
</p>

See [Local MCP server](https://studio-docs.spec0.io/mcp/) and [Agent chat](https://studio-docs.spec0.io/agent-chat/).

<details>
<summary><b>More screenshots</b></summary>

<br>

A hosted mock to share with your team (needs the optional [Spec0 connection](https://studio-docs.spec0.io/connect/)):

<p align="center">
  <img alt="The last step of Create a mock server: Your mock is ready, with the hosted mock's address, its key (hidden), and buttons to send a test request, rebuild the mock or regenerate the key" src=".github/assets/readme/hosted-mock.png" width="720">
</p>

The console, with requests, a collection run, a local mock request and MCP tool calls:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme/console-dark.png">
    <img alt="The console with requests, the start and end of a collection run with Open log links, a local mock request with a warning, and two MCP tool calls" src=".github/assets/readme/console-light.png" width="720">
  </picture>
</p>

</details>

## How it differs

| Collection-first clients (Postman, Insomnia, Bruno, Yaak) | Spec0 Studio |
|---|---|
| The collection is the main thing; a spec can be imported to start one | Requests come from the spec, and collections point at its operations instead of copying them |
| Checking a response mostly means writing a test | Every JSON response is checked against the schema the spec declares, and fields it doesn't mention are flagged |
| Accounts and cloud storage vary by tool | No account and no telemetry; history and environments stay on your machine |
| More mature, and they do more | Younger and does less: no scripting, shared team workspace, command-line runner, gRPC or WebSocket yet. Postman collections import (scripts aren't run); Insomnia and Bruno files don't yet |

## Privacy

Studio is often used with private, internal APIs, so it talks only to the
servers you point it at.

- No telemetry, analytics or crash reporting. Studio makes no request you didn't ask for.
- Secrets live in your operating system's credential store (Keychain, Credential
  Manager, Secret Service) and appear as `{{name}}` everywhere else.
- The MCP server and local mocks listen on `127.0.0.1` only and are off until you
  start them. An agent's first request to each host waits for your approval.
- Update checks happen only when you ask.

See [everything Studio does and doesn't send](https://studio-docs.spec0.io/privacy/).

> [!WARNING]
> If the credential store can't be reached (mostly on Linux without a running,
> unlocked keyring such as GNOME Keyring or KWallet), Studio keeps secret values
> in a local file that is not encrypted, and says so in the environments dialog.
> The values move to the credential store the next time Studio starts and can reach it.

## Known limitations

- Only JSON response bodies are checked. Headers, content types and undeclared status codes aren't.
- Collections run in Studio only. There is no command-line runner.
- The Windows and Linux builds are x86_64 only, and have had less use than the Mac build.
- Linux needs WebKitGTK 4.1: Ubuntu 22.04, Debian 12 or newer.
- A local mock answers from examples and keeps no state. A `POST` doesn't change the next `GET`.

More, with workarounds, in [Troubleshooting](https://studio-docs.spec0.io/troubleshooting/).

## Build from source

```bash
npm ci
npm run app            # run the desktop app
npm run app:build      # installers for your platform
```

What you need installed first, the checks, and how to send a change are in
[CONTRIBUTING.md](CONTRIBUTING.md).

## Feedback and contributing

- **Questions, ideas, or "I tried it, here's what I thought"**: start a thread in
  [Discussions](https://github.com/spec-0/studio/discussions).
- **Bugs**: [open an issue](https://github.com/spec-0/studio/issues/new/choose).
- **Security problems**: report them privately, as described in [SECURITY.md](SECURITY.md),
  rather than in a public issue.
- **Pull requests** are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.
- **The user guide** at [studio-docs.spec0.io](https://studio-docs.spec0.io/) is
  written in [docs/user](docs/user/) and built by [site/](site/). A fix or a new page is a
  pull request there.

## The name

Spec0 is said "spec zero". **Spec0 Studio** is this app: free, open source, and
complete without an account. **[Spec0](https://spec0.io)** is the hosted platform it can
optionally connect to, for sharing specs and hosting mocks, and `spec0` is that platform's
command-line tool.

## Licence

MIT, copyright (c) 2026 Spec0. See [LICENSE](LICENSE).
The Spec0 name and logo are used to identify this project and aren't covered by the MIT licence.
