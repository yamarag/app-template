# app-template

自作アプリの雛形。AIエージェント（Claude Code）に任せて進めるための「進め方」だけを入れてある。画面・Tauri・Supabase・中継役のコードと見た目の決まりは入れず、各アプリが最初の設計で選んで足す。

> この説明（`.github/README.md`）は雛形のリポジトリだけにあり、新しいアプリには入らない。ルートの `README.md` は、新しいアプリの README の出発点。

## 新しいアプリの作り方

GitHub の「Use this template」は使わない。GitHub が雛形から作る最初のコミットに、アカウント本来のアドレスが入るため。代わりに、空の公開リポジトリに、この雛形の main の中身を手元から入れる。手順の正本は、まとめ役の手順（新しいアプリを作るとき）。

1. 空の公開リポジトリを作る（`gh repo create yamarag/<アプリ> --public`。`--template` は使わない）。GitHub の設定（プルリクエストを共同作業者だけに、作業ブランチの自動削除、Dependabot alerts）をそろえる
2. clone して、`git config user.email` を公開用アドレス（`4836069+yamarag@users.noreply.github.com`）にする
3. 雛形の中身を取り出し、公開用アドレスの1つのコミットで入れてプッシュする

   ```bash
   git -C app-template fetch -q
   git -C app-template archive origin/main | tar -x -C <アプリ>
   git -C <アプリ> add -A
   git -C <アプリ> commit -m "chore: start from app-template $(git -C app-template rev-parse --short origin/main)"
   git -C <アプリ> push -u origin main
   ```

4. 新しいアプリのセッションで、`README.md` の「雛形から作った後にやること」を順に行う

## 入っているもの

| 場所                                                 | 中身                                                                                                                                                  |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CLAUDE.md`                                          | AIエージェントへの指示（テスト、git、プルリクエストとCodexのレビュー、CI、秘密情報）                                                                  |
| `AGENTS.md`                                          | Codex（自動レビュー）が読むレビューの観点                                                                                                             |
| `DESIGN.md`                                          | デザインの決め方と、アプリをまたいで守ること                                                                                                          |
| `.claude/`                                           | Claude Code の設定とフック（秘密情報のファイルとロックファイルの編集、`bun test` を止める。編集後に Prettier で整える）                               |
| `.githooks/`、`scripts/`                             | コミット前に gitleaks で秘密情報を調べる git のフック、worktree の準備スクリプト                                                                      |
| `tests/scripts/`                                     | フックとスクリプトのテスト                                                                                                                            |
| `.github/workflows/ci.yml`                           | [shared-workflows](https://github.com/yamarag/shared-workflows) の `web`・`secrets` を呼ぶ。`rust`・`worker`・`supabase` は、技術を足したら有効にする |
| `.github/dependabot.yml`                             | GitHub Actions（shared-workflows のバージョンを含む）を月1回更新する                                                                                  |
| `docs/superpowers/specs/`、`docs/superpowers/plans/` | 設計書と実装計画の置き場所                                                                                                                            |
| `README.md`                                          | 新しいアプリの README の出発点（「雛形から作った後にやること」の一覧）                                                                                |

## 新しいアプリに入らないもの

`.gitattributes` で `export-ignore` を付けたもの。`git archive` で取り出されない。

- 雛形自身の設計書と計画（`docs/superpowers/specs/*.md`、`docs/superpowers/plans/*.md`）
- この説明（`.github/README.md`）
- 雛形の作業の決まり（`.claude/rules/template.md`）
- 雛形自身のテスト（`tests/template/`）と `.gitattributes`

取り出される中身は、手元で確かめられる。

```bash
d=$(mktemp -d) && git archive HEAD | tar -x -C "$d" && (cd "$d" && find . -type f | sort)
```

## 設計書

[docs/superpowers/specs/2026-11-30-app-template-design.md](../docs/superpowers/specs/2026-11-30-app-template-design.md)
