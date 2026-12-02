# ゲーム管理アプリから雛形へ戻す 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ゲーム管理アプリ（`yamarag/game-collection` の main）で使っている画面の土台・DESIGN.md・Claude Code のフック・`.env.example`・worktree の準備スクリプトを雛形に戻し、CLAUDE.md と README.md を合わせる。

**Architecture:** いまの Vite＋TypeScript の骨組みを Vite＋React＋Tailwind CSS v4＋shadcn/ui に置き換える。ファイルは game-collection の main から持ってきて、アプリ固有の部分を外す。CI（shared-workflows `@v1.0.0`）が使う `package.json` のスクリプト名は変えない。

**Tech Stack:** Bun 1.4.5、TypeScript 6、Vite 8、React 19、Tailwind CSS 4、shadcn/ui（radix-nova）、Vitest 5（jsdom）、Prettier 3

**Spec:** `docs/superpowers/specs/2026-11-30-app-template-design.md`

持ってくる元：`/Users/yamarag/work/personal/game-collection` の `origin/main`（`git -C ../game-collection show origin/main:<path>` で読む）。以下「gc」と書く。

## Global Constraints

- テストは `bun run test --run`。`bun test` は使わない
- 依存は `bun add` / `bun add -d` で入れる。バージョンは gc の `package.json` と同じ範囲にする。`bun.lock`・`mise.lock` を手で直さない。`mise.toml` は変えない
- `package.json` の `lint`・`typecheck`・`test`・`build`・`test:integration`、`relay/` の `typecheck`・`test` は名前を変えない・消さない
- アプリ固有のものは入れない：ログイン・ゲームの画面と部品（`src/auth/`、`src/routes/`、card・input・label）、`react-router`、`scripts/create-user.ts`・`set-password.ts`・`scripts/lib/`、`user:*` のスクリプト、`src/test/fakeSupabase.ts`。持ってきたファイルに「ゲーム」「コレクション」「game-collection」「機種」が残っていないこと
- 画面の文言は日本語。アプリ名の見出しは `app-template`（README の「雛形から作った後にやること」で置き換える対象）
- 秘密情報や接続情報を入れない。`.env.example` は値を空にする
- コミットの前に `git config user.email` が `4836069+yamarag@users.noreply.github.com` であることを確かめる。`--no-verify` を使わない
- 途中でプルリクエストを作らない

## Review Focus

- `.env.local` がない状態で `bun run dev` を開いても、画面が出る（Supabase の接続を作る関数を画面から呼ばない）→ Task 3 の App のテストは Supabase なしで描画する
- OS のライト／ダークを途中で切り替えたとき、再読み込みなしで表示が追従する → Task 3 の `followSystemTheme` の change イベントのテスト
- `relay/.dev.vars` が git に入らず、フックでも編集を止める → Task 1 のフックのテストと Task 4 の `.gitignore`
- 雛形からコピーした後、Supabase や Workers を消す人が、新しく入ったファイルを消し忘れない → Task 6 の README の消すものの一覧
- `tsc -b` に分けたあと、`tests/` と `.claude/hooks/` も型検査に入る（今は `src` だけ）→ Task 2 の `bun run typecheck`

---

### Task 1: Prettier と Claude Code のフック

**Files:**
- Create: `.prettierrc`、`.prettierignore`、`.claude/settings.json`、`.claude/hooks/guard.ts`、`.claude/hooks/format.ts`、`tests/scripts/claude-hooks.test.ts`
- Modify: `package.json`（`format` スクリプト、`prettier` を devDependencies に）

**Interfaces:**
- Produces: `bun run format`（`prettier --write .`）。以降のタスクで編集したファイルは、フックが Prettier で整える

