import { createHash } from "node:crypto";
import { createBLAKE3 } from "hash-wasm";
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const manifest = JSON.parse(await (await import("node:fs/promises")).readFile(".github/cloudflare-pages-deployment-manifest.json", "utf8"));
if (!Array.isArray(manifest.files) || manifest.files.length !== manifest.assetCount) throw new Error("Invalid manifest.");
const base = new URL(manifest.deploymentUrl + "/");
if (base.protocol !== "https:" || !base.hostname.endsWith(".theprobablyproject.pages.dev")) throw new Error("Unexpected Cloudflare host.");
const root = process.cwd();
const stage = await mkdtemp(path.join(os.tmpdir(), "tpp-cloudflare-pages-"));
const manifestPaths = new Set(manifest.files.map(item => item.path));
const results = [];
const sha256 = Object.create(null);
let removed = 0;

function safePath(value) {
  if (typeof value !== "string" || !value || value.startsWith("/") ||
      value.indexOf(String.fromCharCode(92)) >= 0 ||
      value.split("/").some(part => !part || part === "." || part === "..")) {
    throw new Error("Unsafe asset path: " + value);
  }
  return value;
}
async function fetchOne(entry) {
  const relativePath = safePath(entry.path);
  const url = new URL(relativePath.split("/").map(encodeURIComponent).join("/"), base);
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        headers: { "User-Agent": "TPP-Omega-Cloudflare-Mirror-Sync/1.0", "Cache-Control": "no-cache" }
      });
      if (response.status !== 200) throw new Error(relativePath + ": HTTP " + response.status);
      const finalUrl = new URL(response.url);
      if (finalUrl.hostname !== base.hostname || finalUrl.pathname !== url.pathname) {
        throw new Error(relativePath + ": unexpected redirect to " + response.url);
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      const extension = path.extname(relativePath).slice(1);
      const actualHash = (await createBLAKE3().then(h =>
        h.init().update(bytes.toString("base64")).update(extension).digest("hex")
      )).slice(0, 32);
      if (actualHash !== entry.cloudflareHash) {
        throw new Error(relativePath + ": Cloudflare hash mismatch; expected " + entry.cloudflareHash + ", got " + actualHash);
      }
      const staged = path.join(stage, relativePath);
      await mkdir(path.dirname(staged), { recursive: true });
      await writeFile(staged, bytes);
      return { path: relativePath, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
    } catch (error) {
      lastError = error;
      if (attempt < 3 && /HTTP 5\d\d|fetch failed|ECONNRESET|ETIMEDOUT/i.test(String(error))) {
        await new Promise(resolve => setTimeout(resolve, attempt * 1500));
      } else {
        throw error;
      }
    }
  }
  throw lastError;
}

async function pruneNonManifest(directory, relativeDirectory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const relativePath = relativeDirectory ? relativeDirectory + "/" + entry.name : entry.name;
    if (relativePath === ".git" || relativePath === "node_modules") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await pruneNonManifest(fullPath, relativePath);
      const remaining = await readdir(fullPath);
      if (remaining.length === 0) await rm(fullPath, { recursive: true, force: true });
    } else if (!manifestPaths.has(relativePath)) {
      await rm(fullPath, { force: true });
      removed++;
    }
  }
}

try {
  const queue = [...manifest.files];
  const workers = Array.from({ length: 8 }, async () => {
    while (queue.length) results.push(await fetchOne(queue.shift()));
  });
  await Promise.all(workers);
  if (results.length !== manifest.assetCount) throw new Error("Incomplete download: " + results.length + "/" + manifest.assetCount);

  // No repository file is changed until every immutable Cloudflare asset hash has passed.
  for (const result of results) {
    const destination = path.join(root, result.path);
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(path.join(stage, result.path), destination);
    sha256[result.path] = result.sha256;
  }

  // Exact public file-set match. The pre-sync tree is preserved on a separate Git branch and in Git history.
  await pruneNonManifest(root, "");

  const temp = process.env.RUNNER_TEMP || os.tmpdir();
  await writeFile(path.join(temp, "cloudflare-pages-sync-paths.txt"), manifest.files.map(item => item.path).join("\n") + "\n");
  await writeFile(path.join(temp, "cloudflare-pages-sync-result.json"), JSON.stringify({
    deploymentId: manifest.deploymentId,
    deploymentUrl: manifest.deploymentUrl,
    assetCount: manifest.assetCount,
    sha256
  }));
  console.log(JSON.stringify({
    status: "VERIFIED",
    deploymentId: manifest.deploymentId,
    deploymentUrl: manifest.deploymentUrl,
    assetsDownloadedAndHashVerified: results.length,
    mirrorOnlyFilesRemovedFromMain: removed,
    deletionsFromGitHistory: 0,
    sourceCommit: manifest.sourceCommit,
    sourceDirty: manifest.sourceDirty
  }, null, 2));
} finally {
  try { await rm(stage, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch (error) { console.warn("Temporary staging cleanup deferred to the runner: " + String(error)); }
}
