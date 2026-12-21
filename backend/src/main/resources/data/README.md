# Dati di gioco della demo

Dati raccolti il 02/10/2026. Formato descritto in `docs/03-dati-demo.md`.

## Fonti

Fonte principale: [Wuthering Waves Wiki](https://wutheringwaves.fandom.com) su Fandom, contenuti sotto licenza CC BY-SA. Nomi e immagini di Wuthering Waves appartengono a Kuro Games.

| File | Dato | Pagina del wiki | Controllo incrociato |
|---|---|---|---|
| `game-rules.json` | Ricarica e massimi di Waveplate e Waveplate Crystals | Waveplate | — |
| `game-rules.json` | Shell Credit per ogni punto EXP: personaggi 0,35, armi 0,4, eco 0,1; 2.000 per ogni accordatura di un eco | Resonator/Leveling, Weapon/Leveling, Echo/Leveling | — |
| `game-rules.json` | Livello Union minimo di ogni grado (1, 10, 20, 30, 40, 50, 60) e di ogni fase SOL3 (gli stessi, più 70 per la fase 8) e livello Union massimo (80), letti il 21/12/2026 (D145) | Resonator/Leveling (tabella "EXP Per Ascension") e Union EXP | Le stesse soglie nella tabella delle fasi SOL3 della pagina Union Level |
| `level-exp.json` | EXP necessaria per ogni livello: personaggi 1-89, armi per rarità (da 1 e 2 stelle fino al 70), eco per rarità dal livello 0, letti il 21/12/2026 (D145) | Resonator/Leveling, Weapon/Leveling, Echo/Leveling | Totali del wiki ricalcolati dai valori per livello (personaggi 2.438.000, armi da 5 stelle 2.692.400, eco da 5 stelle 142.600) |
| `materials.json` | EXP delle Resonance Potion (1.000, 3.000, 8.000, 20.000) | Pagine delle singole pozioni | Totale EXP medio della Simulation Training ricalcolato |
| `materials.json` | Le serie dei materiali di nemici e Forgery (gradi 1-4), Energy Core, Sealed Tube, Tuner e materiali dei boss settimanali, letti il 21/12/2026 (D145) | Pagine dei singoli materiali | — |
| `upgrade-costs.json` | Costi di ascensioni, abilità, bonus e armi per rarità, letti il 21/12/2026 (D145): le quantità sono uguali per tutti, cambiano solo i materiali | Moduli `Character Ascensions and Stats`, `Skill Upgrade` e `Weapon Ascensions and Stats` | — |
| `characters.json`, `weapons.json` | `materials`: quali materiali usa ogni personaggio e ogni arma, letti il 21/12/2026 (D145) | Pagine `<Personaggio>`, `<Personaggio>/Combat` e delle armi | — |
| `characters.json` | Elemento, arma, rarità, ruolo | Pagine `<Personaggio>` e `<Personaggio>/Combat` | Materiali e totali di Aalto e Danjin confermati da [SI](https://videogames.si.com/guides/wuthering-waves-aalto) e [Sportskeeda](https://www.sportskeeda.com/esports/wuthering-waves-danjin-ascension-materials) |
| `farming-rewards.json` | Ricompense medie di ogni tipo di fonte per le 8 fasi SOL3, letti il 21/12/2026 (D145) | Simulation Training (Resonance Potion, Energy Core, Shell Credit), Forgery Challenge, Bosses, Weekly Challenge, Tacet Suppression | Medie misurate dalla community; EXP totale per run ricalcolata dalle quantità |
| `farming-sources.json` | Le fonti, con il materiale o la serie che danno; tutte le altre lette il 21/12/2026 (D147) | Bosses, Forgery Challenge, pagine dei materiali | Boss di ogni materiale uguale al wiki (SHA-256) |
| `materials.json` | Tutti i materiali di personaggi e armi usciti fino al 20/12/2026, tranne Mysterious Code di Rover, letti il 21/12/2026 (D147) | Moduli `Skill Upgrade/data`, `Resonator Ascensions and Stats/data` e `Weapon Ascensions and Stats/data` | Nomi e serie uguali al wiki (SHA-256) |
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

- **La fase SOL3 segue il livello Union** scritto nel profilo; senza livello si usa la fase 4 (Union Level 30). Nel gioco alcune fasi chiedono anche una missione, che l'applicazione non può conoscere.
- **Sintesi 3 a 1:** tre materiali di un grado ne danno uno del grado successivo. Il calcolo la usa solo verso l'alto.
- **Date degli eventi:** le durate sono quelle reali (7, 39 e 44 giorni); data di inizio e ripetizione sono scelte per la demo, così c'è sempre un evento in corso o in arrivo.
- **Descrizioni degli eventi** scritte da noi, non copiate.
- **Medie con al massimo due decimali** (D98): la Premium Resonance Potion della fase 4, misurata in 1,099, è arrotondata a 1,10.

## Stime (`estimated: true` e durate)

| Dato | Valore | Perché è una stima |
|---|---|---|
| Fasi senza misure | Forgery Challenge fasi 1 e 2 (le ricompense del dominio di livello 40, misurate da giocatori alla fase 3) e 8 (come la 7); Energy Core alla fase 8 (come la 7) | Il wiki non ha run misurate: si usa la fase misurata più vicina |
| Drop dei nemici comuni in 10 minuti, uguali in tutte le fasi | 5 materiali di grado 1 e 2 di grado 2 | Il wiki non riporta le probabilità di drop |
| Specialità locali raccolte in 10 minuti | 6 | Dipende dal percorso; il wiki indica solo le zone |
| Minuti per run | Simulation Training, Forgery Challenge e Tacet Suppression 3, Boss Challenge 4, Weekly Challenge 5, esplorazione 10 | Il gioco non fornisce i tempi |
| Minuti delle attività degli eventi | 15 per drill o per obiettivi del giorno, 5 per gli acquisti | Come sopra |

## Limiti noti

- I testi di abilità, armi, eco e set sono copiati dal wiki come testo semplice (CC BY-SA), refusi compresi: si correggono alla fonte, non qui.
- Armi ed eco sono un campione: l'elenco completo arriva con la fase 3 di D141.
- Le sfide Forgery di regioni diverse danno la stessa serie: è indicata una sfida per serie.
- I boss nuovi danno le ricompense medie della Boss Challenge o della Weekly Challenge: il wiki le misura per tipo di sfida, non per boss.
- Il limite di 400 uccisioni al giorno per categoria di nemici comuni e la ricomparsa delle specialità locali non sono modellati: con le quantità della demo non vengono mai raggiunti.
- Il numero di Tuner per accordare un eco non è sul wiki: ci sono i materiali e le fonti, ma il calcolo non li conta.
- Gli stampi delle armi dati dai boss settimanali non sono modellati.
- La Tacet Suppression è una fonte sola, senza i set di eco di ogni campo.
