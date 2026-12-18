# アプリ雛形リポジトリ 設計書

2026-11-30 作成、2026-12-02 更新、2026-12-18 見直し（進め方だけの雛形にした）

> この文書が設計の正本。変更はこのファイルを直してコミットする（Claude Docs にあった最初の版は参照用に残っているだけ）。

新しい自作アプリを始めるときに、最初から入れておく「進め方」の雛形。新しいアプリは、空の公開リポジトリに、この雛形の main の中身を手元から（`git archive`）公開用アドレスの1つのコミットで入れて作る。

## 目的

自作アプリはどれも、AIエージェント（Claude Code）に作業を任せて進める。新しいアプリを始めるたびに、エージェントへの指示、レビューの観点、CI、秘密情報の扱いを一から用意するのは手間で、抜けも出る。雛形から入れれば、それが最初からそろっている状態にする。

画面の技術、データの置き場所、中継役の要否、デザインは、アプリごとに最初の設計で選ぶ。雛形はそれを決めない（2026-12-18 の見直し。下の「見直し（2026-12-18）」）。

## ゴール・やらないこと・失敗の条件

**ゴール**

- 雛形から作った直後のリポジトリで、エージェントが迷わず作業を始められる（`CLAUDE.md`、設計書と計画の置き場所、テストの走らせ方、最初のセッションでやることの一覧がある）
- 秘密情報を入れる設定ファイルが最初から無視され、値が空の見本がある
- CI/CD共通リポジトリ `shared-workflows` を呼ぶ設定が最初から入っていて、そのまま通る
- 新しいworktreeを準備するスクリプトがある
- 技術とデザインを、アプリの最初の設計で決める手順がある

**やらないこと**

- コピーした後のアプリへの変更の反映。雛形を直しても、すでに作ったアプリ（game-collection など）には反映しない（反映させたい共通処理は `shared-workflows` 側に置く）
- アプリ固有の内容（ゲーム管理にだけ関わることなど）
- 画面・Tauri・Supabase・中継役のコードと、見た目の決まり（書体・色・テーマ）。各アプリが最初の設計で選んで足す

**失敗の条件**（動いていても、こうなったら失敗）

- 雛形に秘密情報や特定のアプリの接続情報が入る
- 新しいアプリの最初のコミットに、アカウント本来のアドレスが入る
- 新しいアプリに、雛形自身の設計書・実装計画・説明が入る
- 雛形が古くなり、入れてもすぐ大きく直さないと使えない
- 雛形の決まりと、実際のアプリで良くなった進め方の決まりが食い違ったまま放置される

## 制約

| 項目 | 内容 |
| --- | --- |
| 公開範囲 | GitHubの公開リポジトリ。「テンプレートリポジトリ」の設定はオフにする（見直しのプルリクエストが main に入った後に変える） |
| 技術 | 雛形に入れるのは、進め方の道具（Bun・mise・Node.js・gitleaks・TypeScript のフック）だけ。自作アプリ共通の Tauri v2 も含め、アプリの技術は入れない |
| コミット | 公開用アドレス（noreply）で行う。GitHubのWeb画面での編集やマージはしない |

## 新しいアプリの作り方

まとめ役のセッション（`~/work/personal` を開いたもの）が行う。手順の正本は、まとめ役の `CLAUDE.md` の「新しいアプリを作るとき」。

1. 空の公開リポジトリを作り（`gh repo create yamarag/<アプリ> --public`。`--template` は使わない）、GitHub の設定（プルリクエストを共同作業者だけに、作業ブランチの自動削除、Dependabot alerts）をそろえる
2. clone して、コミット用アドレスを公開用アドレスにする
3. `git -C app-template archive origin/main | tar -x -C <アプリ>` で雛形の中身を取り出し、公開用アドレスの1つのコミットで入れてプッシュする
4. 新しいアプリのセッションで、`README.md` の「雛形から作った後にやること」を順に行う

`git archive` は `.gitattributes` の `export-ignore` を付けたファイルを取り出さない。これで、雛形自身の設計書・計画・説明を新しいアプリに入れない（下の「新しいアプリに入れないもの」）。

## 検討した作り方

