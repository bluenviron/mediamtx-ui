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

## Usage in production

The UI is intended to be served embedded inside MediaMTX, in a dedicated listener (https://localhost:8050).

Check out the [MediaMTX pull request](https://github.com/bluenviron/mediamtx/pull/6650) that adds the UI to the server.

## License

All the code in this repository is released under the [MIT License](LICENSE).

Compiled bundles include or make use of all the JavaScript / Node / npm dependencies listed into the [package.json file](package.json), which are all released under either the MIT license, Apache License 2.0 or SIL Open Font License.