- [ ] **Step 1: テストを持ってくる** — gc の `tests/scripts/claude-hooks.test.ts` をそのまま置く
- [ ] **Step 2: 落ちることを確かめる** — `bun run test --run tests/scripts/claude-hooks.test.ts`。フックがないので FAIL
- [ ] **Step 3: フックと設定を置く** — gc の `.claude/settings.json`、`.claude/hooks/guard.ts`、`.claude/hooks/format.ts`、`.prettierrc`、`.prettierignore` をそのまま置く。`bun add -d prettier@^3.10.1`、`package.json` に `"format": "prettier --write ."`
- [ ] **Step 4: 通ることを確かめる** — 同じコマンドで PASS
- [ ] **Step 5: コミット** — `chore: add Claude Code hooks and Prettier`
- [ ] **Step 6: 今のファイルを一度だけ整える** — `bun run format` を走らせ、`bun run lint`・`bun run typecheck`・`bun run test --run` が通ることを確かめて、別のコミットにする（`style: format the repository with Prettier`）。書式以外の変更を混ぜない

### Task 2: React と Tailwind の土台

**Files:**
- Create: `tsconfig.app.json`、`tsconfig.node.json`、`vite.config.ts`、`src/main.tsx`、`src/App.tsx`、`src/App.test.tsx`、`src/test/setup.ts`、`src/styles.css`
- Modify: `tsconfig.json`、`vitest.config.ts`、`eslint.config.js`、`index.html`、`package.json`
- Delete: `src/main.ts`、`src/greet.ts`、`src/greet.test.ts`

**Interfaces:**
- Produces: `App`（default export、props なし）、`@/` の別名（`src/`）

- [ ] **Step 1: 依存を入れる** — gc と同じ範囲で `react`・`react-dom`（dependencies）、`@vitejs/plugin-react`・`@tailwindcss/vite`・`tailwindcss`・`@types/react`・`@types/react-dom`・`@types/node`・`jsdom`・`@testing-library/react`・`@testing-library/jest-dom`・`@testing-library/user-event`・`eslint-plugin-react-hooks`・`eslint-plugin-react-refresh`（devDependencies）
- [ ] **Step 2: 設定を gc に合わせる** — `tsconfig.json`・`tsconfig.app.json`・`tsconfig.node.json`・`vite.config.ts` は gc のまま。`package.json` は `"dev": "vite"`、`"build": "tsc -b && vite build"`、`"typecheck": "tsc -b --noEmit"`。`vitest.config.ts` は gc の形（react プラグイン、`@` の別名、jsdom、`globals: true`、`setupFiles: ["src/test/setup.ts"]`）で、`include` は `["src/**/*.test.{ts,tsx}", "tests/scripts/**/*.test.ts"]` のまま（relay と結合テストを入れない）。`eslint.config.js` は gc の形に、今の ignore の `"**/.wrangler"` を足す。`index.html` は gc の形で `title` を `app-template` に、`src/test/setup.ts` は gc のまま
- [ ] **Step 3: 落ちるテストを書く** — `src/App.test.tsx`：`render(<App />)` で `getByRole("heading", { name: "app-template" })` があること
- [ ] **Step 4: 落ちることを確かめる** — `bun run test --run src/App.test.tsx` が FAIL
- [ ] **Step 5: 画面を書く** — `src/App.tsx`：`<main>` の中に `<h1>app-template</h1>` と一文の説明。`src/main.tsx`：`createRoot(...).render(<StrictMode><App /></StrictMode>)` と `import "./styles.css"`。`src/styles.css` はこのタスクでは `@import "tailwindcss";` だけ。`src/main.ts`・`greet.ts`・`greet.test.ts` を消す
- [ ] **Step 6: 通ることを確かめる** — `bun run test --run`、`bun run lint`、`bun run typecheck`、`bun run build` がすべて通る
- [ ] **Step 7: コミット** — `feat: replace the screen with React and Tailwind CSS`

### Task 3: shadcn/ui のテーマ、Button、OS に合わせたダーク表示

**Files:**
- Create: `components.json`、`src/components/ui/button.tsx`、`src/lib/utils.ts`、`src/lib/theme.ts`、`src/lib/theme.test.ts`
- Modify: `src/styles.css`、`src/App.tsx`、`src/App.test.tsx`、`src/main.tsx`、`package.json`

