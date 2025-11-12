# @zingolabs/zebra-rpc

ESM-only, React-Native–friendly JSON-RPC client for Zebra (Zcash).
Typed with Zod, and intentionally a **superset** of Zebra’s RPCs.

## Install

```bash
pnpm add @zingolabs/zebra-rpc
# Node 18+ or React Native
```

## Quick start

```ts
import { ZebraClient } from "@zingolabs/zebra-rpc";

// Basic auth
const basic = (u: string, p: string) =>
  "Basic " + Buffer.from(`${u}:${p}`).toString("base64");

const zebra = new ZebraClient("http://127.0.0.1:8232", {
  headers: { Authorization: basic("rpcuser", "rpcpass") },
  timeoutMs: 10_000,
});

// Standard Zebra RPC
const info = await zebra.getBlockchainInfo();

// Superset
const activated = await zebra.isTflActivated();
const rosterZats = await zebra.getTflRosterZats();
const rosterZec  = await zebra.getTflRosterZec();
```

## Notes

* **ESM only**. Use via `import`. CommonJS (`require`) is not supported.
* Runtime validation is handled via **Zod**. Large integers are returned as `bigint`.

## License

MIT
