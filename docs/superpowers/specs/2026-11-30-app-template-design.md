# アプリ雛形リポジトリ 設計書

2026-11-30 作成、2026-12-02 更新

> この文書が設計の正本。変更はこのファイルを直してコミットする（Claude Docs にあった最初の版は参照用に残っているだけ）。

新しい自作アプリを始めるときに、GitHubの「Use this template」でまるごとコピーしてすぐ使えるテンプレートリポジトリ。

## 目的

自作アプリはどれも、AIエージェント（Claude Code）に作業を任せて進める。新しいアプリを始めるたびに、エージェントへの指示、デザインの決まり、CI/CD、秘密情報の扱いを一から用意するのは手間で、抜けも出る。雛形からコピーすれば、それが最初からそろっている状態にする。

## ゴール・やらないこと・失敗の条件

**ゴール**

- 雛形から作った直後のリポジトリで、エージェントが迷わず作業を始められる（CLAUDE.md、設計書と計画の置き場所、テストの走らせ方がある）
- 秘密情報を入れる設定ファイルが最初から無視され、値が空の見本がある
- CI/CD共通リポジトリ `shared-workflows` を呼ぶ設定が最初から入っている
- 新しいworktreeを準備するスクリプトがある

**やらないこと**

- コピーした後のアプリへの変更の反映。雛形を直しても、すでに作ったアプリには反映されない（反映させたい共通処理は `shared-workflows` 側に置く）
- アプリ固有の内容（ゲーム管理にだけ関わることなど）

**失敗の条件**（動いていても、こうなったら失敗）

- 雛形に秘密情報や特定のアプリの接続情報が入る
- 雛形が古くなり、コピーしてもすぐ大きく直さないと使えない
- 雛形の決まりと、実際のアプリで良くなった決まりが食い違ったまま放置される

## 制約

| 項目 | 内容 |
| --- | --- |
| 公開範囲 | GitHubの公開リポジトリ。「テンプレートリポジトリ」の設定を有効にする |
| 技術 | 自作アプリ共通の技術（Tauri、Vite＋React、shadcn/ui、Bun、mise）を前提にする |
| コミット | 公開用アドレス（noreply）で行う。GitHubのWeb画面での編集やマージはしない |

## 検討した作り方