**Interfaces:**
- Produces: `followSystemTheme(root?: HTMLElement, media?: MediaQueryList): () => void`（`src/lib/theme.ts`）。既定は `document.documentElement` と `window.matchMedia("(prefers-color-scheme: dark)")`。`media.matches` に合わせて `root` の `dark` クラスを付け外しし、`change` で追従する。戻り値は監視をやめる関数

- [ ] **Step 1: 依存と部品を持ってくる** — gc と同じ範囲で `@fontsource/zen-maru-gothic`・`class-variance-authority`・`cn`・`lucide-react`・`radix-ui`・`shadcn`・`tw-animate-css`（dependencies）。gc の `components.json`、`src/lib/utils.ts`、`src/components/ui/button.tsx`、`src/styles.css` をそのまま置く
- [ ] **Step 2: 落ちるテストを書く** — `src/lib/theme.test.ts`：偽の `MediaQueryList`（`matches` と `addEventListener`/`removeEventListener` を持つ小さなオブジェクト）を渡し、(a) `matches: true` なら `root.classList.contains("dark")` が true、(b) `matches: false` なら false、(c) `change` を発火して `matches` を変えると追従、(d) 戻り値を呼んだ後の `change` では変わらない。`src/App.test.tsx` に追加：Button「押した回数：0」を `userEvent.click` すると「押した回数：1」になる
- [ ] **Step 3: 落ちることを確かめる** — `bun run test --run src/lib/theme.test.ts src/App.test.tsx` が FAIL
- [ ] **Step 4: 実装する** — `src/lib/theme.ts` に `followSystemTheme`。`src/main.tsx` で描画の前に `followSystemTheme()` を呼ぶ。`src/App.tsx` に `useState` の回数と `<Button>`（文言「押した回数：{count}」、数字は `tabular-nums` で幅をそろえる）
- [ ] **Step 5: 通ることを確かめる** — `bun run test --run`、`bun run lint`、`bun run typecheck`、`bun run build` が通る。`bun run dev` を開き、見出しと Button が Zen Maru Gothic で出ること、OS をダークにすると背景が暗くなることを目で確かめる
- [ ] **Step 6: コミット** — `feat: add the shadcn/ui theme, a sample Button, and follow the OS dark mode`

### Task 4: Supabase の接続を作る関数と設定ファイルの見本

**Files:**
- Create: `src/lib/env.ts`、`src/lib/env.test.ts`、`src/lib/supabase.ts`、`.env.example`
- Modify: `.gitignore`、`package.json`（`@supabase/supabase-js` を dependencies へ移す）

**Interfaces:**
- Produces: `readPublicEnv(env: Record<string, string | undefined>): { supabaseUrl: string; supabasePublishableKey: string }`、`createSupabaseClient(): SupabaseClient`。どちらも画面からはまだ呼ばない

- [ ] **Step 1: テストを持ってくる** — gc の `src/lib/env.test.ts` をそのまま置く
- [ ] **Step 2: 落ちることを確かめる** — `bun run test --run src/lib/env.test.ts` が FAIL
- [ ] **Step 3: 実装を持ってくる** — gc の `src/lib/env.ts`・`src/lib/supabase.ts` をそのまま置く。`@supabase/supabase-js` を devDependencies から dependencies へ（`bun remove` → `bun add`、同じ範囲）
- [ ] **Step 4: 通ることを確かめる** — 同じコマンドで PASS
- [ ] **Step 5: 見本と無視の設定** — `.env.example`：1行目に「このファイルを .env.local にコピーして値を入れる（.env.local はコミットしない）」、`VITE_SUPABASE_URL=` と `VITE_SUPABASE_PUBLISHABLE_KEY=`（空）、「画面側（VITE_）に置いてよいのはこの2つだけ。秘密キー（SUPABASE_SECRET_KEY など）は VITE_ を付けずに足し、画面側では使わない」「中継役の秘密情報は relay/.dev.vars に置く」の注記。`.gitignore` に `.dev.vars` を足す。`git check-ignore relay/.dev.vars .env.local` が両方を返すことを確かめる
- [ ] **Step 6: コミット** — `feat: add the Supabase client helpers and .env.example`

