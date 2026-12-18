# 進め方だけの雛形への見直し 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** app-template から画面・Tauri・Supabase・中継役のコードと見た目の決まりを外し、進め方だけの雛形にする。雛形自身の文書は `git archive` に入らないようにする。

**Architecture:** 新しいアプリは `git archive origin/main` で取り出した中身から作る。雛形だけのファイルは `.gitattributes` の `export-ignore` で外し、`tests/template/` のテストで取り出される中身を確かめる。残るコードは `.claude/hooks/`・`.githooks/`・`scripts/` とそのテスト（`tests/scripts/`）だけで、CI は shared-workflows の `web` と `secrets` を呼ぶ。

**Tech Stack:** Bun 1.4.5、mise、Node.js 26.14.0、gitleaks 8.30.1、TypeScript 6、vitest 5、ESLint 10（typescript-eslint）、Prettier 3、shared-workflows `v1.0.1`

**Spec:** `docs/superpowers/specs/2026-11-30-app-template-design.md`

## Global Constraints

- コミットの前に `git config user.email` が `4836069+yamarag@users.noreply.github.com` であることを確かめる
- テストは `bun run test --run`。`bun test` は使わない
- `bun.lock`・`mise.lock` は直接編集しない（`bun install`・mise のコマンドで更新する）。ツールのバージョンは上げない
- `package.json` のスクリプト名 `lint`・`typecheck`・`test`・`build` は CI が使うので変えない
- shared-workflows は `@v1.0.1` で呼ぶ。コメントで残すジョブも `@v1.0.1`
- 文書は日本語。公開リポジトリなので、まとめ役リポジトリの中身や作業の記録を書き写さない
- game-collection には何も反映しない
- 途中でプルリクエストを作らない。途中の CI はブランチのプッシュで確かめる

## Review Focus

1. 雛形だけのファイル（設計書・計画・`.github/README.md`・`tests/template/`・`.gitattributes`・`.claude/rules/template.md`）が `git archive` に入る → 入らないこと（Task 1 のテスト）
2. 空のフォルダが `git archive` に入らず、設計書と計画の置き場所が新しいアプリから消える → `.gitkeep` が入ること（Task 1 のテスト）
3. 外したはずの技術のファイル（`src/`・`src-tauri/`・`relay/`・`supabase/`・`tests/integration/`・`index.html` など）が残る → 取り出した中身にないこと（Task 2 のテスト）
4. 取り出した中身だけで `bun install`・lint・typecheck・test・build が通らない（雛形のリポジトリでは通るのに、新しいアプリでは落ちる） → Task 6 で取り出したフォルダで実際に走らせる
5. `tests/template/` のテストが手元の作業中の変更（まだコミットしていないもの）を見ずに、古い HEAD を調べてしまう → 作業ツリーの状態から一時的な tree を作って調べる（Task 1）

---

### Task 1: 雛形だけのファイルを `git archive` から外す

**Files:**
- Create: `tests/template/archive.test.ts`、`.gitattributes`、`docs/superpowers/specs/.gitkeep`、`docs/superpowers/plans/.gitkeep`、`.claude/rules/template.md`、`.github/README.md`
- Modify: `vitest.config.ts`（`include` に `tests/template/**/*.test.ts`）

**Interfaces:**
- Produces: `tests/template/archive.test.ts` の `archivedFiles(): string[]`（作業ツリーの状態で `git archive` したときのファイルの一覧。ディレクトリの行は含めない）。Task 2 がこのファイルにテストを足す

- [ ] **Step 1: 落ちるテストを書く**

`archivedFiles()` は、本物の index を変えずに作業ツリーの状態を tree にする：`.git` の index を一時ファイルにコピーし、`GIT_INDEX_FILE` をそれにして `git add -A` → `git write-tree` → `git archive <tree>` を `tar -t` で一覧にする（`.gitignore` の対象は入らない）。

テスト（`// @vitest-environment node`）：
- `"雛形だけのファイルは取り出されない"`：一覧に `docs/superpowers/specs/2026-11-30-app-template-design.md`、`docs/superpowers/plans/2026-12-18-process-only-template.md`、`.github/README.md`、`.gitattributes`、`.claude/rules/template.md` がなく、`tests/template/` で始まるものもない
- `"設計書と計画の置き場所は取り出される"`：`docs/superpowers/specs/.gitkeep`、`docs/superpowers/plans/.gitkeep` がある
- `"進め方のファイルは取り出される"`：`CLAUDE.md`、`AGENTS.md`、`DESIGN.md`、`README.md`、`.claude/settings.json`、`.claude/hooks/guard.ts`、`.claude/hooks/format.ts`、`.githooks/pre-commit`、`scripts/setup-worktree.sh`、`scripts/install-git-hooks.sh`、`.github/workflows/ci.yml`、`.github/dependabot.yml`、`.gitignore`、`.env.example`、`tests/scripts/setup-worktree.test.ts` がある

