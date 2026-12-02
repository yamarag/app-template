# app-template

自作アプリの雛形。新しいアプリは、GitHubの「Use this template」でこのリポジトリからコピーして作る。

いまは設計書、AIの自動レビュー（Codex）の準備（`AGENTS.md`、`CLAUDE.md` のプルリクエストの決まり、gitleaks のフック）、CI/CD共通リポジトリ（[shared-workflows](https://github.com/yamarag/shared-workflows)）`v1.0.0` を呼ぶ CI と、それを通すための最小の骨組みがある状態。残りの中身（React・shadcn/ui・DESIGN.md など）はゲーム管理アプリ（`game-collection`）の立ち上げで使ったものをもとに育てる。

| 場所                              | 中身                                                                      |
| --------------------------------- | ------------------------------------------------------------------------- |
| `src/`、`index.html`              | 画面（Vite＋TypeScript）                                                  |
| `src-tauri/`                      | 最小の Tauri アプリ                                                       |
| `relay/`                          | Cloudflare Workers の中継役（Bun のワークスペース）                       |
| `supabase/`、`tests/integration/` | Supabase の表と pgTAP のテスト、手元の Supabase に向けた結合テスト        |
| `.github/workflows/ci.yml`        | shared-workflows の `web`・`rust`・`worker`・`supabase`・`secrets` を呼ぶ |
| `.github/dependabot.yml`          | GitHub Actions（shared-workflows のバージョンを含む）を月1回更新する      |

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
2. `app-template` をアプリ名に置き換える：`package.json` の `name`、`relay/package.json` と `relay/wrangler.toml` の `name`、`src-tauri/Cargo.toml` の `name` と `[lib]` の `name`（`app_template_lib`。`src-tauri/src/main.rs` の呼び出しも）、`src-tauri/tauri.conf.json` の `productName`・`identifier`・画面のタイトル、`index.html` の `title`、`supabase/config.jsonc` の `project_id`。`src-tauri/Cargo.lock` は次の `cargo` の実行で直る
3. 使わないものを消す
   - Cloudflare Workers を使わない：`relay/`、`ci.yml` の `worker` ジョブ、`package.json` の `workspaces`
   - Supabase を使わない：`supabase/`、`tests/integration/`、`vitest.integration.config.ts`、`ci.yml` の `supabase` ジョブ、`package.json` の `test:integration` と `@supabase/supabase-js`、`mise.toml` の `aqua:supabase/cli`（`mise.lock` の該当部分も）
4. 他のアプリの手元の Supabase と同時に動かすなら、`supabase/config.jsonc` のポート（`5432x`）をずらす
5. 手元でツールと依存を入れる。`bun install` は、コミットの前に gitleaks で秘密情報を調べる git のフック（`.githooks/pre-commit`）も登録する

   ```bash
   mise trust
   mise install
   bun install
   ```

6. 持ち主が、ChatGPTのコードレビューの設定で、新しいリポジトリを自動レビューの対象に加える。ChatGPTとGitHubの連携で、アクセスを許すリポジトリを選んで絞っているときは、そこにも新しいリポジトリを加える
7. アプリならではのレビューの観点があれば、`AGENTS.md` の `## Code Review Rules` に足す（足し方は `CLAUDE.md` の「レビューの観点」）
