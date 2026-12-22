import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { erroDeRede } from "./midia.js";

test("erro de conexão com o Supabase cai no GitHub; erro HTTP não", () => {
  const timeout = new TypeError("fetch failed", { cause: Object.assign(new Error(""), { code: "ETIMEDOUT" }) });
  assert.ok(erroDeRede(timeout));
  assert.ok(erroDeRede(new Error("fetch failed")));
  assert.ok(!erroDeRede(new Error("Supabase Storage 401: invalid signature")));
});

test("base.js dá mais tempo para cada endereço na conexão", () => {
  assert.equal(net.getDefaultAutoSelectFamilyAttemptTimeout(), 5000);
});