| 分かれ道 | 検討した案 | 選んだ案 | 理由 |
| --- | --- | --- | --- |
| 雛形の配り方 | GitHubのテンプレートリポジトリ / 雛形を作るコマンド（create-○○のような自作ツール） / 後から差分を取り込めるツール（copierなど） | テンプレートリポジトリ | 作るものが最も少ない。後から反映させたいものはCI/CD共通リポジトリに置く方針なので、差分の取り込みは要らない |
| 共通の文書（CLAUDE.md、DESIGN.md） | 各アプリで一から書く / 雛形に入れる | 雛形に入れる | 持ち主の指定。コピーした後は各アプリのものとして自由に変えてよい |
| shadcn/ui の部品とテーマの持ち方 | テーマ・`components.json`・見本の Button だけを雛形に入れ、ほかの部品は各アプリで `bunx shadcn add` で足す / ゲーム管理アプリにある部品（button・card・input・label）をすべて雛形に入れる / 別の部品置き場（shadcn の registry）を作り、各アプリはそこから取り込む | テーマ・`components.json`・Button だけを雛形に入れる（持ち主が選んだ） | 作るものが最も少なく、shadcn の標準の足し方のまま使える。部品を全部入れると使わないアプリで消す手間が出る。部品置き場は、アプリが1つしかない今は作るものに見合わない |
| AGENTS.md と CLAUDE.md の関係 | AGENTS.md をレビューの観点だけにし、作業の決まりは CLAUDE.md を指す / 作業の決まりを AGENTS.md に移し、CLAUDE.md から読み込む（`@AGENTS.md`） / 同じ中身を両方に書く | AGENTS.md はレビューの観点だけにし、CLAUDE.md を指す（Claude の判断。違えば直す） | AGENTS.md を読むのは、レビューだけを受け持つ Codex。作業の決まり（`bun run test` を使うなど）まで読ませると、重大でない指摘が増え、[自動レビューの設計書](https://github.com/yamarag/shared-workflows/blob/main/docs/superpowers/specs/2026-12-02-auto-review-design.md)の「AGENTS.md に入れないもの」と食い違う。同じ中身を両方に書くと、片方だけ直して食い違う |

## 入れるもの

| ファイル・フォルダ | 中身 |
| --- | --- |
| `CLAUDE.md` | AIエージェントへの指示。テストを先に書く進め方、テストの走らせ方（`bun run test`）、ツールのバージョンを勝手に上げないこと、秘密情報をコミットしないこと、コミット前に公開用アドレスを確かめること、新しいworktreeの準備、設計書と計画の場所、設計書にないことは人に相談してから進めること。プルリクエストを作るタイミング、マージ依頼（マージボタンを使わない。マージ後の作業ブランチは残っているときだけ消す）、Codexの指摘への対応（手元の Codex CLI のレビューを含む）、CI の結果を自分で確かめて通るまで直すこと、今のプルリクエストに要らないものはイシューに上げること。画面を作るときは `DESIGN.md` を読むこと、`.claude/` のフックが何をするか。書き方は、ほかの自作アプリのリポジトリの CLAUDE.md とそろえる |
| `AGENTS.md` | Codex（自動レビュー）が読むレビューの観点（`## Code Review Rules`）。全アプリ共通の観点だけを入れ、アプリごとの観点は各アプリで足す。作業の決まりは `CLAUDE.md` を指す |
| `DESIGN.md` | デザインの決まり。明るく今時風、shadcn/ui、書体（Zen Maru Gothic）、角の丸み、色の使い方、操作で配置をずらさないこと、ライト／ダーク対応（OSの設定に合わせる）、frontend-designスキルの方針に沿うこと。全アプリ共通の決まりだけを入れ、画面ごとの決まりは各アプリで足す |
| `.claude/` | Claude Codeの設定とフック（`settings.json`、`hooks/guard.ts`・`hooks/format.ts`。Bun で実行する TypeScript）。秘密情報を入れるファイル（`.env.local`、`.env.*.local`、`.dev.vars`）とロックファイル（`bun.lock`、`mise.lock`）の直接編集を止める、`bun test` の誤用を止める、編集後に Prettier で書式を整える |
| `.github/workflows/ci.yml` | CI/CD共通リポジトリ（`shared-workflows`）の正確なバージョンを呼ぶ設定。中身はその README の「呼び方」のまま（すべてのブランチへのプッシュと `workflow_dispatch` で動かし、`pull_request` では動かさない。main はコミットごとに別の回にする）。`worker`・`supabase` のジョブも入れておき、使わないアプリは消す（コメントで示す） |
| `.github/dependabot.yml` | GitHub Actions だけを月1回更新する（`shared-workflows` と同じ中身）。呼んでいる `shared-workflows` のバージョンの更新もここで来る |
| 最小の骨組み | `shared-workflows` の README の「呼ぶ側の約束」を満たし、雛形自身の CI が通る最小の中身。画面（`src/`）は Vite＋React＋TypeScript＋Tailwind CSS＋shadcn/ui で、見本の画面1つ（アプリ名の見出しと Button）、テーマ（`src/styles.css`）、`components.json`、Supabase の接続を作る関数（`src/lib/`。画面からはまだ呼ばない）を置く。ほかに、最小の Tauri アプリ（`src-tauri/`）、Cloudflare Workers の中継役（`relay/`。Bun のワークスペース）、Supabase（`supabase/` の表1つと pgTAP のテスト、`tests/integration/` の結合テスト）。`package.json` に `lint`・`typecheck`・`test`・`build`・`test:integration`（CI が使う）と `dev`・`format` を置く |
| `.gitignore`、`.env.example`、`mise.toml` | 秘密情報を入れる設定ファイルを無視する設定と、値が空の見本。`mise.toml` には Node.js・Bun・Rust・Supabase CLI・gitleaks などのバージョンを書く（各アプリで必要に応じて変える）。Rust には `components = "rustfmt,clippy"` を付ける（共通の `rust.yml` が使うため） |
| `.githooks/` | コミットの前に gitleaks でステージした変更に秘密情報がないか調べる git のフック。`bun install` で `core.hooksPath` に登録する（`scripts/install-git-hooks.sh`）。誤検知は、該当行の `gitleaks:allow` か `.gitleaks.toml` の allowlist で許す。`.gitleaksignore` は使わない（`shared-workflows` の約束。手元でマージするとマージコミットの指紋で再び見つかるため） |
| `scripts/` | 新しいworktreeの準備スクリプト（`setup-worktree.sh`）。メインのworktreeから `.env.local` と `relay/.dev.vars` を（なければ）コピーし、`mise trust`・`mise install`・`bun install` を行う。ほかに git のフックの登録（`install-git-hooks.sh`） |
| `.prettierrc`、`.prettierignore` | 書式の設定。編集後のフックと `bun run format` が使う |
| `docs/superpowers/specs/`、`docs/superpowers/plans/` | 設計書と実装計画の置き場所（superpowersスキルの標準の場所） |
| `README.md` | アプリの説明と、手元で動かす手順の見本。雛形から作った後にやることの一覧（自動レビューの対象にリポジトリを加えることを含む） |
| その他 | プルリクエストの書式 |

## 育て方

- 作り始めるのは、ゲーム管理アプリ（`game-collection`）のP0・P1が終わり、CI/CD共通リポジトリに1回目のバージョン（チェック系の処理）が付いた後。雛形のワークフローはそのバージョンを呼ぶ。リリースや公開の処理は、共通リポジトリの2回目の後に雛形へ足す
- 中身は、ゲーム管理アプリのP0・P1で作ったものをもとに作る
- 例外として、AIの自動レビュー（Codex）の準備（`AGENTS.md`、`CLAUDE.md` のプルリクエストの決まり、gitleaks のフックと、それを動かしテストするための `mise.toml`・`package.json`）は、ゲーム管理アプリで動いたのを確かめてから、雛形の残りより先に入れた（2026-12-02）
- ゲーム管理アプリで使いながら良くなった点（CLAUDE.mdの指示、DESIGN.mdの決まり、フックなど）を、区切りのよいところで雛形に戻す
- アプリ固有の内容は雛形に入れない
- `shared-workflows` `v1.0.0` を呼ぶ CI と、それを通すための最小の骨組みを入れた（2026-12-02）
- 続けて、ゲーム管理アプリから React・Tailwind CSS・shadcn/ui の画面の土台、DESIGN.md、Claude Code の設定とフック、`.env.example`、worktree の準備スクリプトを戻し、CLAUDE.md の共通の決まりをまとめ役の書き方に合わせた（2026-12-02）
- 雛形とアプリの食い違いは、仕組みでは見張らない。ゲーム管理アプリの段階の区切りで見比べて戻す（Claude の判断）

## 決めたこと（2026-12-02）

- 雛形には、CI が通る最小の骨組みまで入れる（持ち主が選んだ）。設定や文書だけでは、共通のワークフローを呼ぶ雛形自身の CI が通らないため。ゲーム管理アプリ相当の骨組み（React＋shadcn/ui など）は、ゲーム管理アプリから戻すときに入れる
- Supabase や Cloudflare Workers を使う部分は、全部入れておき、使わないアプリが消す形にする（持ち主の指定）。消すものは `README.md` の「雛形から作った後にやること」に書く
- 新しいアプリを雛形から作ったときの GitHub の設定（プルリクエストを共同作業者だけに、作業ブランチの自動削除、Dependabot alerts）は、雛形の設定が引き継がれないので、アプリを作る側の手順で毎回行う（雛形には入れない）
- shadcn/ui は、テーマ・`components.json`・見本の Button だけを雛形に入れ、ほかの部品は各アプリで `bunx shadcn add` で足す（持ち主が選んだ。「検討した作り方」の表）
- ゲーム管理アプリから戻すときの線引き（Claude の判断。違えば直す）
  - 入れないもの：ログイン・ゲームの画面と部品、`react-router`、アカウントを作るスクリプト（`scripts/create-user.ts`・`set-password.ts`）。どれもアプリによって要るかが変わるため
  - `DESIGN.md` は、全アプリ共通の決まりだけにする。一覧・左メニュー・ログイン画面など、ゲーム管理アプリの画面の決まりは入れない
  - Supabase の接続を作る関数（`src/lib/env.ts`・`supabase.ts`）は入れるが、見本の画面からは呼ばない。`.env.local` がなくても画面が開くようにするため
- ダーク表示は、OSの設定に合わせて `<html>` に `dark` クラスを付け外しして切り替える（Claude の判断）。shadcn/ui の標準（`.dark` クラスで色を切り替える）のまま、OSの設定にも合わせられるため。ゲーム管理アプリは `.dark` を付ける処理がなく、OSの設定がダークでもライトのままなので、そちらはイシューに上げる

## 実装時に相談して決めること

- コピー直後の初期設定（アプリ名やTauriの識別子の置き換え、更新ファイル用の署名鍵の作成、GitHubのSecretsの登録など）を、スクリプトにするか手順の一覧にするか。少なくとも手順の一覧は `README.md` に置く
