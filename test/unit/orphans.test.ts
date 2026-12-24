// Every file in src is reached from something that is really used: the app
// page, the shared Storybook, or the MCP operations. Typechecking alone does
// not find a file that compiles but that nothing imports.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const src = join(root, "src");
const files = (dir: string) =>
  readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name));

function resolveImport(from: string, spec: string): string | undefined {
  const path = resolve(dirname(from), spec);
  return [path, path.replace(/\.js$/, ".ts"), path.replace(/\.js$/, ".tsx"), `${path}.ts`, `${path}.tsx`].find((p) => /\.\w+$/.test(p) && existsSync(p));
}

function reachable(entries: string[]): Set<string> {
  const seen = new Set<string>();
  const queue = [...entries];
  for (let file = queue.pop(); file; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    if (!/\.m?tsx?$/.test(file)) continue;
    for (const { fileName } of ts.preProcessFile(readFileSync(file, "utf8")).importedFiles) {
      const target = fileName.startsWith(".") ? resolveImport(file, fileName) : undefined;
      if (target) queue.push(target);
    }
  }
  return seen;
}

describe("src", () => {
  it("holds no file that nothing uses", () => {
    const page = join(src, "index.html");
    const scripts = [...readFileSync(page, "utf8").matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => resolve(src, m[1]!));
    expect(scripts).toEqual([join(src, "main.tsx")]);
    const stories = files(src).filter((f) => f.endsWith(".stories.tsx"));
    const used = reachable([page, ...scripts, ...stories, ...files(join(root, "operations")).filter((f) => f.endsWith(".mts"))]);
    expect(files(src).filter((f) => !used.has(f)).map((f) => relative(root, f)).sort()).toEqual([]);
  });
});
