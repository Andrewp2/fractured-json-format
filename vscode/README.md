# Fractured JSON Format (VS Code)

Formats JSON documents using the Rust `fracturedjson` formatter built from this repo.

## Quick start

1) Build the formatter binary:

```sh
cargo build --release
```

2) Install extension dependencies and compile:

```sh
cd vscode
npm install
npm run compile
```

3) Run the extension:

- Open this repo in VS Code.
- Press `F5` to launch the Extension Development Host.
- Open a JSON file and run **Format Document**.

## Configuration

- `fracturedJsonFormat.formatterPath`: Optional path to the formatter binary. If empty, the extension looks for `../target/release/fractured-json-format` relative to the extension folder.