- [ ] **Step 2: 落ちるのを確かめる**

Run: `bun run test --run tests/template`（`vitest.config.ts` の `include` を先に足す）
Expected: 1つ目と2つ目が FAIL（`.gitattributes` も `.gitkeep` もまだない）

- [ ] **Step 3: `.gitattributes`・`.gitkeep`・`.claude/rules/template.md`・`.github/README.md` を作る**

`.gitattributes`（先頭に、雛形だけのファイルを足したらここと `tests/template/` を直すというコメント）：

```
docs/superpowers/specs/*.md export-ignore
docs/superpowers/plans/*.md export-ignore
.github/README.md export-ignore
.claude/rules/template.md export-ignore
tests/template/ export-ignore
.gitattributes export-ignore
```

`.claude/rules/template.md`：雛形のリポジトリで作業するときだけの決まり。ここが雛形の正本で、新しいアプリには入らないこと／雛形だけのファイルを足したら `.gitattributes` と `tests/template/archive.test.ts` を直す／`CLAUDE.md`・`README.md`・`DESIGN.md` は新しいアプリに入るので、雛形だけのことを書かない（雛形の説明は `.github/README.md`）／変更の後に `git archive HEAD | tar -x -C <一時フォルダ>` で取り出し、中身と `bun install`・`bun run lint`・`typecheck`・`test --run`・`build` を確かめる／すでに作ったアプリには反映しない。

`.github/README.md`：雛形の説明（今のルートの `README.md` の冒頭を置き換える）。何のための雛形か、新しいアプリの作り方（まとめ役の手順の要約。`gh repo create --public`、`--template` を使わない、`git archive origin/main | tar -x`、公開用アドレスの1つのコミット）、入っているもの（設計書の「入れるもの」の要約）、取り出されないもの（`.gitattributes`）、手元での確かめ方、設計書へのリンク。GitHub の「Use this template」は使わないこと。

- [ ] **Step 4: 通るのを確かめる**

Run: `bun run test --run tests/template`
Expected: PASS（3件）

- [ ] **Step 5: コミット**

```bash
git add .gitattributes .github/README.md .claude/rules/template.md docs/superpowers/specs/.gitkeep docs/superpowers/plans/.gitkeep tests/template/archive.test.ts vitest.config.ts docs/superpowers/plans/2026-12-18-process-only-template.md
git commit -m "chore: keep template-only files out of git archive"
```

### Task 2: 画面・Tauri・Supabase・中継役を外す

**Files:**
- Delete: `src/`、`src-tauri/`、`relay/`、`supabase/`、`tests/integration/`、`index.html`、`components.json`、`vite.config.ts`、`vitest.integration.config.ts`、`tsconfig.app.json`、`tsconfig.node.json`
- Modify: `package.json`、`tsconfig.json`、`eslint.config.js`、`vitest.config.ts`、`mise.toml`、`bun.lock`・`mise.lock`（コマンドで）
- Test: `tests/template/archive.test.ts`

**Interfaces:**
- Consumes: `archivedFiles()`（Task 1）

- [ ] **Step 1: 落ちるテストを書く**

`"アプリの技術のファイルは取り出されない"`：一覧に `src/`・`src-tauri/`・`relay/`・`supabase/`・`tests/integration/` で始まるものがなく、`index.html`・`components.json`・`vite.config.ts`・`vitest.integration.config.ts` もない。

- [ ] **Step 2: 落ちるのを確かめる**

Run: `bun run test --run tests/template`
Expected: 新しいテストが FAIL

- [ ] **Step 3: ファイルを消し、設定を Node.js 用だけにする**

