import { createHash } from "node:crypto";
import { createBLAKE3 } from "hash-wasm";
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const manifest = JSON.parse(await readFile(".github/cloudflare-pages-deployment-manifest.json", "utf8"));
if (!Array.isArray(manifest.files) || manifest.files.length !== manifest.assetCount) throw new Error("Invalid manifest.");
const base = new URL(manifest.deploymentUrl + "/");
const stableBase = new URL("https://theprobablyproject.pages.dev/");
if (base.protocol !== "https:" || !base.hostname.endsWith(".theprobablyproject.pages.dev") ||
    stableBase.protocol !== "https:" || stableBase.hostname !== "theprobablyproject.pages.dev") {
  throw new Error("Unexpected Cloudflare host.");
}
const root = process.cwd();
const stage = await mkdtemp(path.join(os.tmpdir(), "tpp-cloudflare-pages-"));
const manifestPaths = new Set(manifest.files.map(item => item.path));
const redirectRules = Array.isArray(manifest.redirects) ? manifest.redirects : [];
const redirectByFrom = new Map();
for (const rule of redirectRules) {
  if (rule.from && rule.to) redirectByFrom.set(safePath(rule.from.startsWith("/") ? rule.from.slice(1) : rule.from), rule);
}
const routeAliases = [];
const rewriteAliases = [];
const hashMismatches = [];
let directAssetCount = 0;

