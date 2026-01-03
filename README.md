# Fractured JSON Format

This repo contains a Rust CLI wrapper around `fracturedjson` and a VS Code extension that formats JSON using that CLI.

## CLI

Build and run the formatter:

```sh
cargo build --release
echo '{\"a\":1,\"b\":[1,2,3]}' | ./target/release/fractured-json-format
```

## VS Code extension

The extension lives in `vscode/` and registers a JSON formatter.

```sh
cd vscode
npm install
npm run compile
```

Launch the extension in VS Code with `F5`, then run **Format Document** in a JSON file.