- `package.json`：`scripts` は `lint: "eslint ."`、`typecheck: "tsc --noEmit"`、`test: "vitest"`、`build`（`echo` で「画面の技術を選んだら、このスクリプトをそのビルドに置き換える（README の「雛形から作った後にやること」）」と表示して終了コード0）、`format: "prettier --write ."`、`prepare: "bash scripts/install-git-hooks.sh"`。`devDependencies` は `@eslint/js`・`@types/node`・`eslint`・`globals`・`prettier`・`typescript`・`typescript-eslint`・`vitest`（今と同じ範囲指定）。`dependencies` と `workspaces` は消す
- `tsconfig.json`：今の `tsconfig.node.json` の `compilerOptions` から `tsBuildInfoFile` を除いたもの。`include` は `vitest.config.ts`・`eslint.config.js` を除く TypeScript（`vitest.config.ts`、`tests`、`.claude/hooks`）
- `eslint.config.js`：`js.configs.recommended` と `tseslint.configs.recommended` を `**/*.ts` に、`globals.node`。React のプラグインと `src/components/ui` の節を外す。`ignores` は `dist`、`.superpowers`、`.claude/worktrees`、`node_modules`
- `vitest.config.ts`：React のプラグイン・`@` の別名・`setupFiles` を外し、`environment: "node"`、`include: ["tests/**/*.test.ts"]`
- `mise.toml`：`rust` と `aqua:supabase/cli` の行を消す
- `bun install` で `bun.lock` を、`mise lock`（残る道具を対象に）で `mise.lock` を更新し、`rust`・`supabase` の項目が消えたことを確かめる。消えなければ `mise lock` の手順を調べ、手で消さない

- [ ] **Step 4: 通るのを確かめる**

Run: `bun run lint && bun run typecheck && bun run test --run && bun run build`
Expected: すべて終了コード0。テストは `tests/scripts/` と `tests/template/` だけが走る

- [ ] **Step 5: コミット**

```bash
git add -A
git commit -m "refactor: remove the app stack from the template"
```

### Task 3: worktree の準備スクリプトから中継役を外す

**Files:**
- Modify: `scripts/setup-worktree.sh`、`tests/scripts/setup-worktree.test.ts`

- [ ] **Step 1: テストを直す**

`"メインのworktreeから .env.local をコピーする"` から `relay/.dev.vars` の準備と確認を外す。新しく `"relay/.dev.vars はコピーせず、案内も出さない"`：メインに `relay/.dev.vars` を置いて実行し、worktree に `relay/.dev.vars` がなく、標準出力に `relay` を含まない。

- [ ] **Step 2: 落ちるのを確かめる**

Run: `bun run test --run tests/scripts/setup-worktree.test.ts`
Expected: 新しいテストが FAIL

- [ ] **Step 3: `copy_if_missing "relay/.dev.vars"` の行を消す**

- [ ] **Step 4: 通るのを確かめる**

Run: `bun run test --run tests/scripts`
Expected: PASS

- [ ] **Step 5: コミット**

```bash
git add scripts/setup-worktree.sh tests/scripts/setup-worktree.test.ts
git commit -m "refactor: stop copying relay/.dev.vars in setup-worktree.sh"
```

### Task 4: CI を `web` と `secrets` にする

**Files:**
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: `jobs` を書き換える**

`web` と `secrets` を `@v1.0.1` で呼ぶ。その下に、`rust`（Tauri を足したら。`mise.toml` に rust と `components = "rustfmt,clippy"`、`frontendDist` は `bun run build` の出力）、`worker`（中継役 `relay/` を足したら。Bun のワークスペースに `typecheck`・`test`）、`supabase`（Supabase を足したら。`test:integration`、ポートは 54320〜54329 のまま）をコメントで残す。`uses:` は `@v1.0.1`。コメントは、shared-workflows の README の「呼ぶ側の約束」を見ることも書く

