// repetir.js — tenta de novo uma operação depois de uma pausa.
//
// Usado na publicação do Instagram, onde a Meta às vezes responde com erros
// passageiros (rede caiu, Graph demorou, container ainda não liberado).

import { dormir as dormirPadrao } from "./base.js";

/**
 * Executa `fn` e, se ela falhar com um erro que `deveRepetir` aceita, espera
 * `esperaMs` e tenta de novo, até `vezes` tentativas no total.
 */
export async function tentarDeNovo(fn, { vezes = 2, esperaMs = 60000, deveRepetir = () => true, aoRepetir = () => {}, dormir = dormirPadrao } = {}) {
  for (let i = 1; ; i++) {
    try {
      return await fn(i);
    } catch (e) {
      if (i >= vezes || !deveRepetir(e)) throw e;
      aoRepetir(e, i);
      await dormir(esperaMs);
    }
  }
}

/** Erros do Instagram que costumam passar sozinhos depois de uma pausa. */
export function erroPassageiroInstagram(e) {
  const msg = String(e?.message ?? e);
  return (
    /fetch failed/i.test(msg) ||
    /código -2\b/.test(msg) ||
    /2207003/.test(msg) ||
    /container do Instagram terminou em ERROR/.test(msg) ||
    /não ficou pronto/.test(msg) ||
    /HTTP (429|5\d\d)/.test(msg)
  );
}

/** "Media ID is not available": o carrossel ainda não foi liberado para publicar. */
export function midiaAindaIndisponivel(e) {
  const msg = String(e?.message ?? e);
  return /9007\/2207027/.test(msg) || /Media ID is not available/i.test(msg);
}
