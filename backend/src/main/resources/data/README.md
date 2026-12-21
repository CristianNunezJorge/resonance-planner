# Dati di gioco della demo

Dati raccolti il 02/10/2026. Formato descritto in `docs/03-dati-demo.md`.

## Fonti

Fonte principale: [Wuthering Waves Wiki](https://wutheringwaves.fandom.com) su Fandom, contenuti sotto licenza CC BY-SA. Nomi e immagini di Wuthering Waves appartengono a Kuro Games.

| File | Dato | Pagina del wiki | Controllo incrociato |
|---|---|---|---|
| `game-rules.json` | Ricarica e massimi di Waveplate e Waveplate Crystals | Waveplate | — |
| `game-rules.json` | 0,35 Shell Credit per ogni punto EXP | Resonator/Leveling | — |
| `game-rules.json` | Livello Union minimo di ogni grado (1, 10 e 20 per i gradi 0, 1 e 2) e livello Union massimo (80), letti il 21/12/2026 (D145) | Resonator/Leveling (tabella "EXP Per Ascension") e Union EXP | Le stesse soglie nella tabella delle fasi SOL3 della pagina Union Level |
| `level-exp.json` | EXP necessaria per ogni livello, 1-39 | Resonator/Leveling | Totali 1→20 (33.300) e 1→40 (208.800) ricalcolati dai valori per livello |
| `materials.json` | EXP delle Resonance Potion (1.000, 3.000, 8.000, 20.000) | Pagine delle singole pozioni | Totale EXP medio della Simulation Training ricalcolato |
| `characters.json` | Elemento, arma, rarità, ruolo, costi delle ascensioni 0→1 e 1→2 | Pagine `<Personaggio>` e `<Personaggio>/Combat` | Materiali e totali di Aalto e Danjin confermati da [SI](https://videogames.si.com/guides/wuthering-waves-aalto) e [Sportskeeda](https://www.sportskeeda.com/esports/wuthering-waves-danjin-ascension-materials) |
| `farming-sources.json` | Ricompense medie della Simulation Training: Resonance Potion | Simulation Training: Resonance Potion | Medie misurate dalla community su 81 run (fase 4) |
| `farming-sources.json` | Crediti della Simulation Training: Shell Credit | Simulation Training: Shell Credit/Jinzhou | — |
| `farming-sources.json` | Ricompense medie dei boss, boss di ogni materiale | Bosses (Boss Challenge), pagine dei materiali | Medie misurate dalla community su 40 run (fase 4) |
| `farming-sources.json` | `sol3Phase`: la fase SOL3 delle quantità, oggi sempre 4 (D145) | Le stesse pagine delle ricompense | — |
| `game-rules.json` | Livello massimo di ogni tipo di abilità e 4 bonus alle statistiche per personaggio (D145) | Pagine `<Personaggio>/Combat` (sezione Forte) e modulo `Skill Upgrade` | — |
| `character-skills.json` | Abilità e catena di risonanza dei sei personaggi, letti il 21/12/2026 | Categorie `<Personaggio> Skills` e `<Personaggio> Sequence Nodes` | File identico ai testi letti dal wiki (SHA-256) |
| `sonatas.json` | I 37 set di eco con gli effetti, letti il 21/12/2026 | Pagine dei set (Sonata Effect) | Come sopra |
| `weapons.json` | Campione di 9 armi: tutti i tipi e le rarità da 1 a 5, con l'effetto per ogni affinamento, lette il 21/12/2026 | Pagine delle singole armi | Come sopra |
| `echoes.json` | Campione di 12 eco: tutte le classi e i costi, con l'abilità per ogni rarità, letti il 21/12/2026 | Pagine `<Nemico>/Echo` | Come sopra |
| `events.json` | Bountiful Crescendo | Bountiful Crescendo | — |
| `events.json` | Lament Recon: Solaris Soldier | Lament Recon: Solaris Soldier | — |
| `events.json` | By Moon's Grace | By Moon's Grace | — |
| `frontend/public/characters/*.webp` | Icone dei sei personaggi, 256×256 WebP | Immagini `Resonator_<Nome>.png` del wiki | Immagini di proprietà di Kuro Games, usate a scopo didattico non commerciale (D30) |
| `frontend/public/characters/banners/*.webp` e `characters.json` (`banner`, `bannerFocus`) | Illustrazioni dei sei personaggi dietro le card, WebP larghe 550-600 px, scaricate il 21/12/2026; punto del volto in percentuale, misurato a vista | Immagini `<Nome>_Full_Sprite.png` del wiki | Immagini di proprietà di Kuro Games, usate come le icone (D30, D142) |

## Ipotesi

- **Fase SOL3 4** (Union Level 30) per tutte le ricompense. Le ricompense del gioco cambiano con la fase; la demo ne usa una sola.
- **Date degli eventi:** le durate sono quelle reali (7, 39 e 44 giorni); data di inizio e ripetizione sono scelte per la demo, così c'è sempre un evento in corso o in arrivo.
- **Descrizioni degli eventi** scritte da noi, non copiate.
- **Medie con al massimo due decimali** (D98): la Premium Resonance Potion, misurata in 1,099, è arrotondata a 1,10.

## Stime (`estimated: true` e durate)

| Dato | Valore | Perché è una stima |
|---|---|---|
| Drop dei nemici comuni in 10 minuti | 5 materiali LF e 2 MF | Il wiki non riporta le probabilità di drop |
| Specialità locali raccolte in 10 minuti | 6 | Dipende dal percorso; il wiki indica solo le zone |
| Minuti per run | Simulation Training 3, Boss Challenge 4, esplorazione 10 | Il gioco non fornisce i tempi |
| Minuti delle attività degli eventi | 15 per drill o per obiettivi del giorno, 5 per gli acquisti | Come sopra |

## Limiti noti

- I testi di abilità, armi, eco e set sono copiati dal wiki come testo semplice (CC BY-SA), refusi compresi: si correggono alla fonte, non qui.
- Armi ed eco sono un campione: l'elenco completo arriva con la fase 3 di D141.
- Il limite di 400 uccisioni al giorno per categoria di nemici comuni e la ricomparsa delle specialità locali non sono modellati: con le quantità della demo non vengono mai raggiunti.
- La Forgery Challenge non è modellata: nessun materiale della demo ne ha bisogno.
- La Basic Resonance Potion non cade alla fase 4, ma resta nel catalogo perché l'utente può averla nell'inventario.
