import test from "node:test";
import assert from "node:assert/strict";
import { tentarDeNovo, erroPassageiroInstagram, midiaAindaIndisponivel } from "./repetir.js";

const semEspera = async () => {};

test("tenta de novo um erro passageiro e devolve o resultado", async () => {
  let chamadas = 0;
  const r = await tentarDeNovo(async () => {
    chamadas++;
    if (chamadas === 1) throw new Error("fetch failed");
    return "ok";
  }, { vezes: 2, dormir: semEspera, deveRepetir: erroPassageiroInstagram });
  assert.equal(r, "ok");
  assert.equal(chamadas, 2);
});

test("não repete um erro que não é passageiro", async () => {
  let chamadas = 0;
  await assert.rejects(tentarDeNovo(async () => {
    chamadas++;
    throw new Error("Graph API: Invalid OAuth access token (código 190)");
  }, { vezes: 3, dormir: semEspera, deveRepetir: erroPassageiroInstagram }));
  assert.equal(chamadas, 1);
});

test("para depois do número máximo de tentativas", async () => {
  let chamadas = 0;
  await assert.rejects(tentarDeNovo(async () => {
    chamadas++;
    throw new Error("fetch failed");
  }, { vezes: 2, dormir: semEspera }), /fetch failed/);
  assert.equal(chamadas, 2);
});

test("reconhece os erros vistos no estado do bot", () => {
  assert.ok(erroPassageiroInstagram(new Error("fetch failed")));
  assert.ok(erroPassageiroInstagram(new Error("Graph API: Timeout (código -2/2207003)")));
  assert.ok(erroPassageiroInstagram(new Error("container do Instagram terminou em ERROR")));
  assert.ok(!erroPassageiroInstagram(new Error("container do Instagram terminou em EXPIRED")));
  assert.ok(midiaAindaIndisponivel(new Error("Graph API: Media ID is not available (código 9007/2207027)")));
  assert.ok(!midiaAindaIndisponivel(new Error("fetch failed")));
});
