import { readFileSync, writeFileSync } from "node:fs";

const root = "data/media-calendar/v1";
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const sourceFiles = [
  "releases-01.json",
  "releases-02.json",
  "releases-03.json",
  "releases-04.json",
  "releases-05.json",
  "anniversaries.json"
];
const releases = sourceFiles.slice(0, 5).flatMap((name) => readJson(root + "/" + name).records || []);
const anniversarySource = readJson(root + "/anniversaries.json").records || [];
const records = releases.map((r) => ({
  id: r.id,
  recordType: "release",
  title: r.title,
  date: r.date,
  medium: r.medium,
  subtype: r.subtype,
  summary: r.summary,
  publisher: r.publisher,
  platform: r.platform,
  format: r.format,
  territory: r.territory,
  verification: r.verification,
  sources: r.sources,
  relatedLinks: r.relatedLinks || []
}));
for (const r of anniversarySource) {
  const verification = String(r.verificationStatus || r.verification_status || "").toLowerCase();
  if (!["confirmed", "corroborated"].includes(verification) || !Array.isArray(r.sources) || !r.sources.length) continue;
  records.push({
    id: r.id,
    recordType: "anniversary",
    title: r.title,
    originalReleaseDate: r.originalReleaseDate || r.original_release_date || "",
    originalReleaseYear: r.originalReleaseYear || r.original_release_year || "",
    dateType: r.dateType || r.date_type || "",
    medium: r.medium,
    subtype: r.subtype,
    summary: r.summary,
    territory: r.territory,
    territories: r.territories,
    publisher: r.publisher,
    creator: r.creator,
    verificationStatus: r.verificationStatus || r.verification_status,
    sources: r.sources,
    relatedLinks: r.relatedLinks || []
  });
}
const index = {
  schemaVersion: "1.0",
  generatedAt: new Date().toISOString().slice(0, 10),
  sourceFiles,
  recordCount: records.length,
  records
};
const output = JSON.stringify(index, null, 2) + "\n";
writeFileSync(root + "/universal-search-index.json", output, "utf8");
console.log("Built " + records.length + " Media Calendar search records.");
