import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const root = fileURLToPath(new URL("../..", import.meta.url));

function collectTestFiles(directory: string, files: string[]) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "e2e" && directory === join(root, "tests")) continue;
      collectTestFiles(path, files);
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".test.ts")) files.push(path);
  }
}

function suiteDirectory(file: string) {
  const rel = relative(root, file).replaceAll("\\", "/");
  if (rel.startsWith("engineering/tests/")) return "engineering/tests";
  return rel.split("/").slice(0, 2).join("/");
}

function coverageSources() {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { scripts: Record<string, string> };
  const workflow = readFileSync(join(root, ".github/workflows/workshop-verification.yml"), "utf8");
  const commands: string[] = [readFileSync(join(root, "engineering/slice-checks.json"), "utf8")];
  for (const [name, command] of Object.entries(pkg.scripts)) {
    if (workflow.includes(`bun run ${name}`)) commands.push(command);
  }
  return commands.join("\n");
}

it("runs every Vitest suite directory from CI or the verify:all slice checks", () => {
  const files: string[] = [];
  collectTestFiles(join(root, "tests"), files);
  collectTestFiles(join(root, "engineering/tests"), files);
  const suites = [...new Set(files.map(suiteDirectory))].sort();
  const coverage = coverageSources();
  const missing = suites.filter((suite) => !coverage.includes(suite));
  expect(missing, `Add each Vitest directory to a package script invoked by .github/workflows/workshop-verification.yml, or to engineering/slice-checks.json. Missing: ${missing.join(", ")}`).toEqual([]);
});