function safePath(value) {
  if (typeof value !== "string" || !value || value.startsWith("/") ||
      value.indexOf(String.fromCharCode(92)) >= 0 ||
      value.split("/").some(part => !part || part === "." || part === "..")) {
    throw new Error("Unsafe asset path: " + value);
  }
  return value;
}
function targetFileFor(rule) {
  const target = rule.to;
  const trimmed = target.replace(/\/+$/, "");
  const relative = !trimmed ? "" : safePath(trimmed.startsWith("/") ? trimmed.slice(1) : trimmed);
  if (!relative) return "index.html";
  return path.extname(relative) ? relative : path.join(relative, "index.html");
}
function redirectStub(target) {
  const canonical = target === "/" ? "/" : (target.endsWith("/") ? target : target + "/");
  const htmlTarget = canonical.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  const jsTarget = JSON.stringify(canonical);
  return Buffer.from(
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta http-equiv="refresh" content="0;url=' + htmlTarget + '">' +
    '<link rel="canonical" href="' + htmlTarget + '">' +
    '<title>Redirecting — The Probably Project</title>' +
    '<script>location.replace(' + jsTarget + ')</script></head><body>' +
    '<p>Moved to <a href="' + htmlTarget + '">' + htmlTarget + '</a>.</p>' +
    '</body></html>\n'
  );
}
async function fetchOne(entry) {
  const relativePath = safePath(entry.path);
  const rule = redirectByFrom.get(relativePath);
  if (rule && Number(rule.status) === 200) return;
  const url = new URL(relativePath.split("/").map(encodeURIComponent).join("/"), base);
  url.searchParams.set("omega_deployment", manifest.deploymentId);
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        headers: {
          "User-Agent": "TPP-Omega-Cloudflare-Mirror-Sync/1.0",
          "Cache-Control": "no-cache, no-store",
          "Pragma": "no-cache",
          "Accept-Encoding": "identity"
        }
      });
      if (response.status !== 200) throw new Error(relativePath + ": HTTP " + response.status);
      const finalUrl = new URL(response.url);
      if (finalUrl.hostname !== base.hostname) throw new Error(relativePath + ": cross-host redirect to " + response.url);
      const bytes = Buffer.from(await response.arrayBuffer());

      const explicit301 = rule && Number(rule.status) === 301;
      const implicitRedirect = finalUrl.pathname !== url.pathname;
      if (explicit301 || implicitRedirect) {
        const target = explicit301 ? rule.to : finalUrl.pathname;
        if (explicit301 && finalUrl.pathname !== target && finalUrl.pathname !== (target === "/" ? "/" : target + "/")) {
          throw new Error(relativePath + ": redirect landed at " + finalUrl.pathname + ", expected " + target);
        }
        const targetFile = targetFileFor({ to: target });
        const targetStage = path.join(stage, targetFile);
        await mkdir(path.dirname(targetStage), { recursive: true });
        await writeFile(targetStage, bytes);
        if (relativePath !== "index.html") {
          const aliasStage = path.join(stage, relativePath);
          await mkdir(path.dirname(aliasStage), { recursive: true });
          await writeFile(aliasStage, redirectStub(target));
        }
        routeAliases.push({
          from: relativePath,
          to: target,
          targetFile,
          cloudflareAssetHash: entry.cloudflareHash,
          responseSha256: createHash("sha256").update(bytes).digest("hex"),
          inferred: !explicit301
        });
        return;
      }

      const extension = path.extname(relativePath).slice(1);
      const actualHash = (await createBLAKE3().then(h =>
        h.init().update(bytes.toString("base64")).update(extension).digest("hex")
      )).slice(0, 32);
      if (actualHash !== entry.cloudflareHash) {
        const stableUrl = new URL(relativePath.split("/").map(encodeURIComponent).join("/"), stableBase);
        stableUrl.searchParams.set("omega_deployment", manifest.deploymentId);
        const stableResponse = await fetch(stableUrl, {
          redirect: "follow",
          headers: {
            "User-Agent": "TPP-Omega-Cloudflare-Mirror-Sync/1.0",
            "Cache-Control": "no-cache, no-store",
            "Pragma": "no-cache",
            "Accept-Encoding": "identity"
          }
        });
        if (stableResponse.status === 200) {
          const stableFinalUrl = new URL(stableResponse.url);
          if (stableFinalUrl.hostname === stableBase.hostname && stableFinalUrl.pathname === stableUrl.pathname) {
            const stableBytes = Buffer.from(await stableResponse.arrayBuffer());
            const stableHash = (await createBLAKE3().then(h =>
              h.init().update(stableBytes.toString("base64")).update(extension).digest("hex")
            )).slice(0, 32);
            if (stableHash === entry.cloudflareHash) {
              const staged = path.join(stage, relativePath);
              await mkdir(path.dirname(staged), { recursive: true });
              await writeFile(staged, stableBytes);
              directAssetCount++;
              return;
            }
            hashMismatches.push({
              path: relativePath,
              expected: entry.cloudflareHash,
              deploymentHostActual: actualHash,
              stableHostActual: stableHash,
              deploymentHeaders: {
                contentType: response.headers.get("content-type"),
                contentEncoding: response.headers.get("content-encoding"),
                etag: response.headers.get("etag"),
                cacheStatus: response.headers.get("cf-cache-status"),
                age: response.headers.get("age"),
                cacheControl: response.headers.get("cache-control")
              },
              stableHeaders: {
                contentType: stableResponse.headers.get("content-type"),
                contentEncoding: stableResponse.headers.get("content-encoding"),
                etag: stableResponse.headers.get("etag"),
                cacheStatus: stableResponse.headers.get("cf-cache-status"),
                age: stableResponse.headers.get("age"),
                cacheControl: stableResponse.headers.get("cache-control")
              }
            });
            return;
          }
          hashMismatches.push({
            path: relativePath,
            expected: entry.cloudflareHash,
            deploymentHostActual: actualHash,
            stableHostFinalUrl: stableResponse.url
          });
          return;
        }
        hashMismatches.push({
          path: relativePath,
          expected: entry.cloudflareHash,
          deploymentHostActual: actualHash,
          stableHostStatus: stableResponse.status
        });
        return;
      }
      const staged = path.join(stage, relativePath);
      await mkdir(path.dirname(staged), { recursive: true });
      await writeFile(staged, bytes);
      directAssetCount++;
      return;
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