### Task 5: worktree の準備スクリプト

**Files:**
- Create: `scripts/setup-worktree.sh`、`tests/scripts/setup-worktree.test.ts`

- [ ] **Step 1: テストを持ってくる** — gc の `tests/scripts/setup-worktree.test.ts` をそのまま置く
- [ ] **Step 2: 落ちることを確かめる** — `bun run test --run tests/scripts/setup-worktree.test.ts` が FAIL
- [ ] **Step 3: スクリプトを持ってくる** — gc の `scripts/setup-worktree.sh` をそのまま置き、`chmod +x`（gc と同じ実行権限か、`git ls-files -s` で確かめてそろえる）
- [ ] **Step 4: 通ることを確かめる** — 同じコマンドで PASS
- [ ] **Step 5: コミット** — `feat: add the worktree setup script`

### Task 6: DESIGN.md、CLAUDE.md、README.md

**Files:**
- Create: `DESIGN.md`
- Modify: `CLAUDE.md`、`README.md`

- [ ] **Step 1: DESIGN.md** — 見出し「デザインの方針」。冒頭に「画面を作る・直すときの決まり。画面を作るときは frontend-design の方針に沿う。アプリの画面ごとの決まりは、このファイルに節を足して書く」。「全体」の節：明るく今時風、ライトとダークの両方に対応し OS の設定に合わせる（`src/lib/theme.ts`）／部品は shadcn/ui（React と Tailwind CSS）。足すときは `bunx shadcn add <部品>`。書体・角の丸み・色を自分用に調整する／書体は Zen Maru Gothic、太さは2種類まで（400 と 500）／角の丸みは `--radius`（`src/styles.css`）でそろえる／色はテーマの変数（`primary`・`muted` など）を使い、色を直接書かない／操作や数字の桁が変わっても配置がずれないようにする（数字は `tabular-nums` などで幅をそろえる）／画面の文言は日本語。gc の「一覧」「左メニュー」「ログイン画面」「進め方」は入れない
- [ ] **Step 2: CLAUDE.md** — 次を足し・直す（gc の CLAUDE.md の該当節を、アプリ固有の部分を外して使う）
  - 冒頭：画面は Vite＋React（Tailwind、shadcn/ui）、デスクトップは Tauri v2（`src-tauri/`）、中継役は Cloudflare Workers（`relay/`）、データは Supabase（`supabase/`）。使わないものは消してよい
  - 「先に読むもの」：画面を作るときは `DESIGN.md` も読む
  - 「ツールとテスト」：バージョン管理の対象を Node.js・Bun・Rust・Supabase CLI・gitleaks に。先にテストを書き、落ちるのを確かめてから実装する。gc の「テスト」の表（Supabase の結合・pgTAP、中継役、Rust）と `bun run lint`・`typecheck`・`format`
  - 「worktree」：新しい worktree では最初に `scripts/setup-worktree.sh`
  - 「Supabase」：手元の Supabase はメインのチェックアウトで起動したものをすべての worktree で共有する／どこから `supabase db reset` しても全 worktree に効く／設定は `supabase/config.jsonc`
  - 「秘密情報」：`.env.local`、`.env.*.local`、`.dev.vars` は無視済み、見本は `.env.example`、`VITE_` に置いてよいのは `VITE_SUPABASE_URL` と `VITE_SUPABASE_PUBLISHABLE_KEY` だけ
  - マージ依頼のブランチ削除を次に置き換える：「プッシュしてプルリクエストが『マージ済み』になったのを確かめたら、リモートの作業ブランチが残っていれば消す。リポジトリの『Automatically delete head branches』は手元でマージした場合も効くので、ふつうはすでに消えている。エラーを出さないよう、残っているときだけ消す：`if git ls-remote --exit-code --heads origin <ブランチ> >/dev/null; then git push origin --delete <ブランチ>; fi`。すでに消えていたことは、持ち主に報告しない」
  - 新しい節「CI の結果」：プッシュしたら、そのプッシュで動いた CI が終わるのを待って結果を見る／失敗していたら、ログから原因を調べて直し、もう一度プッシュして通るまで続ける。失敗を伝えるだけで終わらせたり、失敗したまま次の作業に進んだりしない／GitHub 側の障害や、持ち主の設定が要るものなど、自分では直せない原因のときは、そう伝えて判断を仰ぐ
  - 新しい節「頼まれたこと以外に必要なことが見つかったとき」：それがないと今のプルリクエストが完成しない（目的を果たせない、CI が通らない など）なら、そのプルリクエストに含める／そうでないもの（新しく考える必要が出てきたこと、別の改善、後回しにする不具合など）は含めず、このリポジトリのイシューに上げて、持ち主にイシューを作ったことを伝える
  - 「`.claude/` のフック」：gc の節のまま
