#!/usr/bin/env node
/**
 * Collects built ESP32-C3 binaries, parses `partitions.csv` for exact flash offsets,
 * builds a merged single-file flash image (when esptool.py is available via PlatformIO),
 * generates `manifest.json` for ESP Web Tools, and writes `SHA256SUMS.txt`.
 *
 * Output layout:
 *   dist/
 *     bootloader.bin
 *     partitions.bin
 *     firmware.bin
 *     policy.bin
 *     <profile>-<version>-full.bin   (merged via esptool.py merge_bin)
 *     manifest.json
 *     SHA256SUMS.txt
 *   _site/
 *     index.html
 *     manifest.json
 *     firmware/{bootloader,partitions,firmware,policy}.bin
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const profileName = process.env.AIRTRAP_PROFILE || 'airtrap';
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const rawTag = (process.env.RELEASE_TAG || process.env.GITHUB_REF_NAME || '').trim();
const version = rawTag.replace(/^v/, '') || pkg.version || '0.1.0';
const distDir = resolve(root, 'dist');
const siteDir = resolve(root, '_site');
const siteFwDir = resolve(siteDir, 'firmware');
const pioBuildDir = resolve(root, '.pio/build/esp32c3');

function parsePartitionOffsets(csvPath) {
  const offsets = {};
  const lines = readFileSync(csvPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const cols = line.split(',').map((c) => c.trim());
    if (cols.length >= 4 && cols[0] && cols[3]) {
      offsets[cols[0]] = Number(cols[3]);
    }
  }
  return offsets;
}

function assertExists(filePath, hint) {
  if (!existsSync(filePath)) {
    throw new Error(`Missing required artifact: ${filePath} (${hint})`);
  }
}

const partOffsets = parsePartitionOffsets(resolve(root, 'partitions.csv'));
const factoryOffset = partOffsets.factory ?? 0x10000;
const policyOffset = partOffsets.policy;
if (!Number.isFinite(policyOffset)) {
  throw new Error('Could not find `policy` partition offset in partitions.csv');
}

const inputs = {
  bootloader: resolve(pioBuildDir, 'bootloader.bin'),
  partitions: resolve(pioBuildDir, 'partitions.bin'),
  firmware: resolve(pioBuildDir, 'firmware.bin'),
  policy: resolve(root, 'generated/policy.bin'),
};
assertExists(inputs.bootloader, 'run `npm run build` first');
assertExists(inputs.partitions, 'run `npm run build` first');
assertExists(inputs.firmware, 'run `npm run build` first');
assertExists(inputs.policy, 'run `npm run build:policy` first');

rmSync(distDir, { recursive: true, force: true });
rmSync(siteDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });
mkdirSync(siteFwDir, { recursive: true });

for (const [name, src] of Object.entries(inputs)) {
  copyFileSync(src, resolve(distDir, `${name}.bin`));
  copyFileSync(src, resolve(siteFwDir, `${name}.bin`));
}

// Build single merged full-flash image via PlatformIO's esptool.py
const fullName = `${profileName}-v${version}-full.bin`;
const fullPath = resolve(distDir, fullName);
const mergeArgs = [
  'scripts/pio.mjs',
  'pkg',
  'exec',
  '-p',
  'tool-esptoolpy',
  '--',
  'esptool.py',
  '--chip',
  'esp32c3',
  'merge_bin',
  '-o',
  fullPath,
  '--flash_mode',
  'qio',
  '--flash_size',
  '4MB',
  '0x0',
  resolve(distDir, 'bootloader.bin'),
  '0x8000',
  resolve(distDir, 'partitions.bin'),
  `0x${factoryOffset.toString(16)}`,
  resolve(distDir, 'firmware.bin'),
  `0x${policyOffset.toString(16)}`,
  resolve(distDir, 'policy.bin'),
];
const mergeRes = spawnSync(process.execPath, mergeArgs, { stdio: 'inherit', env: process.env });
if (mergeRes.status !== 0) {
  throw new Error(`esptool.py merge_bin failed (exit ${mergeRes.status ?? 'unknown'})`);
}

// Load optional UI metadata title for manifest
let manifestName = `${profileName} router`;
const uiMetaPath = resolve(root, 'profiles', profileName, 'ui_meta.json');
if (existsSync(uiMetaPath)) {
  const meta = JSON.parse(readFileSync(uiMetaPath, 'utf8'));
  if (meta.title) manifestName = meta.title;
}

// ESP Web Tools manifest (deliberately omits NVS 0x9000 so updates preserve user settings)
const manifest = {
  name: manifestName,
  version,
  // Show ESP Web Tools' "Erase device" prompt so users can choose whether to
  // wipe or keep settings (when false/omitted, fresh installs erase automatically
  // without showing the checkbox).
  new_install_prompt_erase: true,
  builds: [
    {
      chipFamily: 'ESP32-C3',
      parts: [
        { path: 'firmware/bootloader.bin', offset: 0x0 },
        { path: 'firmware/partitions.bin', offset: 0x8000 },
        { path: 'firmware/firmware.bin', offset: factoryOffset },
        { path: 'firmware/policy.bin', offset: policyOffset },
      ],
    },
  ],
};
const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
writeFileSync(resolve(distDir, 'manifest.json'), manifestJson, 'utf8');
writeFileSync(resolve(siteDir, 'manifest.json'), manifestJson, 'utf8');

// Copy static web flasher page into _site/
const siteIndexSrc = resolve(root, 'site/index.html');
assertExists(siteIndexSrc, 'create site/index.html first');
copyFileSync(siteIndexSrc, resolve(siteDir, 'index.html'));

// Write SHA256SUMS.txt covering all dist/ files
const distFiles = readdirSync(distDir)
  .filter((f) => f !== 'SHA256SUMS.txt')
  .sort();
const sumLines = distFiles.map((f) => {
  const digest = createHash('sha256').update(readFileSync(resolve(distDir, f))).digest('hex');
  return `${digest}  ${f}`;
});
writeFileSync(resolve(distDir, 'SHA256SUMS.txt'), sumLines.join('\n') + '\n', 'utf8');

console.log(
  `[prepare-release] Ready: ${manifestName} v${version} | policy@0x${policyOffset.toString(16)} | ` +
    `${distFiles.length} dist files -> ${distDir} & ${siteDir}`
);
