# ReadmeProof

Catch missing screenshots, broken heading links and filename case mistakes before merging a README.

**[Try the demo](https://teamninja999.github.io/ReadmeProof/)** · **[Download the offline ZIP](https://github.com/TeamNinja999/ReadmeProof/releases/latest/download/ReadmeProof.zip)** · [MIT license](LICENSE)

![ReadmeProof showing four issues alongside their Markdown source](screen.png)

## Check your first README

1. Open the demo or extract the ZIP and double-click **index.html**. No installation required.
2. Choose **Open folder** and select a project with a top-level README.md. Only the README text and relative filenames are needed. Nothing is uploaded.
3. Click an issue to select the line. Try changing `#setup` to `#installation` in the example.
4. Make the same fix in your original file. The browser editor never saves to disk.

Use **Clear** before pasting standalone Markdown. Paste mode skips local paths because it has no file list.

## Command line

With Node.js 20 or newer, clone this repository and run the following from its directory. No dependencies to install.

```sh
node cli.js
node cli.js ../my-project/README.md
node --test test.js
```

Exit codes are 0 for no errors, 1 for broken references and 2 for a read failure. Missing image descriptions and common template placeholders are warnings.

## GitHub Actions

Save this as `.github/workflows/readme.yml` in your project.

```yaml
name: Check README
on: [push, pull_request]
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: TeamNinja999/ReadmeProof@v1.0.0
```

## Scope

Checks common inline Markdown links and images, simple quoted HTML links and images, and same-page fragments against hash-style headings. It checks the file only for links to another document. External URLs, absolute paths and paths outside the README directory are skipped. The CLI treats symlinks as missing.

This is a lightweight scanner. Reference-style links, multiline tags, custom anchors and complex Markdown can produce missed or incorrect findings. Browser folder checks cannot see empty directories.

## Contributing

Include a minimal Markdown example and expected result. Run `npm test` before submitting a change.