- [ ] **Step 3: README.md** — 冒頭の「いまは〜」を今の状態に直す（React・shadcn/ui・DESIGN.md・フックが入った）。場所の表に `src/` を「画面（Vite＋React＋Tailwind CSS＋shadcn/ui）」、`DESIGN.md`、`.claude/`、`scripts/` の行を足す。「手元で動かす」に `bun run dev`、`.env.local` を `.env.example` から作ること、別の worktree では `scripts/setup-worktree.sh` を足す。「雛形から作った後にやること」：置き換えの対象に `src/App.tsx` の見出しを足す／Supabase を使わないときに消すものに `src/lib/env.ts`・`env.test.ts`・`supabase.ts`、`.env.example` の `VITE_SUPABASE_*`、`package.json` の `@supabase/supabase-js`（dependencies に移ったことに合わせる）を足す／Workers を使わないときに `scripts/setup-worktree.sh` の `relay/.dev.vars` の行と、そのテストを消すことを足す／新しい手順「`DESIGN.md` にアプリの画面ごとの決まりを足す」
- [ ] **Step 4: 確かめる** — `git grep -n -E "ゲーム|コレクション|game-collection|機種" -- . ':!docs'` が README の説明（雛形をゲーム管理アプリから育てたこと）以外を返さない。`bun run format` 後に `git diff` が意図どおり
- [ ] **Step 5: コミット** — `docs: add DESIGN.md and update CLAUDE.md and README.md`

### Task 7: 仕上げの確認とレビュー

- [ ] **Step 1: 手元で CI と同じことを走らせる** — `bun run lint`、`bun run typecheck`、`bun run test --run`、`bun run build`、`bun run --cwd relay typecheck`、`bun run --cwd relay test --run`、`cargo test --manifest-path src-tauri/Cargo.toml`。Supabase が動かせるなら `supabase start` → `supabase test db` → `bun run test:integration`
- [ ] **Step 2: ブランチをプッシュして CI を確かめる** — `git push -u origin claude/restore-from-game-collection`、`gh run watch`。失敗したら直して通るまで続ける
- [ ] **Step 3: Codex CLI のレビュー** — `codex review --base main`。指摘は1件ずつ判断し、直すものは直してテストを走らせ直してコミット。直さないものは、プルリクエストの説明の「Codexの指摘で直さなかったもの」に要約と理由を書く
- [ ] **Step 4: Claude の最終レビュー** — superpowers:requesting-code-review でブランチ全体を見る。直したら再び Step 1 のチェック
- [ ] **Step 5: プルリクエスト** — superpowers:finishing-a-development-branch で「プッシュしてプルリクエストを作る」。説明に、入れたもの・入れなかったもの（アプリ固有）・持ち主が確かめること（画面の見た目、ダーク表示）・「Codexの指摘で直さなかったもの」を書く。マージはしない
- [ ] **Step 6: イシュー** — game-collection に「OS の設定がダークでも `dark` クラスが付かず、ライトのまま」のイシューを上げる（雛形の `src/lib/theme.ts` の形で直せることを書く）。ほかに作業中に見つかったものがあれば、雛形のイシューに上げる
