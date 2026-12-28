#!/usr/bin/env node
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const FACTORY_LIMIT_BYTES = 0x120000; // 1,179,648 bytes (~1.125 MiB)
const WARN_RATIO = 0.90;

const firmwarePath = resolve(process.cwd(), '.pio', 'build', 'esp32c3', 'firmware.bin');

if (!existsSync(firmwarePath)) {
  console.error(`[check-size] Missing firmware image: ${firmwarePath}`);
  process.exit(1);
}

const bytes = statSync(firmwarePath).size;
const remaining = FACTORY_LIMIT_BYTES - bytes;
const pct = ((bytes / FACTORY_LIMIT_BYTES) * 100).toFixed(1);

console.log(
  `[check-size] factory: ${bytes.toLocaleString()} / ${FACTORY_LIMIT_BYTES.toLocaleString()} bytes (${pct}%, ${remaining.toLocaleString()} bytes remaining)`
);

if (bytes > FACTORY_LIMIT_BYTES) {
  console.error('[check-size] FAIL: firmware exceeds factory partition budget.');
  process.exit(1);
}

if (bytes > FACTORY_LIMIT_BYTES * WARN_RATIO) {
  console.warn('[check-size] WARN: firmware exceeds 90% of factory partition budget.');
}
