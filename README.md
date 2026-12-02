# app-template

自作アプリの雛形。新しいアプリは、GitHubの「Use this template」でこのリポジトリからコピーして作る。

いまは設計書と、AIの自動レビュー（Codex）の準備（`AGENTS.md`、`CLAUDE.md` のプルリクエストの決まり、gitleaks のフック）だけがある状態。残りの中身はゲーム管理アプリ（`game-collection`）の立ち上げで使ったものをもとに育てる。

- 設計書：[docs/superpowers/specs/2026-11-30-app-template-design.md](docs/superpowers/specs/2026-11-30-app-template-design.md)

## 雛形から作った後にやること

1. `package.json` の `name` をアプリ名に変える
2. 手元でツールと依存を入れる。`bun install` は、コミットの前に gitleaks で秘密情報を調べる git のフック（`.githooks/pre-commit`）も登録する

   ```bash
   mise trust
   mise install
   bun install
   ```

3. 持ち主が、ChatGPTのコードレビューの設定で、新しいリポジトリを自動レビューの対象に加える。ChatGPTとGitHubの連携で、アクセスを許すリポジトリを選んで絞っているときは、そこにも新しいリポジトリを加える
4. アプリならではのレビューの観点があれば、`AGENTS.md` の `## Code Review Rules` に足す（足し方は `CLAUDE.md` の「レビューの観点」）