- [ ] **Step 2: コミットしてプッシュし、CI を確かめる**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: run only the web and secrets jobs in the template"
git push -u origin claude/process-only-template
```

Run: `gh run watch <run-id> --exit-status`
Expected: `web` と `secrets` が通る。落ちたらログから直して通るまで続ける

### Task 5: 文書を進め方だけに合わせる

**Files:**
- Modify: `CLAUDE.md`、`DESIGN.md`、`README.md`、`.env.example`

- [ ] **Step 1: `CLAUDE.md` を直す**

- 冒頭：技術（画面・Tauri・データ・中継役）は最初の設計で選んで足すこと、足したらこのファイル（冒頭・テストの表・節）を直すこと、手順は `README.md` の「雛形から作った後にやること」
- 「ツールとテスト」：`mise.toml` の道具は Node.js・Bun・gitleaks（足した技術の道具も同じ扱い）。CI の行は、`lint`・`typecheck`・`test`・`build` は CI が使うので名前を変えない、Supabase や中継役を足したら shared-workflows の「呼ぶ側の約束」のスクリプトも同じ扱い。テストの表は単体（`bun run test --run`）だけにし、技術を足したら行を足す（game-collection の `CLAUDE.md` が見本）
- 「worktree」：コピーするのは `.env.local`
- 「Supabase」の節を消し、代わりに「技術を足したとき」の短い節：Supabase・中継役を足したら、game-collection の `CLAUDE.md` の「Supabase」「中継役」の節を見本に節を足す
- 「秘密情報」：`VITE_SUPABASE_*` の行を、「画面側に出る変数（Vite なら `VITE_` で始まるもの）には公開してよい値だけを置き、秘密キーは置かない」に
- 全アプリ共通の決まり（git、プルリクエストとCodexのレビュー、CI の結果、頼まれたこと以外、フック）は書き方を変えない。`guard.ts` の説明は今のまま

- [ ] **Step 2: `DESIGN.md` を決め方だけにする**

設計書の「入れるもの」の `DESIGN.md` の行どおり：いつ・何を・どこに決めるか、frontend-design の方針、アプリをまたいで守ること（画面の文言は日本語／操作や数字の桁が変わっても配置がずれない／色を直接書かずテーマの値を使う）、最後に空の「このアプリの決まり」の節（最初の設計で埋める、と一行）。

- [ ] **Step 3: ルートの `README.md` を新しいアプリの出発点にする**

見出し `# app-template` と、「（新しいアプリの説明に書き換える）」の一文。表は残るものだけ。「手元で動かす」（`mise trust`・`mise install`・`bun install`、worktree）、「手元でのチェック」（`lint`・`typecheck`・`test --run`・`build`、技術を足したら足す）、設計書の置き場所、「雛形から作った後にやること」（設計書の一覧の8項目そのまま）。雛形自身の説明（「Use this template」など）は書かない。

- [ ] **Step 4: `.env.example` を一般の形にする**

`VITE_SUPABASE_*` を消し、コピーして使うこと、画面側に出る変数に秘密キーを置かないこと、中継役の秘密情報は `relay/.dev.vars` に置くこと（足したとき）をコメントで書く。

- [ ] **Step 5: 確かめてコミット**

Run: `bun run lint && bun run test --run` と、`grep -rn -E "VITE_SUPABASE|shadcn|Zen Maru|src-tauri|relay/|supabase/" CLAUDE.md DESIGN.md README.md .env.example`
Expected: テストは PASS。grep に出るのは「足すとき」の案内だけ

```bash
git add CLAUDE.md DESIGN.md README.md .env.example
git commit -m "docs: rewrite the template docs for a process-only template"
```

### Task 6: 取り出した中身を確かめ、レビューしてプルリクエストを作る

- [ ] **Step 1: 取り出して確かめる**

```bash
d=$(mktemp -d) && git archive HEAD | tar -x -C "$d" && find "$d" -type f | sed "s|$d/||" | sort
cd "$d" && git init -q && mise trust && mise install && bun install && bun run lint && bun run typecheck && bun run test --run && bun run build
```

Expected: 一覧に雛形だけのファイルがなく、チェックがすべて通る（`tests/scripts/` だけが走る）

- [ ] **Step 2: Codex CLI でレビューする**

Run: `codex review --base main`。指摘は1件ずつ判断し、直すものは直してテストを走らせ直してコミット、直さないものはプルリクエストの説明に書く

- [ ] **Step 3: Claude の最終レビュー**（superpowers:requesting-code-review）

- [ ] **Step 4: main を取り込む**

shared-workflows を `v1.0.1` に上げるプルリクエスト（#6）が main に入っていれば、main を取り込み、`ci.yml`・`README.md` の食い違いをこのブランチの形で直す。テストを走らせ直す

- [ ] **Step 5: プッシュしてプルリクエストを作る**

CI が通るのを確かめてから作る。説明には、変更、確かめたこと、マージの後に行うこと（「テンプレートリポジトリ」の設定をオフにする：`gh api -X PATCH repos/yamarag/app-template -F is_template=false`）、Codex の指摘で直さなかったものを書く。作った後、Codex の自動レビューに1件ずつ対応し、`gh pr view <番号> --json mergeable` でコンフリクトがないことを確かめる。マージは持ち主の依頼を待つ
