# 雛形（app-template）のリポジトリで作業するときの決まり

このファイルは雛形のリポジトリだけにあり、新しいアプリには入らない（`.gitattributes` の `export-ignore`）。新しいアプリは、このリポジトリの main を `git archive` で取り出した中身から作る。

- `CLAUDE.md`・`AGENTS.md`・`README.md`・`DESIGN.md` は、そのまま新しいアプリに入る。雛形だけのこと（雛形の直し方、雛形の説明）は書かない。雛形の説明は `.github/README.md`、雛形の作業の決まりはこのファイル、設計は `docs/superpowers/specs/2026-11-30-app-template-design.md` に書く
- 雛形だけのファイルを足したら、`.gitattributes` に `export-ignore` を足し、`tests/template/archive.test.ts` の「取り出されない」一覧にも足す。新しいアプリに入れるファイルを足したら、要るものなら「取り出される」一覧に足す。このテストは追跡しているファイルだけを見るので、新しいファイルは `git add` してから走らせる
- 変更したら、コミットしてから、取り出した中身で確かめる（`git archive HEAD` はコミットした中身だけを見る。コミット前の変更は `tests/template/archive.test.ts` で確かめる）

  ```bash
  d=$(mktemp -d) && git archive HEAD | tar -x -C "$d" && (cd "$d" && find . -type f | sort)
  (cd "$d" && git init -q && mise trust && mise install && mise exec -- bun install && mise exec -- bun run lint && mise exec -- bun run typecheck && mise exec -- bun run test --run && mise exec -- bun run build)
  ```

- このファイルを取り出さないため、取り出した中身には空の `.claude/rules/` が残る。git は空のフォルダを無視し、新しいアプリのコミットには入らないので、そのままにする
- 画面・Tauri・Supabase・中継役のコードと、見た目の決まり（書体・色・テーマ）は雛形に入れない。各アプリが最初の設計で選んで足す。アプリで良くなった進め方（`CLAUDE.md` の指示、`AGENTS.md` の観点、フック、スクリプト、`DESIGN.md` のアプリをまたいで守ること）だけを戻す
- すでに作ったアプリ（game-collection など）には反映しない