async function pruneNonManifest(directory, relativeDirectory, expectedPaths) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const relativePath = relativeDirectory ? relativeDirectory + "/" + entry.name : entry.name;
    if (relativePath === ".git" || relativePath === "node_modules") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await pruneNonManifest(fullPath, relativePath, expectedPaths);
      const remaining = await readdir(fullPath);
      if (remaining.length === 0) await rm(fullPath, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    } else if (!expectedPaths.has(relativePath)) {
      await rm(fullPath, { force: true, maxRetries: 10, retryDelay: 100 });
    }
  }
}
async function walkFiles(directory, relativeDirectory) {
  const output = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relativePath = relativeDirectory ? relativeDirectory + "/" + entry.name : entry.name;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) output.push(...await walkFiles(fullPath, relativePath));
    else if (entry.isFile()) output.push(relativePath);
  }
  return output;
}

try {
  const queue = [...manifest.files];
  const workers = Array.from({ length: 8 }, async () => {
    while (queue.length) await fetchOne(queue.shift());
  });
  await Promise.all(workers);
  if (hashMismatches.length) {
    throw new Error(
      "Cloudflare asset hash mismatches: " + hashMismatches.length + "/" + manifest.assetCount +
      "; first 30: " + JSON.stringify(hashMismatches.slice(0, 30))
    );
  }

  for (const rule of redirectRules.filter(item => Number(item.status) === 200)) {
    const source = safePath(rule.from.startsWith("/") ? rule.from.slice(1) : rule.from);
    const target = safePath(rule.to.startsWith("/") ? rule.to.slice(1) : rule.to);
    const targetStage = path.join(stage, target);
    const sourceStage = path.join(stage, source);
    const bytes = await readFile(targetStage);
    await mkdir(path.dirname(sourceStage), { recursive: true });
    await writeFile(sourceStage, bytes);
    rewriteAliases.push({ from: source, to: target });
  }

  const expectedPaths = new Set(manifestPaths);
  for (const alias of routeAliases) expectedPaths.add(alias.targetFile);
  for (const alias of rewriteAliases) expectedPaths.add(alias.from);

  const stagedFiles = await walkFiles(stage, "");
  if (stagedFiles.length !== expectedPaths.size) {
    throw new Error("Final staged file count mismatch: " + stagedFiles.length + " files, expected " + expectedPaths.size);
  }
  const sha256 = Object.create(null);
  let totalBytes = 0;
  for (const relativePath of stagedFiles) {
    const source = path.join(stage, relativePath);
    const bytes = await readFile(source);
    const destination = path.join(root, relativePath);
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(source, destination);
    sha256[relativePath] = createHash("sha256").update(bytes).digest("hex");
    totalBytes += bytes.length;
  }

  await pruneNonManifest(root, "", expectedPaths);

  const temp = process.env.RUNNER_TEMP || os.tmpdir();
  await writeFile(path.join(temp, "cloudflare-pages-sync-paths.txt"), [...expectedPaths].sort().join("\n") + "\n");
  await writeFile(path.join(temp, "cloudflare-pages-sync-result.json"), JSON.stringify({
    deploymentId: manifest.deploymentId,
    deploymentUrl: manifest.deploymentUrl,
    assetCount: manifest.assetCount,
    finalFileCount: expectedPaths.size,
    directAssetCount,
    redirectAliasCount: routeAliases.length,
    rewriteAliasCount: rewriteAliases.length,
    totalBytes,
    routeAliases,
    rewriteAliases,
    sha256
  }));
  console.log(JSON.stringify({
    status: "STAGED_AND_VERIFIED",
    deploymentId: manifest.deploymentId,
    cloudflareAssets: manifest.assetCount,
    directAssetsBLAKE3Verified: directAssetCount,
    redirectRoutesRecreated: routeAliases.length,
    rewriteRoutesRecreated: rewriteAliases.length,
    finalGitHubPagesFiles: expectedPaths.size,
    sourceCommit: manifest.sourceCommit,
    sourceDirty: manifest.sourceDirty
  }, null, 2));
} finally {
  try { await rm(stage, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); }
  catch (error) { console.warn("Temporary staging cleanup deferred to the runner: " + String(error)); }
}
