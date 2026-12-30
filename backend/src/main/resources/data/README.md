# Dati di gioco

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
| `characters.json` | Tutti i 61 personaggi usciti fino al 20/12/2026: elemento, arma, rarità, ruolo e materiali, letti il 22/12/2026 (D147) | Pagine `<Personaggio>` e i moduli dei costi qui sopra | Elenco, elemento, arma, rarità e materiali di ascensione di tutti confrontati con [wuthering.gg](https://wuthering.gg/characters), materiali delle abilità con [genshin-builds.com](https://genshin-builds.com/en/wuthering-waves) |
| `characters.json`, `game-rules.json` | Statistiche di base di tutti i 61 personaggi al livello 1 e crescita fino al 90, uguale per tutti, lette il 30/12/2026 (D154): dentro un grado di ascensione è una retta, quindi bastano il primo e l'ultimo livello di ogni grado | Modulo `Resonator Ascensions and Stats/data` (statistiche); tabella del gioco [RolePropertyGrowth](https://github.com/Dimbreath/WutheringData/blob/master/ConfigDB/RolePropertyGrowth.json) (crescita) | Crescita ricalcolata su tutte le 96 righe della tabella, zero differenze. 47 personaggi confrontati con [Prydwen](https://www.prydwen.gg/wuthering-waves/stats) e 7 con [wuthering.gg](https://wuthering.gg/characters). Sul wiki mancano Buling, Lucilla, Lucy e Rebecca (valori al 90 di Prydwen) e Jingran e Lily (valori al 90 di wuthering.gg): divisi per la crescita danno sempre numeri interi. Per Ciaccona il wiki dice 929, 38 e 98, ma Prydwen, Game8, GameLeap e wuthering.gg concordano su 979, 30 e 98 |
| `farming-rewards.json` | Ricompense medie di ogni tipo di fonte per le 8 fasi SOL3, letti il 21/12/2026 (D145) | Simulation Training (Resonance Potion, Energy Core, Shell Credit), Forgery Challenge, Bosses, Weekly Challenge, Tacet Suppression | Medie misurate dalla community; EXP totale per run ricalcolata dalle quantità |
| `farming-sources.json` | Le fonti, con il materiale o la serie che danno; tutte le altre lette il 21/12/2026 (D147) | Bosses, Forgery Challenge, pagine dei materiali | Boss di ogni materiale uguale al wiki (SHA-256) |
| `materials.json` | Tutti i materiali di personaggi e armi usciti fino al 20/12/2026, letti il 21/12/2026 (D147) | Moduli `Skill Upgrade/data`, `Resonator Ascensions and Stats/data` e `Weapon Ascensions and Stats/data` | Nomi e serie uguali al wiki (SHA-256) |
| `game-rules.json` | Livello massimo di ogni tipo di abilità e 4 bonus alle statistiche per personaggio (D145) | Pagine `<Personaggio>/Combat` (sezione Forte) e modulo `Skill Upgrade` | — |
| `character-skills.json` | Abilità e catena di risonanza di tutti i personaggi, lette il 21 e 22/12/2026 | Categorie `<Personaggio> Skills` e `<Personaggio> Sequence Nodes` | File identico ai testi letti dal wiki (SHA-256) |
| `sonatas.json` | I 37 set di eco con gli effetti, letti il 21/12/2026 | Pagine dei set (Sonata Effect) | Come sopra |
| `weapons.json` | Tutte le 125 armi uscite fino al 20/12/2026, con l'effetto per ogni affinamento, lette il 21 e 22/12/2026 (D147) | Pagine delle singole armi e modulo `Weapon Ascensions and Stats/data` | Testi trasferiti con impronta SHA-256; materiali e nomi degli effetti di tutte le armi confrontati con [wuthering.gg](https://wuthering.gg/weapons) |
| `weapons.json`, `game-rules.json` | ATK e statistica secondaria di tutte le 125 armi al livello 1, lette il 30/12/2026 (D156), e crescita uguale per tutte: l'ATK cresce come gli HP dei personaggi, la secondaria sale a scatti ogni 5 livelli | Tabelle del gioco [WeaponConf](https://github.com/Dimbreath/WutheringData/blob/master/ConfigDB/WeaponConf.json) e [WeaponPropertyGrowth](https://github.com/Dimbreath/WutheringData/blob/master/ConfigDB/WeaponPropertyGrowth.json), versione 3.1 (112 armi); [wuthering.gg](https://wuthering.gg/weapons) per le 13 uscite dopo | Crescita ricalcolata su tutte le 192 righe della tabella, zero differenze. Tutte le armi a 5 stelle confrontate al livello 90 con [Bloxodes](https://bloxodes.com/wiki/wuthering-waves/weapons), le altre con il modulo del wiki `Weapon Ascensions and Stats/data`. Due correzioni: per Aureate Zenith il wiki ha un'altra statistica secondaria (vale la tabella del gioco); per Thousandfold Deliverance il wiki arrotonda 16,05 a 16,1 |
| `game-rules.json` | `characterPercents`: Crit. Rate 5%, Crit. DMG 150% ed Energy Regen 100% di partenza, uguali per tutti i personaggi, lette il 30/12/2026 (D156) | Pagine del wiki [Crit. Rate](https://wutheringwaves.fandom.com/wiki/Crit._Rate), [Crit. DMG](https://wutheringwaves.fandom.com/wiki/Crit._DMG); tabelle del gioco [RoleInfo](https://github.com/Dimbreath/WutheringData/blob/master/ConfigDB/RoleInfo.json) e [BaseProperty](https://github.com/Dimbreath/WutheringData/blob/master/ConfigDB/BaseProperty.json) (tutte e tre); formula dell'ATK con l'arma nella pagina [ATK](https://wutheringwaves.fandom.com/wiki/ATK) | Uguali per tutti i personaggi giocabili della tabella 3.1; hanno altri valori solo alcune copie di prova. Per i personaggi usciti dopo si usano gli stessi |
| `echo-stats.json` | Statistiche degli eco (D156), lette il 30/12/2026: principali per costo e rarità al livello 0, crescita del 16% del valore iniziale a ogni livello, valori possibili delle 13 secondarie, una ogni 5 livelli | Tabelle del gioco [PhantomMainPropItem](https://github.com/Dimbreath/WutheringData/blob/master/ConfigDB/PhantomMainPropItem.json), PhantomMainProperty, PhantomGrowth e PhantomQuality, versione 3.1; valori delle secondarie e costo massimo 12 dal wiki, [Echo/Stats](https://wutheringwaves.fandom.com/wiki/Echo/Stats) | Principali confrontate con la tabella del wiki (88 valori): 51 uguali, gli altri diversi di pochi decimi perché il wiki arrotonda prima di moltiplicare. A 5 stelle cambiano solo DEF% (41,8) e Healing Bonus (26,4) degli eco di costo 4: vale la tabella del gioco |
| `fixed-bonuses.json` | I bonus sempre attivi, contati nelle statistiche di un personaggio completo (D156), letti il 30/12/2026: i quattro bonus alle statistiche di ogni personaggio, abilità innate e nodi della catena senza condizioni, effetti di 65 armi per affinamento, di 31 set e di 38 eco principali | Tabelle del gioco SkillTree, PhantomFetter e PhantomSkill, [versione 4.0](https://github.com/Arikatsu/WutheringWaves_Data/tree/4.0); testi di `character-skills.json`, `weapons.json`, `sonatas.json` ed `echoes.json` | Ogni numero ritrovato con uno script nella tabella del gioco o nel testo del wiki |
| `echoes.json` | Tutti i 187 eco usciti fino al 20/12/2026, con l'abilità per ogni rarità, letti il 21 e 22/12/2026 (D147) | Pagine `<Nemico>/Echo` | Come sopra; elenco, classe e costo di tutti gli eco e numeri della rarità 5 confrontati con [wuthering.gg](https://wuthering.gg/echos) |
| `events.json` | I nove eventi a tempo della versione 4.0, con date, premi e requisiti, letti il 29/12/2026 (D152) | Annunci di Kuro Games: [note della 4.0](https://wutheringwaves.kurogames.com/en/main/news/detail/6037) e [contenuti della 4.0](https://wutheringwaves.kurogames.com/en/main/news/detail/6015) | Date confrontate con [GachaFans](https://gachafans.com/wuwa/news/version-4-0-events-calendar-astrite) e [The Click GG](https://www.theclick.gg/wuthering-waves-4-0-events/) |
| `events.json` | Limite di 3 ricompense doppie al giorno | Pagina Bountiful Crescendo del wiki (edizioni passate) | Una guida della 4.0; l'annuncio ufficiale non lo riporta |
| `frontend/public/characters/*.webp` | Icone di tutti i personaggi, WebP 256×256 (una 200×200), le ultime 55 scaricate il 22/12/2026 | Immagini `Resonator_<Nome>.png` del wiki | Immagini di proprietà di Kuro Games, usate a scopo didattico non commerciale (D30) |
| `frontend/public/weapons/*.webp`, `frontend/public/materials/*.webp` | Icone di tutte le 125 armi e dei 164 materiali, WebP 96×96, scaricate il 29/12/2026 (D150) | Immagini `Weapon_<Nome>.png` e `Item_<Nome>.png` del wiki | Immagini di proprietà di Kuro Games, usate a scopo non commerciale |
| `frontend/public/skills/*.webp`, `frontend/public/chain/*.webp` | Icone delle abilità (una per id, più una per tipo di arma) e dei nodi della catena, WebP 96×96, scaricate il 30/12/2026 (D155); manca il quarto nodo di Lucilla | Immagini `Skill_<Nome>.png` e `Sequence_Node_<Nome>.png` del wiki | Immagini di proprietà di Kuro Games, usate a scopo non commerciale |
| `frontend/public/echoes/*.webp`, `frontend/public/sonatas/*.webp` | Icone dei 187 eco (WebP 128×128) e dei 37 set (96×96), scaricate il 30/12/2026 (D155) | Immagini `<Nome>_Icon.png` e `Icon_<Nome>.png` del wiki | Immagini di proprietà di Kuro Games, usate a scopo non commerciale |

## Ipotesi

- **La fase SOL3 segue il livello Union** scritto nel profilo; senza livello si usa la fase 4 (Union Level 30). Nel gioco alcune fasi chiedono anche una missione, che l'applicazione non può conoscere.
- **Sintesi 3 a 1:** tre materiali di un grado ne danno uno del grado successivo. Il calcolo la usa solo verso l'alto.
- **Ultimo giorno degli eventi:** la giornata di gioco cambia alle 04:00, quindi un evento che finisce alle 03:59 ha come ultimo giorno quello prima.
- **Sessioni degli eventi:** quante sessioni servono e quanto durano è una nostra stima; gli eventi di accesso non hanno attività, perché basta entrare nel gioco.
- **Descrizioni degli eventi** scritte da noi, non copiate.
- **Medie con al massimo due decimali** (D98): la Premium Resonance Potion della fase 4, misurata in 1,099, è arrotondata a 1,10.

- **Bonus sempre attivi** (`fixed-bonuses.json`): conta solo la parte di un effetto che vale senza fare niente. Una condizione ("dopo la Resonance Skill", "a mezz'aria", "per 15 secondi") resta un testo e non entra nei numeri. Per esempio non si contano il nodo 1 di Luuk Herssen, che vale a mezz'aria, e il nodo 3 di Phrolova, che amplifica il danno ma non cambia una statistica.
- **Set di eco:** due eco uguali contano come un pezzo solo, come nel gioco. Il bonus dell'eco principale vale solo nel primo posto, e per alcuni eco solo con certi personaggi.

## Stime (`estimated: true` e durate)

| Dato | Valore | Perché è una stima |
|---|---|---|
| Fasi senza misure | Forgery Challenge fasi 1 e 2 (le ricompense del dominio di livello 40, misurate da giocatori alla fase 3) e 8 (come la 7); Energy Core alla fase 8 (come la 7) | Il wiki non ha run misurate: si usa la fase misurata più vicina |
| Drop dei nemici comuni in 10 minuti, uguali in tutte le fasi | 5 materiali di grado 1 e 2 di grado 2 | Il wiki non riporta le probabilità di drop |
| Specialità locali raccolte in 10 minuti | 6 | Dipende dal percorso; il wiki indica solo le zone |
| Mysterious Code | 1 in 30 minuti, senza Waveplate | Si ottiene da missioni e consegne dei Casket: il tempo dipende da cosa è già stato fatto |
| Minuti per run | Simulation Training, Forgery Challenge e Tacet Suppression 3, Boss Challenge 4, Weekly Challenge 5, esplorazione 10 | Il gioco non fornisce i tempi |
| Minuti delle attività degli eventi | 15 per drill o per obiettivi del giorno, 5 per gli acquisti | Come sopra |

## Limiti noti

- I testi di abilità, armi, eco e set sono copiati dal wiki come testo semplice (CC BY-SA), refusi compresi. Si correggono qui solo gli errori dimostrati da una seconda fonte, elencati sotto.
- **Correzioni al wiki** (22/12/2026, confermate su wuthering.gg):
  - Daybreaker's Spine e Solsworn Ciphers: le due serie di materiali erano scambiate;
  - Lullaby: materiali e nome dell'effetto; Unspoken Rue: nome dell'effetto (mancavano sul wiki; confermati anche da wuwabuild.com);
  - Skull Thrasher: il nome dell'effetto era quello di un'altra arma;
  - eco Sacerdos (il valore era sotto la rarità sbagliata), Bell-Borne Geochelone (valori spostati di una rarità), Calamity Effigy (stesso valore per tutte le rarità), Thundering Mephis alla rarità 3 e Nightmare: Gulpuff (refusi). I valori delle rarità da 2 a 4 seguono la crescita comune a tutti gli eco.
- **Rover** (22/12/2026): i quattro Rover hanno lo stesso livello nel gioco (`levelGroup`).
  - Rover-Aero usa Whisperin Core per le ascensioni e Tidal Residuum per le abilità (`skillEnemySeries`), confermato da genshin-builds.com.
  - Ogni ascensione chiede 1 Mysterious Code (`bossQuantity`): il wiki mostra le quantità dei boss (46 in tutto), wuthering.gg e genshin-builds.com dicono 5.
- Dai testi dei personaggi sono tolti i segni "[sic]" del wiki. Qualche numero nei testi è diverso su wuthering.gg (per esempio la Outro Skill di Iuno, 10 o 14 secondi): resta quello del wiki, e nessun calcolo lo usa.
- **Eco senza testo dell'abilità**, perché sul wiki manca: Kronablight, La Guardia, Nightmare: Impermanence Heron, Nightmare: Lampylumen Myriad, Nightmare: Tempest Mephis, Nightmare: Thundering Mephis, Reminiscence: Kronaclaw, Sagittario, Shadow Stepper. Sacerdos e Nightmare: Feilian Beringal hanno solo la rarità 5.
- **Differenze rimaste tra le due fonti**, lasciate come sul wiki: il danno di Nightmare: Crownless e Violet-Feathered Heron, il set Midnight Veil di Impermanence Heron e qualche bonus non citato (Forbidden Bastion, Thousand-Puppet Pavilion, Twin Nova).
- Le sfide Forgery di regioni diverse danno la stessa serie: è indicata una sfida per serie.
- I boss nuovi danno le ricompense medie della Boss Challenge o della Weekly Challenge: il wiki le misura per tipo di sfida, non per boss.
- Il limite di 400 uccisioni al giorno per categoria di nemici comuni e la ricomparsa delle specialità locali non sono modellati: con le quantità della demo non vengono mai raggiunti.
- Il numero di Tuner per accordare un eco non è sul wiki: ci sono i materiali e le fonti, ma il calcolo non li conta.
- Gli stampi delle armi dati dai boss settimanali non sono modellati.
- La Tacet Suppression è una fonte sola, senza i set di eco di ogni campo.
