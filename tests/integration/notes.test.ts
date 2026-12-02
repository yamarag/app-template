import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, expect, test } from "vitest";

// 接続先は、起動中の手元の Supabase から読む（リポジトリにキーを置かない）
function readStatusEnv(): Record<string, string> {
  const out = execFileSync("supabase", ["status", "-o", "env"], { encoding: "utf8" });
  const env: Record<string, string> = {};
  for (const line of out.split("\n")) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m) env[m[1]] = m[2].replace(/^"(.*)"$/, "$1");
  }
  return env;
}

const status = readStatusEnv();
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(status.API_URL, status.SECRET_KEY, options);
const owner = createClient(status.API_URL, status.PUBLISHABLE_KEY, options);
const anon = createClient(status.API_URL, status.PUBLISHABLE_KEY, options);

const email = `owner-${randomUUID()}@example.test`;
const password = randomUUID();
let ownerId = "";
let noteId = "";

beforeAll(async () => {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  ownerId = data.user.id;
  const signIn = await owner.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  const insert = await owner
    .from("notes")
    .insert({ body: "secret note" })
    .select("id")
    .single();
  if (insert.error) throw insert.error;
  noteId = insert.data.id;
});

// 失敗しても本文がテストの出力に出ないよう、本文は取らずに id と件数だけを比べる

// 手元のDBにテスト用のユーザーを残さない（notes は外部キーの cascade で消える）
afterAll(async () => {
  if (ownerId) await admin.auth.admin.deleteUser(ownerId);
});

test("持ち主には自分の note が見える", async () => {
  const { data, error } = await owner.from("notes").select("id");
  expect(error).toBeNull();
  expect(data?.map((note) => note.id)).toEqual([noteId]);
});

test("ログインしていない利用者には note が見えない", async () => {
  const { count, error } = await anon
    .from("notes")
    .select("id", { count: "exact", head: true });
  expect(error).toBeNull();
  expect(count).toBe(0);
});
