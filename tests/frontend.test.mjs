import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const html = readFileSync("public/index.html", "utf8");
const local = [...html.matchAll(/(?:href|src)="(\/(?:css|js)\/[^"]+)"/g)].map((m) => m[1]);

test("semua file CSS/JS yang dirujuk index.html ada", () => {
  assert.ok(local.length > 20);
  for (const f of local) assert.ok(existsSync("public" + f), "hilang: " + f);
});

test("tidak ada <style>/<script> inline yang tertinggal di index.html", () => {
  assert.equal(/<style[\s>]/.test(html), false);
  assert.equal(/<script(?![^>]*\bsrc=)/.test(html), false);
});

test("main.js dimuat paling akhir", () => {
  const js = local.filter((f) => f.endsWith(".js"));
  assert.equal(js.at(-1), "/js/main.js");
});

test("nomor urut file JS naik (urutan muat tidak diubah)", () => {
  const nums = local.filter((f) => /\/\d\d-/.test(f) && f.endsWith(".js")).map((f) => +/\/(\d\d)-/.exec(f)[1]);
  assert.deepEqual(nums, [...nums].sort((a, b) => a - b));
});

test("semua file JS lolos pemeriksaan sintaks", () => {
  for (const f of local.filter((x) => x.endsWith(".js"))) execFileSync(process.execPath, ["--check", "public" + f]);
});
