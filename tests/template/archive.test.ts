// @vitest-environment node
// 雛形自身のテスト。新しいアプリは `git archive` で取り出した中身から作るので、
// 取り出される中身に雛形だけのファイルが入らず、要るものが入ることを確かめる。
// このフォルダは .gitattributes の export-ignore で新しいアプリには入らない。
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, test } from "vitest";

const repoRoot = resolve(import.meta.dirname, "../..");

function git(args: string[], env: NodeJS.ProcessEnv = process.env): string {
  return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8", env });
}

// 追跡しているファイル（ステージした新しいファイルを含む）の今の中身で `git archive` したときのファイルの一覧。
// コミットしていない変更も見るため、本物の index の写しに `git add -u` して tree を作る。本物の index は変えない。
// 追跡していないファイル（前の技術で作られて残ったものなど）はコミットされないので入れない。
function archivedFiles(): string[] {
  const dir = mkdtempSync(join(tmpdir(), "archive-"));
  try {
    const index = join(dir, "index");
    const realIndex = git(["rev-parse", "--git-path", "index"]).trim();
    const realIndexPath = resolve(repoRoot, realIndex);
    if (existsSync(realIndexPath)) copyFileSync(realIndexPath, index);
    const env = { ...process.env, GIT_INDEX_FILE: index };
    git(["add", "-u"], env);
    const tree = git(["write-tree"], env).trim();
    const listing = execFileSync("bash", ["-c", `git archive ${tree} | tar -t`], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    return listing.split("\n").filter((line) => line !== "" && !line.endsWith("/"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const files = archivedFiles();

// 前の技術で作られて残っているファイル（src-tauri/gen/ など）は、コミットされないので数えない
test("追跡していないファイルは数えない", () => {
  const leftover = join(repoRoot, `leftover-${process.pid}.tmp`);
  writeFileSync(leftover, "x\n");
  try {
    expect(archivedFiles()).not.toContain(`leftover-${process.pid}.tmp`);
  } finally {
    rmSync(leftover, { force: true });
  }
});

test("雛形だけのファイルは取り出されない", () => {
  for (const path of [
    "docs/superpowers/specs/2026-11-30-app-template-design.md",
    "docs/superpowers/plans/2026-12-18-process-only-template.md",
    ".github/README.md",
    ".gitattributes",
    ".claude/rules/template.md",
  ]) {
    expect(files).not.toContain(path);
  }
  expect(files.filter((f) => f.startsWith("tests/template/"))).toEqual([]);
});

test("設計書と計画の置き場所は取り出される", () => {
  expect(files).toContain("docs/superpowers/specs/.gitkeep");
  expect(files).toContain("docs/superpowers/plans/.gitkeep");
});

test("進め方のファイルは取り出される", () => {
  for (const path of [
    "CLAUDE.md",
    "AGENTS.md",
    "DESIGN.md",
    "README.md",
    ".claude/settings.json",
    ".claude/hooks/guard.ts",
    ".claude/hooks/format.ts",
    ".githooks/pre-commit",
    "scripts/setup-worktree.sh",
    "scripts/install-git-hooks.sh",
    ".github/workflows/ci.yml",
    ".github/dependabot.yml",
    ".gitignore",
    ".env.example",
    "tests/scripts/setup-worktree.test.ts",
  ]) {
    expect(files).toContain(path);
  }
});

test("アプリの技術のファイルは取り出されない", () => {
  const prefixes = ["src/", "src-tauri/", "relay/", "supabase/", "tests/integration/"];
  expect(files.filter((f) => prefixes.some((p) => f.startsWith(p)))).toEqual([]);
  for (const path of [
    "index.html",
    "components.json",
    "vite.config.ts",
    "vitest.integration.config.ts",
  ]) {
    expect(files).not.toContain(path);
  }
});
