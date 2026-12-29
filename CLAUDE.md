# Istruzioni per Claude Code

- Rispondi in italiano. Testi dei giochi in italiano.
- I tre giochi sono separati: una modifica a uno non deve toccare le cartelle degli altri. Non creare codice condiviso.
- Niente build, bundler o dipendenze esterne: HTML, CSS e JavaScript semplici, percorsi sempre relativi.
- Il primo uso è su iPhone, a dito e in orizzontale; in verticale i giochi devono restare usabili. Devono funzionare anche su PC.

## Contraerea
- `core.js`: simulazione pura senza grafica (volo, danni per componente, missioni, difficoltà, officina).
- `scena.js`: mondo 3D (Three.js r128). `index.html`: interfaccia, comandi, audio, ciclo di gioco.
- `pianificazione.html` e `piano.js`: modalità vista dall'alto (prototipo su Londra). `piano.js` è simulazione pura e riusa `Game` di `core.js`; progressi in `contraerea3d`, campo `piano`.
- `forme.js`: geometrie calcolate (cannone, navi, monumenti, gru, rovine, alberi), fuse per materiale: `Forme.x()` restituisce `{tipo: geometria}` e `opera()`/`serie()` in `build` di `scena.js` assegnano i materiali `MO`. Le superfici devono guardare fuori (niente facce al rovescio). `ist()` divide le istanze in spicchi attorno alla postazione; quelle con `fine` spariscono quando cala la qualità.
- Niente opere alte vicino alle rotte: controlla col mirino che non coprano gli aerei.
- `resa.js`: resa finale (occlusione, raggi di sole, scia, bagliore, tono, bordi lisci); ripiega sulla resa diretta se il telefono non regge. `Scena.prepara()` carica `modelli/` (cieli `c_*`, materiali `t_*`) e va attesa prima di `new Scena`. Ogni aggiunta va in `modelli/LICENZE.txt` e in `sw.js`.
- `SKY[..].h` è l'orizzonte della foto del cielo: se cambi la foto rimisura la tinta, la usa anche la nebbia.
- Londra di notte è oscurata: la luce viene da incendi e fari, niente lampioni accesi.
- Dopo ogni modifica a `piano.js`, al volo o alle bombe: `node contraerea/test/pianificazione.js`.
- Il cannone spara salve di due colpi (`SALVA` in `core.js`); l'officina spiega ogni miglioria con i valori calcolati da `UP`: se cambi un effetto, aggiorna `cosa` e `dati`.
- Munizioni speciali (`MUN` in `core.js`): si comprano a casse, magazzino in `mun`, consumate in missione in `G.us` (nei `sosp`: `up_`, `ui_`). Il cannone regola già da solo la distanza di scoppio: la prossimità vale solo per danno e raggio (`PX`, `PR`). Dopo ogni modifica: `node contraerea/test/munizioni.js 2 2 12` (devono aiutare poco e costare più di quanto rendono).
- Partite sospese: missioni in `sosp` (inizio dell'ultima ondata raggiunta), pianificazione in `piano.part` (`stato()`/`riprendi()` di `piano.js`). `save()` di `index.html` tiene sempre il campo `piano` più recente.
- Dopo ogni modifica a missioni, danni o armi: `node contraerea/test/bilanciamento.js 0,2,4`. Chi non spara deve perdere.

## Reggi il serbatoio
- Si gioca in orizzontale (su iPhone comandi a destra); in verticale deve comunque restare usabile.
- Tutto in `index.html`; il solutore sta tra `/*CORE*/` e `/*END*/`.
- Dopo ogni modifica a materiali o livelli: `node reggi-il-serbatoio/test/bilanciamento.js`. Ogni stella e ogni strada (economica, leggera, essenziale) deve avere una struttura che la dimostra, e le strade economica e leggera devono restare diverse.
- Dopo ogni modifica al solutore o ai materiali anche: `node reggi-il-serbatoio/test/fisica.js` (sforzi contro un solutore statico indipendente, simmetria).
- Campi dei livelli: `ganci` (ancoraggi sopra il suolo), `rocce` (pareti piene), `varco` (rettangolo da lasciare libero), `osc`/`per` (quota di peso che va da un lato all’altro). Il solutore ignora varco e rocce: li fa rispettare `ostacolo()` quando si posa l’asta.
- Livelli con `linea` (binario, muro, tetto): il giocatore la copre con aste rigide, `carico()` dà le forze anche tra i nodi e nasce la flessione (`F` in `MAT`); vale solo lì. `vieta` zone chiuse, `casa` chi si protegge. I cinque materiali valgono in tutti i livelli.
- Salvataggi `v:2`: quelli senza versione perdono stelle e primati (budget rifatti) ma tengono le strutture; vale anche per le copie su file.
- In `draw` tutto ciò che non è asta sta in `fondo()` e va disegnato prima delle aste. La scheda materiali (`schede`) legge i valori da `MAT`; i consigli sono in `USO`.
- Terza stella (“ingegnosa”): 100% e almeno uno tra `save` (€), `kg`, `na` (numero di aste), vedi `traguardi()`; quelli centrati restano in `tr`. Lunghezza massima per materiale: `lm` in `MAT`. Solo l’acciaio si snerva (`y`, allungamento a rottura; `e.pl` deformazione permanente), gli altri sono fragili.
- I livelli nuovi vanno in coda a `LEVELS`: i salvataggi li riconoscono per posizione.

## Un colpo
- Cecchino chirurgico: da uno a tre bersagli precisi per missione, quasi tutti fermi, pochi colpi. Niente sparatutto né folla che corre.
- `core.js`: simulazione pura (balistica, armi, missioni). `scena.js`: mondo 3D (Three.js r128), legge soltanto. `index.html`: interfaccia, comandi, audio, salvataggi.
- `forme.js`: geometrie calcolate (facciate con vani veri, muri rotti, conci, massi, alberi, rilievo, grecata), pure e senza materiali; le facce devono guardare fuori.
- `scena.js`, materiali: `TV(texture,tinta,{zo,sp,mu,co,ma,mondo,fibra,liscia})` aggiunge sporco, colature, muschio e rompe la ripetizione. `lot()`/`pz()` raccolgono i pezzi ripetuti in istanze divise per fasce, `salda()` fonde quelli fermi. Le texture di ogni epoca vanno in `SERVE`, i suoli in `SUOLI`.
- I pezzi elencati in `FINI` stanno sullo strato 1 e non entrano nel riflesso; i raggi di `visibile` devono guardare anche lo strato 1.
- Gli ostacoli che fermano i colpi sono solo `MONDI` e `b` della missione; i sostegni disegnati in `scena.js` non devono coprire il bersaglio.
- `persone.js`: figure umane (geometria, ossa e abiti da `modelli/persone.bin`, posa calcolata sul processore; `piega()` anima la caduta). `resa.js`: resa finale (occlusione, sfocatura, bagliore, tono, colore per epoca); se il telefono non regge ripiega sulla resa diretta.
- `modelli/`: immagini e modelli con licenza libera; ogni aggiunta va in `modelli/LICENZE.txt`. `Scena.prepara(missione)` carica solo quelli dell'epoca e va attesa prima di `Scena.carica`. `sw.js` li serve dalla cache: se ne cambi uno, aumenta la versione.
- Epoca 4 (città) è di sera, con pioggia e lampioni accesi; se il bersaglio sono i lampioni (`Buio in strada`) non se ne disegnano altri. `lac()` = vernice laccata, `cono()` = luce nell'aria, `pioggia()`.
- Three.js (r128, anche in Contraerea) definisce macro come `m0`, `m1`, `r0`, `r1`, `v0`: non usarle come nomi negli shader.
- Il replay del colpo decisivo (`avviaFilm` in `index.html`, `Scena.cinema`) segue la traiettoria vera e non cambia l'esito; si salta con un tocco, si spegne in pausa (campo `film`).
- Dopo ogni modifica alla scena controlla con `Scena.visibile(i,t)` che ogni bersaglio si veda dalla postazione: solo "Tre secondi" e "L'ultimo colpo" sono coperti a tratti, di proposito.
- Dopo ogni modifica ad armi, missioni o balistica: `node un-colpo/test/missioni.js` (ogni bersaglio colpibile con l'arma consigliata senza migliorie, economia sufficiente con una stella per missione).
- Missioni nuove in coda a `LIVELLI`: i salvataggi le riconoscono per posizione.

## Regole da non rompere
- Ogni gioco ha la copia di sicurezza su file: se aggiungi un campo ai salvataggi, aggiungilo anche a `pulisci()`, che accetta solo i campi conosciuti.
- Salvataggi in localStorage: chiavi `contraerea3d`, `reggi1` e `uncolpo1`. Non rinominarle e mantieni leggibili i dati vecchi.
- L'origine github.io è condivisa con le altre app dell'account: non usare `localStorage.clear()` e non cancellare cache senza il prefisso del gioco.
- Se aggiungi un file a un gioco, aggiungilo all'elenco `FILE` del suo `sw.js` e aumenta la versione della cache.
- Il repository è pubblico: nessun dato personale.