| 分かれ道 | 検討した案 | 選んだ案 | 理由 |
| --- | --- | --- | --- |
| 雛形の配り方 | GitHubのテンプレートリポジトリ（「Use this template」） / 空のリポジトリに手元から `git archive` で入れる / 雛形を作るコマンド（create-○○のような自作ツール） / 後から差分を取り込めるツール（copierなど） | `git archive` で入れる（2026-12-18、持ち主が決めた。それまではテンプレートリポジトリ） | GitHub の雛形の機能は、最初のコミットにアカウント本来のアドレスを入れる（2026-12-18、display-control で起きて作り直した）。`git archive` なら、作るものを増やさずに公開用アドレスの1つのコミットで入れられ、`export-ignore` で入れないものも選べる。自作ツールは作るものに見合わない。後から反映させたいものはCI/CD共通リポジトリに置く方針なので、差分の取り込みは要らない |
| アプリの技術（画面・Tauri・Supabase・中継役）の持ち方 | 全部入れておき、使わないアプリが消す / 何も入れず、各アプリが最初の設計で選んで足す / Tauri＋画面だけ入れ、Supabase・中継役は足す | 何も入れず、各アプリが足す（2026-12-18、持ち主が決めた。それまでは全部入れて消す） | 技術を雛形でそろえると、アプリごとに変えにくい（例えば画面を React 以外にしたいアプリ）。使わないものを消す手間と消し忘れも出る。Tauri は公式の作り方（create-tauri-app）が、選んだ画面の技術に合わせた最新の形を作るので、雛形で持つより古くならない。足すときは、`shared-workflows` の「呼ぶ側の約束」と、動いている game-collection を見本にする |
| `DESIGN.md` | 全アプリ共通の見た目（書体・色・shadcn/ui・ダーク表示）を書く / 決め方と、アプリをまたいで守ることだけを書く / 入れない | 決め方と、アプリをまたいで守ることだけ（2026-12-18、持ち主が決めた） | 見た目はアプリごとに frontend-design の方針で決めたほうが、そのアプリらしくなる。決め方とアプリをまたいで守ること（文言は日本語、操作で配置がずれない など）は、どのアプリでも同じなので残す |
| 雛形自身の CI | shared-workflows の `web` と `secrets` を呼び、`rust`・`worker`・`supabase` はコメントで残す / `secrets` と、ci.yml に書いた小さなテストのジョブ / `secrets` だけ | `web` と `secrets`（2026-12-18、持ち主が選んだ） | フックとスクリプトのテストを CI で走らせられ、shared-workflows の呼び方のまま。`web` が `build` を呼ぶので仮の `build` を置くが、画面の技術を選べば本物に置き換わる。自前のジョブは共通ワークフローと二重になり、画面を足したときに入れ替える手間が出る。`secrets` だけでは、フックやスクリプトの不具合を CI で見つけられない |
| `package.json`・`mise.toml` に残すもの | テスト・型・書式・ESLint に要るもの / ESLint も外し、`lint` を `prettier --check` にする | テスト・型・書式・ESLint（2026-12-18、持ち主が選んだ） | 画面を足すときに、ESLint の設定に足すだけで済む。外すと依存は最小になるが、画面を足すときに一から入れる |
| 最初のセッションでやること | `README.md` の手順の一覧 / 機械的な部分（名前の置き換え、ツールの導入）をスクリプトにし、残りを一覧にする | 手順の一覧（2026-12-18、持ち主が選んだ） | 技術のコードを外したので、名前の置き換えは `package.json` と `README.md` だけになり、スクリプトにするほどの量がない |
| 雛形自身の説明の置き場所 | `.github/README.md` に置き、ルートの `README.md` を新しいアプリの README の出発点にする / ルートの `README.md` を雛形の説明にし、新しいアプリの README は別のファイル（`README.app.md` など）から作り直す / ルートの `README.md` に両方を書く | `.github/README.md` に置く（Claude の判断。違えば直す） | GitHub は `.github/README.md` をルートの `README.md` より先に表示する。`export-ignore` を付ければ新しいアプリに入らず、ルートの `README.md` はそのまま新しいアプリの README になる。別のファイルから作り直す案は、まとめ役の手順に名前を変える手間が増える。両方を書くと、新しいアプリで雛形の説明を消す手間が出る |
| 入れないものの選び方 | `.gitattributes` の `export-ignore` / まとめ役の手順で、取り出した後に消す / 雛形自身の文書を別のリポジトリに置く | `export-ignore`（持ち主の指定） | 雛形の中に、何を入れないかを書いておける。手順で消すと、消し忘れが出る。別のリポジトリにすると、雛形と設計書が離れる |
| 「テンプレートリポジトリ」の設定 | オフにする / オンのまま、使わないことを文書に書く | オフにする（2026-12-18、持ち主が選んだ） | 「Use this template」のボタンが消え、うっかり雛形の機能で作って最初のコミットにアカウント本来のアドレスが入るのを防げる |
| AGENTS.md と CLAUDE.md の関係 | AGENTS.md をレビューの観点だけにし、作業の決まりは CLAUDE.md を指す / 作業の決まりを AGENTS.md に移し、CLAUDE.md から読み込む（`@AGENTS.md`） / 同じ中身を両方に書く | AGENTS.md はレビューの観点だけにし、CLAUDE.md を指す（Claude の判断。違えば直す） | AGENTS.md を読むのは、レビューだけを受け持つ Codex。作業の決まり（`bun run test` を使うなど）まで読ませると、重大でない指摘が増え、[自動レビューの設計書](https://github.com/yamarag/shared-workflows/blob/main/docs/superpowers/specs/2026-12-02-auto-review-design.md)の「AGENTS.md に入れないもの」と食い違う。同じ中身を両方に書くと、片方だけ直して食い違う |

## 入れるもの

新しいアプリに入るもの（`git archive` で取り出されるもの）。

| ファイル・フォルダ | 中身 |
| --- | --- |
| `CLAUDE.md` | AIエージェントへの指示。冒頭で、技術は最初の設計で選んで足すことと、足したらこのファイルを直すことを示す。テストを先に書く進め方、テストの走らせ方（`bun run test`）、ツールのバージョンを勝手に上げないこと、秘密情報をコミットしないこと（画面側に出る変数に秘密キーを置かない）、コミット前に公開用アドレスを確かめること、新しいworktreeの準備、設計書と計画の場所、設計書にないことは人に相談してから進めること。プルリクエストを作るタイミング、マージ依頼、Codexの指摘への対応、CI の結果を自分で確かめて通るまで直すこと、今のプルリクエストに要らないものはイシューに上げること、持ち主に頼む作業をイシューにすること。画面を作るときは `DESIGN.md` を読むこと、`.claude/` のフックが何をするか。全アプリ共通の決まりは、まとめ役の `CLAUDE.md` の書き方にそろえる。テストの表は、残るもの（単体）だけにし、技術を足したら行を足すと書く |
| `AGENTS.md` | Codex（自動レビュー）が読むレビューの観点（`## Code Review Rules`）。全アプリ共通の観点だけを入れ、アプリごとの観点は各アプリで足す。作業の決まりは `CLAUDE.md` を指す |
| `DESIGN.md` | デザインの決め方だけ。いつ決めるか（各アプリの最初の設計で、画面の技術と一緒に。frontend-design の方針に沿う）、何を決めるか（見た目の方向、書体、色とテーマ、ライト／ダークの扱い、部品の作り方、画面ごとの決まり）、どこに書くか（決まりはこのファイルの「このアプリの決まり」の節、選んだ理由と選ばなかった案は設計書）。アプリをまたいで守ること（画面の文言は日本語、操作や数字の桁が変わっても配置がずれない、色を直接書かずテーマの値を使う） |
| `.claude/` | Claude Codeの設定とフック（`settings.json`、`hooks/guard.ts`・`hooks/format.ts`。mise の Bun で実行する TypeScript）。秘密情報を入れるファイル（`.env.local`、`.env.*.local`、`.dev.vars`）とロックファイル（`bun.lock`、`mise.lock`）の直接編集を止める、`bun test` の誤用を止める、編集後に Prettier で書式を整える |
| `.githooks/`、`scripts/install-git-hooks.sh` | コミットの前に gitleaks でステージした変更に秘密情報がないか調べる git のフック。`bun install` で `core.hooksPath` に登録する。誤検知は、該当行の `gitleaks:allow` か `.gitleaks.toml` の allowlist で許す。`.gitleaksignore` は使わない（`shared-workflows` の約束） |
| `scripts/setup-worktree.sh` | 新しいworktreeの準備。メインのworktreeから `.env.local` を（なければ）コピーし、`mise trust`・`mise install`・`mise exec -- bun install` を行う。中継役の `relay/.dev.vars` のコピーは、中継役を足したアプリが足す |
| `tests/scripts/` | フック（`.claude/hooks/`、`.githooks/`）と `scripts/` のテスト。`bun run test` で走る |
| `.github/workflows/ci.yml` | `shared-workflows` の `web` と `secrets` を正確なバージョンで呼ぶ。`rust`・`worker`・`supabase` は、足したら有効にするジョブとしてコメントで残す（何を足したら有効にするか、そのとき何が要るかを書く）。呼び方はその README の「呼び方」のまま |
| `.github/dependabot.yml` | GitHub Actions だけを月1回更新する。呼んでいる `shared-workflows` のバージョンの更新もここで来る |
| `package.json`、`bun.lock` | スクリプトは `lint`（ESLint）・`typecheck`（`tsc --noEmit`）・`test`（vitest）・`build`（仮。画面の技術を選ぶまで、置き換えることを表示するだけ）・`format`（Prettier）・`prepare`（git のフックの登録）。依存は vitest・typescript・`@types/node`・prettier・ESLint（`@eslint/js`・`typescript-eslint`・`globals`）だけ |
| `tsconfig.json`、`eslint.config.js`、`vitest.config.ts` | フック・テスト・設定ファイル（Node.js で動く TypeScript）のための設定。画面を足すときは、画面用の設定を足し、これらはそのまま Node.js 用として残す |
| `mise.toml`、`mise.lock` | Node.js・Bun・gitleaks のバージョン。Rust（`components = "rustfmt,clippy"`）や Supabase CLI は、足したアプリが足す |
| `.gitignore`、`.env.example` | 秘密情報を入れる設定ファイル（`.env.local`、`.env*.local`、`.dev.vars`）と、ビルドの出力を無視する設定。`.env.example` は値のない見本で、画面側に出る変数（Vite なら `VITE_` で始まるもの）に秘密キーを置かないことを書く |
| `.prettierrc`、`.prettierignore` | 書式の設定。編集後のフックと `bun run format` が使う |
| `docs/superpowers/specs/`、`docs/superpowers/plans/` | 設計書と実装計画の置き場所（superpowersスキルの標準の場所）。空のフォルダは `git archive` に入らないので、`.gitkeep` を置く |
| `README.md` | 新しいアプリの README の出発点。見出しと説明は新しいアプリで書き換える。手元で動かす手順、手元でのチェック、「雛形から作った後にやること」の一覧（下） |

### 「雛形から作った後にやること」の一覧

新しいアプリの最初のセッションで、`README.md` のこの一覧を上から行う。終わったら、この節は README から消してよい。

1. まとめ役のセッションで済んでいること：リポジトリの作成、GitHub の設定、雛形の中身の取り込み（ここでは何もしない）
2. ツールと依存を入れる（`mise trust`、`mise install`、`bun install`。`bun install` は git のフックも登録する）
3. 名前を置き換える：`package.json` の `name`、`README.md` の見出しと説明
4. 持ち主に頼む作業をイシューにする：ChatGPT のコードレビューの設定で、新しいリポジトリを自動レビューの対象に加える（ChatGPT と GitHub の連携でリポジトリを絞っているときは、そこにも加える）
5. 設計する：superpowers の進め方で、目的、画面の技術、データの置き場所（Supabase など）、中継役の要否、デザインを決め、設計書に書く。デザインは `DESIGN.md` の決め方（frontend-design の方針）に沿い、決まりを `DESIGN.md` に書く
6. Tauri を足す：一時フォルダで公式の作り方（`bun create tauri-app`、選んだ画面の技術のテンプレート）で作り、`src/`・`src-tauri/`・`index.html`・画面の設定ファイル（`vite.config.ts`、画面用の `tsconfig` など）と、`package.json` の依存・スクリプトを取り込む。雛形の `package.json` のスクリプト名（`lint`・`typecheck`・`test`・`build`）は CI が使うので変えず、`build` を本物にする。`tsconfig.json`・`eslint.config.js`・`vitest.config.ts` は、雛形の Node.js 用の設定を残して画面用の設定を足し、`typecheck`・ESLint・vitest が画面のコード（`src/`、`.tsx`）も調べるようにする（例：ルートの `tsconfig.json` から画面用と Node.js 用を参照して `tsc -b`。足さないと、CI が通っても画面のコードが調べられない）。`mise.toml` に Rust（`components = "rustfmt,clippy"`）を足し、`ci.yml` の `rust` を有効にする（`frontendDist` は `bun run build` の出力を指す）。`CLAUDE.md` の冒頭とテストの表（Rust）を直す
7. Supabase・中継役を足すとき：`shared-workflows` の README の「呼ぶ側の約束」に合わせ、game-collection（`supabase/`・`tests/integration/`・`relay/`、`CLAUDE.md` の「Supabase」「中継役」の節）を見本にする。`mise.toml`（Supabase CLI）、`ci.yml` のジョブ（`supabase`・`worker`）、`package.json`（`test:integration`、`workspaces`）、`.env.example`、`scripts/setup-worktree.sh`（`relay/.dev.vars` のコピー）とそのテスト、`CLAUDE.md` の節とテストの表を足す
8. アプリならではのレビューの観点があれば、`AGENTS.md` の `## Code Review Rules` に足す（足し方は `CLAUDE.md` の「レビューの観点」）

## 新しいアプリに入れないもの

`.gitattributes` で `export-ignore` を付け、`git archive` で取り出されないようにする。雛形のリポジトリには残る。

| ファイル | 理由 |
| --- | --- |
| `docs/superpowers/specs/*.md`、`docs/superpowers/plans/*.md` | 雛形自身の設計書と計画。新しいアプリには、置き場所（`.gitkeep`）だけを入れる |
| `.github/README.md` | 雛形自身の説明（何のための雛形か、新しいアプリの作り方、`git archive` での確かめ方） |
| `tests/template/` | 雛形自身のテスト（`git archive` で取り出したものに、入れないものが入っていないかを確かめる）。新しいアプリでは意味がない |
| `.gitattributes` | 上の `export-ignore` を書くファイル。新しいアプリには要らない |
| `.claude/rules/template.md` | 雛形のリポジトリで作業するセッションだけに向けた決まり（雛形だけのファイルを足したら `export-ignore` と `tests/template/` を直す、`git archive` で取り出して確かめる、雛形だけの決まりを `CLAUDE.md` に書かない など）。Claude Code は `.claude/rules/` の Markdown を自動で読むので、雛形のセッションには届き、新しいアプリには入らない |

## 入れないもの（見直しで外したもの）

各アプリが最初の設計で選んで足す。足すときの見本は game-collection と `shared-workflows` の「呼ぶ側の約束」。

| 外したもの | 外す理由 |
| --- | --- |
| 画面（React・Tailwind CSS・shadcn/ui、書体 Zen Maru Gothic、テーマ、見本の画面と Button、ダーク表示の切り替え、`components.json`、`index.html`、Vite の設定） | 画面の技術とデザインはアプリごとに選ぶ。雛形でそろえると変えにくく、別の技術を選ぶアプリでは消す手間が出る |
| Tauri（`src-tauri/`） | 公式の作り方（create-tauri-app）が、選んだ画面の技術に合わせた最新の形を作る。雛形に持つと、Tauri の版が進むたびに古くなる |
| Supabase（`supabase/`、`tests/integration/`、`src/lib` の接続、`vitest.integration.config.ts`、`@supabase/supabase-js`、Supabase CLI） | データの置き場所はアプリごとに選ぶ。使わないアプリが多いと、消す手間が毎回出る |
| Cloudflare の中継役（`relay/`、Bun のワークスペース） | 中継役が要るかはアプリによる |
| Rust のツール（`mise.toml` の `rust`） | Tauri を足すときに一緒に足す |

## 育て方

- 作り始めたのは、ゲーム管理アプリ（`game-collection`）のP0・P1が終わり、CI/CD共通リポジトリに1回目のバージョン（チェック系の処理）が付いた後
- 例外として、AIの自動レビュー（Codex）の準備（`AGENTS.md`、`CLAUDE.md` のプルリクエストの決まり、gitleaks のフックと、それを動かしテストするための `mise.toml`・`package.json`）は、ゲーム管理アプリで動いたのを確かめてから、雛形の残りより先に入れた（2026-12-02）
- `shared-workflows` `v1.0.0` を呼ぶ CI と、それを通すための最小の骨組みを入れ、続けてゲーム管理アプリから画面の土台、DESIGN.md、Claude Code の設定とフック、`.env.example`、worktree の準備スクリプトを戻した（2026-12-02）
- 進め方だけの雛形に見直した（2026-12-18）。画面・Tauri・Supabase・中継役のコードと見た目の決まりを外した
- これからは、アプリで使いながら良くなった進め方（`CLAUDE.md` の指示、`AGENTS.md` の観点、フック、スクリプト、`DESIGN.md` のアプリをまたいで守ること）を、区切りのよいところで雛形に戻す。技術やデザインの中身は戻さない
- アプリ固有の内容は雛形に入れない
- 雛形とアプリの食い違いは、仕組みでは見張らない。アプリの段階の区切りで見比べて戻す（Claude の判断）

## 決めたこと

### 見直し（2026-12-18）

- 雛形は進め方だけにする（持ち主が決めた）。残すもの：`CLAUDE.md`、`AGENTS.md`、`.claude/` のフック、gitleaks のフック、worktree の準備スクリプト、shared-workflows を呼ぶ CI、dependabot、`.gitignore`・`.env.example`、設計書と計画の置き場所。外すもの：上の「入れないもの（見直しで外したもの）」
- 新しいアプリは、GitHub の雛形の機能ではなく、空のリポジトリに、この雛形の main の中身を手元から（`git archive`）入れて作る（持ち主が決めた）
- `DESIGN.md` は決め方だけの文書にする（持ち主が決めた）
- 雛形自身の CI は `web` と `secrets`。`rust`・`worker`・`supabase` はコメントで残す（持ち主が選んだ）
- `package.json`・`mise.toml` は、テスト・型・書式・ESLint に要るものだけ（持ち主が選んだ）
- 「雛形から作った後にやること」は README の手順の一覧にする（持ち主が選んだ）
- 「テンプレートリポジトリ」の設定はオフにする（持ち主が選んだ）。見直しのプルリクエストが main に入った後に `gh api` で変える
- すでに作ったアプリ（game-collection）には何も反映しない
- Claude の判断（違えば直す）
  - 雛形自身の説明を `.github/README.md` に移し、ルートの `README.md` を新しいアプリの README の出発点にする
  - 雛形自身のテスト（`tests/template/`）で、`git archive` で取り出したものに入れないものが入っていないか、置き場所の `.gitkeep` が入っているかを確かめる。`export-ignore` を付けて新しいアプリには入れない
  - `scripts/setup-worktree.sh` から `relay/.dev.vars` のコピーを外す。中継役を足すアプリが足す（「雛形から作った後にやること」の7）
  - `DESIGN.md` のアプリをまたいで守ることに、持ち主が挙げた2つ（文言は日本語、操作で配置がずれない）に加えて「色を直接書かずテーマの値を使う」を入れる。どの画面の技術でも当てはまり、ライト／ダークや見直しのときに直す場所が1つで済むため
  - 雛形のリポジトリだけに向けた作業の決まりは `.claude/rules/template.md` に置き、`export-ignore` を付ける。`CLAUDE.md` は新しいアプリに入るので、雛形だけの決まりを書くと新しいアプリに漏れる。`.github/README.md` は Claude Code が自動では読まないため
  - 見直しのブランチは main から作り、`ci.yml` には `v1.0.1` を直接書く。shared-workflows を `v1.0.1` に上げるプルリクエスト（#6）が先に main に入ったら、main を取り込んで食い違いを直す。コメントで残すジョブも、Dependabot は上げないので、有効なジョブと同じバージョンにそろえて書く
  - `.gitignore` と `.prettierignore` は、技術を足したときに要る行（`dist`、`target`、`.wrangler` など）も残す。無害で、足し忘れを防げるため

### それより前（2026-12-02）

見直しで変わったものは、そう書いた。

- 雛形には、CI が通る最小の骨組みまで入れる（持ち主が選んだ）。→ 見直しで、骨組みはフックとスクリプトのテストだけになった
- Supabase や Cloudflare Workers を使う部分は、全部入れておき、使わないアプリが消す形にする（持ち主の指定）。→ 見直しで、入れずに要るアプリが足す形に変えた
- 新しいアプリの GitHub の設定（プルリクエストを共同作業者だけに、作業ブランチの自動削除、Dependabot alerts）は、アプリを作る側（まとめ役）の手順で毎回行う（雛形には入れない）
- shadcn/ui は、テーマ・`components.json`・見本の Button だけを雛形に入れる（持ち主が選んだ）。→ 見直しで外した
- ゲーム管理アプリから戻すときの線引き：ログイン・ゲームの画面と部品、`react-router`、アカウントを作るスクリプトは入れない。`DESIGN.md` は全アプリ共通の決まりだけにする
- ダーク表示は、OSの設定に合わせて `<html>` に `dark` クラスを付け外しする（Claude の判断）。→ 見直しで外した。ライト／ダークの扱いは各アプリの `DESIGN.md` で決める

## 実装時に相談して決めること

なし（2026-12-02 に残していた「コピー直後の初期設定をスクリプトにするか手順の一覧にするか」は、2026-12-18 に手順の一覧に決めた）
