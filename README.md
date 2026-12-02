# app-template

自作アプリの雛形。新しいアプリは、GitHubの「Use this template」でこのリポジトリからコピーして作る。

いまは設計書、AIの自動レビュー（Codex）の準備（`AGENTS.md`、`CLAUDE.md` のプルリクエストの決まり、gitleaks のフック）、CI/CD共通リポジトリ（[shared-workflows](https://github.com/yamarag/shared-workflows)）`v1.0.0` を呼ぶ CI、React・Tailwind CSS・shadcn/ui の画面の土台、デザインの決まり（`DESIGN.md`）、Claude Code のフック（`.claude/`）、worktree の準備スクリプトがある状態。中身はゲーム管理アプリ（`game-collection`）の立ち上げで使ったものをもとに育てている。

| 場所                              | 中身                                                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/`、`index.html`              | 画面（Vite＋React＋Tailwind CSS＋shadcn/ui）                                                                            |
| `DESIGN.md`                       | デザインの決まり。画面を作るときに読む                                                                                  |
| `.claude/`                        | Claude Code の設定とフック（秘密情報のファイルとロックファイルの編集、`bun test` を止める。編集後に Prettier で整える） |
| `scripts/`                        | worktree の準備（`setup-worktree.sh`）と git のフックの登録（`install-git-hooks.sh`）                                   |
| `src-tauri/`                      | 最小の Tauri アプリ                                                                                                     |
| `relay/`                          | Cloudflare Workers の中継役（Bun のワークスペース）                                                                     |
| `supabase/`、`tests/integration/` | Supabase の表と pgTAP のテスト、手元の Supabase に向けた結合テスト                                                      |
| `.github/workflows/ci.yml`        | shared-workflows の `web`・`rust`・`worker`・`supabase`・`secrets` を呼ぶ                                               |
| `.github/dependabot.yml`          | GitHub Actions（shared-workflows のバージョンを含む）を月1回更新する                                                    |

## 手元で動かす

ツールと依存を入れ（下の「雛形から作った後にやること」の手順5）、画面を開く。

```bash
bun run dev
```

Supabase に接続するときは、手元の Supabase を起動し（`supabase start`）、`.env.example` を `.env.local` にコピーして `supabase status -o env` の値を入れる（`VITE_SUPABASE_URL` に `API_URL`、`VITE_SUPABASE_PUBLISHABLE_KEY` に `ANON_KEY` または `PUBLISHABLE_KEY`）。`.env.local` はコミットしない。見本の画面は Supabase に接続しないので、`.env.local` がなくても開く。

別の worktree で作業するときは、最初に `scripts/setup-worktree.sh` を実行する（メインの worktree から `.env.local` と `relay/.dev.vars` をコピーし、ツールと依存を入れる）。

## 手元でのチェック

CI と同じことを手元で行う。

```bash
bun run lint
bun run typecheck
bun run test --run
bun run build
bun run --cwd relay typecheck
bun run --cwd relay test --run
```

Supabase の結合テストは、手元の Supabase を起動してから走らせる。

```bash
supabase start
supabase test db
bun run test:integration
```

- 設計書：[docs/superpowers/specs/2026-11-30-app-template-design.md](docs/superpowers/specs/2026-11-30-app-template-design.md)

## 雛形から作った後にやること

1. GitHub のリポジトリの設定（プルリクエストを共同作業者だけに、作業ブランチの自動削除、Dependabot alerts）を行う。雛形の設定は引き継がれないので、作るたびに行う
2. `app-template` をアプリ名に置き換える：`package.json` の `name`、`relay/package.json` と `relay/wrangler.toml` の `name`、`src-tauri/Cargo.toml` の `name` と `[lib]` の `name`（`app_template_lib`。`src-tauri/src/main.rs` の呼び出しも）、`src-tauri/tauri.conf.json` の `productName`・`identifier`・画面のタイトル、`index.html` の `title`、`src/App.tsx` の見出し、`supabase/config.jsonc` の `project_id`。`src-tauri/Cargo.lock` は次の `cargo` の実行で直る
3. 使わないものを消す
   - Cloudflare Workers を使わない：`relay/`、`ci.yml` の `worker` ジョブ、`package.json` の `workspaces`、`scripts/setup-worktree.sh` の `relay/.dev.vars` の行と、`tests/scripts/setup-worktree.test.ts` でそれを確かめている行、`CLAUDE.md` のテストの表の中継役の行
   - Supabase を使わない：`supabase/`、`tests/integration/`、`vitest.integration.config.ts`、`ci.yml` の `supabase` ジョブ、`package.json` の `test:integration` と `dependencies` の `@supabase/supabase-js`、`src/lib/env.ts`・`env.test.ts`・`supabase.ts`、`.env.example` の `VITE_SUPABASE_*`、`mise.toml` の `aqua:supabase/cli`（`mise.lock` の該当部分も）、`CLAUDE.md` の「Supabase」の節・テストの表の Supabase の行（結合・データベース）・「秘密情報」の `VITE_SUPABASE_*` の行
4. 他のアプリの手元の Supabase と同時に動かすなら、`supabase/config.jsonc` のポート（`5432x`）をずらす
5. 手元でツールと依存を入れる。`bun install` は、コミットの前に gitleaks で秘密情報を調べる git のフック（`.githooks/pre-commit`）も登録する

   ```bash
   mise trust
   mise install
   bun install
   ```

6. 持ち主が、ChatGPTのコードレビューの設定で、新しいリポジトリを自動レビューの対象に加える。ChatGPTとGitHubの連携で、アクセスを許すリポジトリを選んで絞っているときは、そこにも新しいリポジトリを加える
7. アプリならではのレビューの観点があれば、`AGENTS.md` の `## Code Review Rules` に足す（足し方は `CLAUDE.md` の「レビューの観点」）
8. `DESIGN.md` にアプリの画面ごとの決まりを足す
