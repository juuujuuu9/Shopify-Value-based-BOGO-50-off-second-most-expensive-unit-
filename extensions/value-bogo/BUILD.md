# Building the value-bogo function

If `shopify app dev` fails with "Failed to build function", run the build locally to see the real error:

```bash
cd extensions/value-bogo
cargo build --target=wasm32-unknown-unknown --release
```

## Common fixes

- **"target 'wasm32-unknown-unknown' not found"**  
  Install the target:
  ```bash
  rustup target add wasm32-unknown-unknown
  ```

- **"cargo: command not found"**  
  Install Rust: https://rustup.rs then run the `rustup target add` command above.

- **Rust / type errors**  
  Paste the full `cargo build` output and fix the reported line/type.
