# mediamtx-ui

[![Test](https://github.com/bluenviron/mediamtx-ui/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/bluenviron/mediamtx-ui/actions/workflows/test.yml?query=branch%3Amain)
[![Lint](https://github.com/bluenviron/mediamtx-ui/actions/workflows/lint.yml/badge.svg?branch=main)](https://github.com/bluenviron/mediamtx-ui/actions/workflows/lint.yml?query=branch%3Amain)

<table>
  <tr>
    <td width="50%"><img src="screen1.png" alt="Screenshot 1" /></td>
    <td width="50%"><img src="screen2.png" alt="Screenshot 2" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="screen3.png" alt="Screenshot 3" /></td>
    <td width="50%"></td>
  </tr>
</table>

Web-based user interface of [MediaMTX](https://github.com/bluenviron/mediamtx), built on SvelteKit.

This will be embedded into all MediaMTX releases and shouldn't be downloaded unless you want to test or edit it.

## Local development

1. Install NodeJS `>= 26`, pnpm `>= 12`.

2. Install dependencies:

   ```sh
   pnpm install
   ```

3. Launch the UI development server:

   ```sh
   pnpm dev
   ```

4. Launch _MediaMTX_.

5. Visit https://localhost:5173

## Docker

The repository ships Docker setups for production and development. All
configurable values live in `.env` (see the comments in that file).

### Production

```sh
docker compose up --build -d
```

Builds the static UI bundle and serves it with nginx under the `/ui` base
path (redirect from `/`), on port `8050`. The `PUBLIC_*` values from
`.env` / `compose.yml` are baked into the bundle at build time; when the UI
is served embedded by MediaMTX, they are overridden by the `uiXXX`
parameters injected into the HTML.

### Development

```sh
docker compose -f compose-dev.yml up --build
```

Runs the Vite dev server (HTTPS, hot reload) in a container with the source
directory bind-mounted, then open https://localhost:5173. The dev server and
the MoQ UDP proxy listen on `0.0.0.0` (`PRIVATE_DEV_HOST=0.0.0.0`) so the
exposed ports reach them.

MediaMTX is expected to run on the host by default. To run it in Docker as
well (built from source with FFmpeg and NVIDIA CUDA support, config in
`data/mediamtx/`):

```sh
docker compose -f compose-dev-mediamtx.yml up --build -d
docker compose -f compose-dev.yml up --build
```

Both files share the `mediamtx` network, and the dev server reaches
MediaMTX via the `mediamtx` service name (`PRIVATE_MEDIAMTX_HOST`).

## Usage in production

The UI is intended to be served embedded inside MediaMTX, in a dedicated listener (https://localhost:8050).

Check out the [MediaMTX pull request](https://github.com/bluenviron/mediamtx/pull/6650) that adds the UI to the server.

## License

All the code in this repository is released under the [MIT License](LICENSE).

Compiled bundles include or make use of all the JavaScript / Node / npm dependencies listed into the [package.json file](package.json), which are all released under either the MIT license, Apache License 2.0 or SIL Open Font License.
