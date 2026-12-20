// ═══════════════════════════════════════════════════════════════════════════
// WATCHLIST POSTERS — text-free posters for the TV poster display
// Read by poster-display/index.html. Keys are the film slugs in films-data.js.
// tmdb = TMDB movie id · poster = file name of a "No Language" poster on TMDB
// (served from https://image.tmdb.org/t/p/original/<poster>).
// During a refresh, add an entry for every new film (see REFRESH_INSTRUCTIONS.md,
// "Text-free posters"). Entries for archived films can stay — they do no harm.
// ═══════════════════════════════════════════════════════════════════════════

const WATCHLIST_POSTERS = {
  'ray-gunn': { tmdb: 940009, poster: 'sUZpC2Qdq0Ur97SckoYlMBnVQus.jpg' },
  'the-debut-2026': { tmdb: 1391239, poster: 'g6GOUMB8SYhEfAo6UAtqvT8q1du.jpg' },
  'werwulf': { tmdb: 1421903, poster: 'buBaxAHFTe9f0Xh3zR0mhCBSOPf.jpg' },
  'dune-part-three': { tmdb: 1170608, poster: 'yIAoByQ7743ZFnnBN76W99YH6h2.jpg' },
  'avengers-doomsday': { tmdb: 1003596, poster: 'sKtKn660vapCgngdjj1f3mPZbnQ.jpg' },
  'artificial-2026': { tmdb: 1492198, poster: 'dDl69COeAOaZ0pWgTvNdkH4CbGC.jpg' },
  'violent-night-2': { tmdb: 1078446, poster: 'cIyZfwZvjeXWsikxfDdDusDnGAC.jpg' },
  'ramayana-rise-of-a-legend': { tmdb: 656908, poster: 'lgJgvYYb3Em45CgDveojRrkMuQp.jpg' },
  'a-story-of-derry': { tmdb: 1813355, poster: 'qCGWDJg1Y9qXfW1F55BNPNvOyjW.jpg' },
  'the-weight-2026': { tmdb: 1433583, poster: 'qvq82aNmGD4fyE9kK1YJV91sC7K.jpg' },
  'the-dog-stars': { tmdb: 1384216, poster: 'o3TY0dc236CM7eMwAsyghcXIzBL.jpg' },
  'forgotten-island-2026': { tmdb: 1465063, poster: 'ahpuDhrazxYkpmzRqbPZAZdiFuA.jpg' },
  'verity-2026': { tmdb: 1283515, poster: 'iT72Y5FgZxU8hEiwGP9Wb2xLtm9.jpg' },
  'ali-g-who-iz-i': { tmdb: 1727734, poster: 'wzoz6SDhcTyHJCZmG5pjvwRF2Dj.jpg' },
  'primetime-2026': { tmdb: 1375441, poster: 'CZEiZZn9yYD0zybwCIitDWM0nq.jpg' },
  'resident-evil-2026': { tmdb: 1423191, poster: '9YzsMLLSpCbAiDiEXlwkZr3m5Ri.jpg' },
  'bad-apples-2025': { tmdb: 1198654, poster: 'lCNO4GjKuLRKRgMqobHJ7d2N2qF.jpg' },
  'digger-2026': { tmdb: 1248832, poster: 'giPJSxvIdNVfNacwIhmM5WFXvDj.jpg' },
  'other-mommy': { tmdb: 1400837, poster: 'lA8kKIWLouCn4OHjeIOtP46F3aZ.jpg' },
  'club-kid': { tmdb: 1585239, poster: 'caTy24FKCa7vwE6wgCvNKBezQVt.jpg' },
  'heart-of-the-beast-2026': { tmdb: 1263337, poster: '4RLhArdnymkf2WpQ5R2RxbUC21e.jpg' },
  'your-mother-your-mother-your-mother': { tmdb: 1437396, poster: '3x66cnqi9koCEaoBEEggy3w3CZA.jpg' },
  'the-social-reckoning': { tmdb: 1281331, poster: '79Tk3eivIt67JRJgo8y1GQbTrOj.jpg' },
  'clayface': { tmdb: 1400940, poster: 'N02mrzHOb7ZUiLQiZ1rZgZhOFx.jpg' },
  'fjord-2026': { tmdb: 1401459, poster: 'bhCoJRGYPh33ThNKGxRXi2vGQjt.jpg' },
  'wildwood-2026': { tmdb: 791523, poster: '5t8QRBpdq5SmCPKX55obifa0jdT.jpg' },
  'klara-and-the-sun': { tmdb: 858035, poster: 'ac41my7b3oy5YAZzRyATS7RgsSS.jpg' },
  'wicker': { tmdb: 1195803, poster: 'kv7HtOVHuJ8ZhEffSAoZwfShOR3.jpg' },
  'street-fighter-2026': { tmdb: 1153576, poster: 'mjdWojP3rMpu83Idxp1KSa9mFKY.jpg' },
  'you-can-see-everything': { tmdb: 1765072, poster: 'gH5580ALwx5aEVjl2gYr58RE6Af.jpg' },
  'whalefall': { tmdb: 1255833, poster: 'jlmhrUgJ4oigabcysbEkfgR4QUu.jpg' },
  'wild-horse-nine': { tmdb: 891621, poster: '5ioXPM9F4k0NMktEImMVi9VSkjl.jpg' },
  'godzilla-minus-zero': { tmdb: 1381071, poster: 'q7gaYKraFOlI4InFq4rFlSfSOe9.jpg' },
  'i-play-rocky': { tmdb: 1286656, poster: 'YwxtAkRLO3aOolu2QfS7w8bZRH.jpg' },
  'ebenezer-2026': { tmdb: 1567605, poster: '5J00g52JePaoJpRjq4yfpMMxrZL.jpg' },
  'how-to-rob-a-bank-2026': { tmdb: 1437511, poster: 'klsxdu8ubLerJxlDr631Kc3TDsF.jpg' },
  'the-hunger-games-sunrise-on-the-reaping': { tmdb: 1300968, poster: 'xtAfkYImY13kPpqKmsdePQYzK3s.jpg' },
  'hexed-2026': { tmdb: 1538497, poster: 'gPws3PNKHuBDEUGwZrxwLAEu340.jpg' },
  'the-further-mis-adventures-of-cliff-booth': { tmdb: 1457866, poster: 'KNXCjWdArPedBV401h7OHw2FWT.jpg' },
  'focker-in-law': { tmdb: 1400336, poster: 'lPjpY0OpOfrfbj2nmR1Td6EpvvO.jpg' },
  'blade-runner-2099': { tmdb: 171802, poster: 'xlzlL5l127bRGZO1HUfVnNn016x.jpg' }, // TMDB TV id (limited series)
  'steps-2026': { tmdb: 1595124, poster: 'idfbOZ6QBziR6suqFGIMJsSk3lV.jpg' },
};
