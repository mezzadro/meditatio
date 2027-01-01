# MEDITATIO — Context Document / Compact GDD (2D Pixel Art)

## 1. High Concept
**Meditatio** è un roguelike/roguelite d'azione/tattica in **pixel art 2D** (visuale top-down / 3/4 isometrica) in cui il giocatore interpreta un agente di una squadra di eliminazione incaricata di neutralizzare persone che stanno tentando di raggiungere l'immortalità tramite la meditazione immobile. Più a lungo un Meditante resta in stasi, più la sua "risonanza" cresce: diventa percepibile agli Immortali già esistenti e assoggetta l'ambiente circostante. Col progredire delle run emerge il twist: l'Organizzazione ai vertici è composta da Immortali che usano le squadre di eliminazione per proteggere il proprio monopolio.

## 2. Storia & Twist Narrativo
- **Premessa pubblica:** meditare immobili per giorni/settimane consente l'ascensione all'immortalità. Un'Organizzazione mondiale mantiene il segreto e invia squadre di bonifica per fermare chi medita troppo a lungo.
- **Legge della risonanza:** la meditazione prolungata aumenta la firma spirituale/psichica del soggetto, rendendolo rintracciabile da altri Immortali e ampliando il suo controllo sull'ambiente.
- **Protagonista & Twist:** il giocatore è un esecutore. All'inizio la missione appare come contenimento e sicurezza; tramite dossier recuperati, anomalie e cicli di sostituzione si scopre che i vertici sono Immortali che eliminano potenziali rivali.
- **Meta-narrazione roguelite:** la morte sostituisce l'agente, ma i dossier e i residui di risonanza restano. A metà/fine run il giocatore può deviare verso il tradimento (sospetto dell'Organizzazione e ribaltamento verso i fondatori come endgame).

## 3. Core Loop & Meccaniche Roguelike/Roguelite
- **Loop di run:** *Caccia → Infiltrazione → Soppressione (o Contagio)*.
- **Il livello come boss:** i Meditanti non si muovono né attaccano direttamente; il dominio evolve su **3 fasi** al crescere del tempo di meditazione.
- **Gradiente di prossimità per stanza:** la tematizzazione del livello resta costante, ma l'influenza del Meditante scala in base alla distanza dal nucleo:
  - *Periferia (ingresso / corridoi esterni):* massima leggibilità, palette swap minima, pattern quasi ordinari e finestre di recupero.
  - *Zona intermedia (snodi / magazzini / laboratori):* dithering direzionale verso il centro, prime sincronizzazioni forzate e coperture che iniziano a mutare.
  - *Soglia / antecamera:* perdita della funzione pratica, geometria distorta, jitter a 1 px sulle silhouette, hazards combinati e pressione sulla Risonanza.
  - *Nucleo (stanza del boss):* dominio totale; il Meditante è immobile al centro e l'arena è un sistema reattivo a fasi legato al suo respiro.
- **Rischio/Ritmo (Tempo vs. Preparazione):**
  - *Corsa veloce:* ambienti meno mutati e meno ostili, ma meno risorse e moduli.
  - *Soste / esplorazione:* più moduli e sinergie, ma escalation ambientale e rischio di allerta.
- **Paradosso dell'esecutore:** brevi momenti di immobilità possono resettare la firma, sincronizzare o neutralizzare un'aura, ma fanno salire la *propria* risonanza esponendo a sguardi/predatori. È una scelta tattica e rischiosa, non l'unica causa della risonanza.
- **Risonanza del giocatore (Resonance):** sale soprattutto agendo, non solo restando fermi. In un action-roguelike ci si ferma di rado: se contasse solo l'immobilità, la barra non sarebbe mai un rischio reale.
  - *Fonti attive (`resonanceGainSources`):*
    - **Sincronizzazione:** ogni attivazione, e quindi ogni finestra critica di 3 s, alza la barra; ripeterla a ogni respiro costa sempre di più.
    - **Contagio:** la alzano sia l'assorbimento di una connessione sia ogni uso del potere ottenuto.
    - **Stanze con `P_eff` elevato:** durante lo scontro la barra sale piano fino a un livello più alto vicino al nucleo. In periferia, nello shop e a stanza ripulita questa fonte è spenta.
    - **Streak aggressivi:** le uccisioni ravvicinate danno piccoli aumenti crescenti; rallentare interrompe la serie.
    - **Immobilità:** dopo una breve tolleranza la barra sale finché si resta fermi.
  - *Decadimento (`resonanceDecayRate`):* graduale, mai istantaneo. Riparte dopo una breve pausa dall'ultimo aumento ed è abbastanza lento perché due abusi vicini si sommino. È più rapido a stanza ripulita e nello shop.
  - *Soglie:* quattro tacche sempre visibili sulla barra dell'HUD, in percentuale del massimo. Gli effetti si sommano salendo e si ritirano uno alla volta scendendo.

    | Soglia | Audio | Rendering | Gioco |
    |---|---|---|---|
    | 40% | *lowpass* leggero sulla musica | la barra cambia colore | primo avviso, nessuna penalità |
    | 60% | *lowpass* più chiuso | *jitter* di 1 px sull'agente | il rischio diventa visibile |
    | 80% | musica ovattata, respiro in primo piano | *palette shift* verso l'accento del bioma | ultimo avviso prima dello Sguardo |
    | 100% | colpo secco dello Sguardo | lo Sguardo appare in scena | lo Sguardo aggancia e colpisce finché la barra non viene abbassata sotto 40 |

  - *Leggibilità:* il *lowpass* agisce sulla musica e non sui suoni di avviso; *jitter* e *palette shift* non coprono mai proiettili e telegraph.
  - *Bilanciamento:* un uso isolato di Sincronizzazione o Contagio si riassorbe; usarli insieme o di seguito porta allo Sguardo.
  - *Nel gioco:* valori in `resonanceGainSources` e `resonanceDecayRate`, `src/50_game.js`.
    - *Fonti:* Sincronizzazione +15/30/45, potere +25 o +30, serie di uccisioni entro 2,5 s da +1,5 a +6 l'una, immobilità 15 al secondo, nubi di spore 22 al secondo.
    - *Contagio:* assorbire una connessione porta +30 nel piano successivo e, per il resto della partita, la barra non scende più sotto 8 per ogni connessione assorbita, fino a 32: oltre, lo Sguardo non potrebbe più chiudersi.
    - *`P_eff`:* negli scontri fuori dalla periferia la barra sale di 3 al secondo fino a un livello che dipende da vicinanza al nucleo e fase, al massimo il 35%. Da sola questa fonte non chiama mai lo Sguardo.
    - *Decadimento:* 1,5 s di pausa, poi 4 al secondo in scontro e 14 a stanza ripulita. Durante lo Sguardo il calo passivo si ferma: valgono solo le azioni elencate sotto *Lo Sguardo*.
    - *Poteri:* i poteri presi dai Meditanti convivono in `acquiredPowers[]`; `activePowerIndex` indica quello in mano. Ognuno ha cariche e ricarica proprie: Radici 2 cariche, 5 s l'una; Spinta 1, 6 s; Protocollo 1, 9 s; Gelo 1, 7 s; Miraggio 1, 8 s; Gorgo 1, 9 s. Il costo in risonanza non cambia. `Q` usa quello in mano, rotella o `C` lo cambiano, i tasti da `1` a `6` usano direttamente quello in quella posizione. Valori in `PWR`, `src/50_game.js`.
    - *Lo Sguardo:* si apre a 100 e resta almeno 6 s. Si chiude solo sotto 40, e aspettare allo scoperto non abbassa la barra.
      - *Aggancio:* finché la linea tra occhio e agente è libera, l'aggancio si completa in 1,15 s. La cornice precede chi corre dritto di 0,42 s.
      - *Colpo:* ad aggancio completo la cornice si ferma per 0,42 s, poi colpisce: 1 danno a chi è dentro, nemici compresi.
      - *Sospetto:* sale mentre la linea è libera, da 2 fino a 5 al secondo più lo Sguardo dura.
      - *Squadra:* in uno scontro normale, dopo 14 s arriva un esecutore e dopo 22 s un secondo.
      - *Difesa:* dietro una copertura la risonanza cala di 14 al secondo; ogni colpo a vuoto toglie 12, ogni uccisione 6. Finché è aperto non si può stare immobili né sincronizzarsi.
      - *Suono:* un fischio sale con l'aggancio, a metà la musica si spegne, ad aggancio completo c'è un taglio di 0,12 s di silenzio totale.
      - *Immagine:* lastra di cemento con palpebre meccaniche a scatti, sagoma tagliata a 45°, pupilla a fessura che segue l'agente un pixel alla volta, rosso `#C53030` durante l'aggancio. Valori in `GAZE`, disegno in `src/62_gaze.js`.
    - *Misura (40 partite simulate per stile, livello medio raggiunto):* Sincronizzazione prudente 2,58; abuso continuo reagendo allo Sguardo 1,88, con 0,4 colpi a partita; abuso continuo ignorandolo 1,05, con 6 colpi a partita.
- **Sincronizzazione:**
  - *Stasi & Finestra Critica:* quando attivi la sincronizzazione e fermi le creature nella stanza, per circa **3 secondi** tutti i tuoi colpi sono **colpi critici**.
  - *Reset delle azioni (no proiettili):* la sincronizzazione **resetta le azioni/AI dei nemici** (telegraph, caricamenti, pattern in corso), ma **non rimuove né ferma i proiettili già attivi**, che restano in traiettoria e vanno comunque letti/evitati.
  - *Impatto sul Resonance:* resta invariato il legame con il paradosso dell'esecutore (la sincronizzazione fa salire la tua risonanza esponendo a sguardi/predatori o al Sospetto).
  - *Nel gioco:* si attiva andando immobili sul culmine del respiro, una volta per respiro. Ferma tutta la stanza per 0,8 s e ne azzera le azioni; i critici fanno danno doppio. Costa 15 di risonanza, 30 e poi 45 se ripetuta a ogni respiro di fila. L'aura di immobilità continua a catturare i proiettili che arrivano addosso. I boss non si azzerano, ma subiscono i critici. Valori in `SYNC`, `src/50_game.js`.
- **Sospetto & Tradimento:** possibilità di non interrompere un bersaglio o rubarne una frazione di connessione come potere attivo; se il Sospetto sale, la squadra di eliminazione può voltarsi contro il giocatore.
- **Endgame / Progressione:** svelata la cupola, le run si ribaltano verso le camere blindate dei fondatori immortali.

### Potenziamenti Trovabili — Moduli, Sinergie, Skin e Piedistallo
*Stato: nel gioco. Ha sostituito per intero reperti, trinket e potenziamenti del banco. Regole e tabelle in `src/56_upgrades.js`, skin e piedistallo in `src/61_skin.js`.*

- **Principio:** un modulo da solo cambia poco. Più moduli insieme cambiano il modo di giocare e l'aspetto dell'agente. Ogni piano ne offre alcuni più spesso di altri, quindi il percorso orienta la build.
- **Dove si trovano:** stanza reperto (sorvegliata, 1 a scelta su 2), stanza garantita sulla via principale (1 su 2), ricompensa di *Sopprimi* (1 su 3), banco dell'Ex Agente (a pagamento). Ogni modulo si prende una volta sola per run.
- **Tenuta:** il primo modulo preso in ogni piano dà +1 integrità massima e ne recupera 2. Compensa gli oggetti difensivi del vecchio catalogo, che non esistono più.

#### Tag
Ogni modulo ha un solo tag, riconoscibile da colore e forma, così si legge anche senza distinguere i colori.

| Tag | Riguarda | Accento | Forma | Piano d'origine | Potere rubato che vale 1 punto |
|---|---|---|---|---|---|
| *Stasi* | immobilità, Sincronizzazione | `#9CC7A8` | cerchio | Foresta | Radici |
| *Attrito* | scatto, caricatore, contatto | `#DD6B20` | tacche oblique | Base | Spinta |
| *Vetro/Scarto* | proiettili restituiti e residui | `#BFE3F0` | triangolo | Vetta | Gelo |
| *Protocollo* | Sospetto, poteri | `#2B6CB0` | quadrato | Ufficio | Protocollo |
| *Soglia* | tacche di Risonanza | `#C53030` | due barre | Deserto | Miraggio |
| *Profondità* | vicinanza al Nucleo, ambiente | `#4FD1C5` | rombo | Fondale | Gorgo |
| *Inchiostro* | silenzio, carta, Custodi | `#B79CF0` | segnalibro | Archivio | Parola |

- **Punti:** un modulo vale 1 punto del suo tag. Valgono 1 punto anche il potere rubato corrispondente e la *Cucitura* del banco, al massimo una per tag. Il Contagio avvicina quindi alle sinergie, ma resta il suo costo in Risonanza.

#### Catalogo (43 moduli: 6 per tag, 7 per Inchiostro)

| Tag | `id` | Modulo | Effetto |
|---|---|---|---|
| Stasi | `pendulum` | Pendolo fermo | finestra critica +0,5 s |
| Stasi | `tar` | Catrame nelle suole | aura di immobilità +30% |
| Stasi | `kneeler` | Inginocchiatoio | i primi 0,8 s di immobilità non alzano la Risonanza |
| Stasi | `sap` | Linfa ferma *(solo Foresta)* | la Sincronizzazione ferma la stanza per 1,2 s invece di 0,8 |
| Stasi | `windup` | Carica a molla | ogni Sincronizzazione riempie il caricatore |
| Stasi | `deadpoint` | Punto morto | la Sincronizzazione rallenta i nemici per tutta la finestra critica |
| Attrito | `grit` | Polvere di mola | lo scatto infligge 3 danni a chi attraversa |
| Attrito | `brake` | Ganascia | entro 0,6 s da uno scatto, il primo sparo fa +50% di danno |
| Attrito | `drum` | Tamburo maggiorato | +4 colpi nel caricatore |
| Attrito | `recoil` | Rinculo guidato *(solo Base)* | uccidere durante la finestra critica rimette 2 colpi nel caricatore |
| Attrito | `bearing` | Cuscinetto a sfere | lo scatto si ricarica il 25% più in fretta |
| Attrito | `flywheel` | Volano | ogni uccisione ricarica subito lo scatto e rimette 1 colpo |
| Vetro | `shard` | Scheggia | i colpi restituiti attraversano un nemico |
| Vetro | `cullet` | Cascame | i proiettili già in volo quando ti sincronizzi fanno +1 danno se li restituisci |
| Vetro | `lens` | Lente incrinata | sopra 60 di Risonanza i tuoi spari fanno +40% di danno |
| Vetro | `frostglass` | Vetro brinato *(solo Vetta)* | i colpi restituiti rallentano chi colpiscono per 2 s |
| Vetro | `prism` | Prisma | il primo colpo restituito si divide in tre; i due in più fanno metà danno |
| Vetro | `mirror` | Doppio specchio | si possono restituire anche i proiettili già rimbalzati, con +1 danno |
| Protocollo | `seal` | Ceralacca | il Sospetto cresce del 35% in meno |
| Protocollo | `carbon` | Carta carbone | il primo potere usato in ogni stanza costa metà Risonanza |
| Protocollo | `badge` | Cartellino altrui | all'ingresso i nemici attendono 0,6 s in più prima del primo attacco |
| Protocollo | `ledger` | Registro a ricalco *(solo Ufficio)* | stanza ripulita senza subire danni: Sospetto -6 |
| Protocollo | `dryseal` | Timbro a secco | i nemici fermi o storditi subiscono +30% di danno |
| Protocollo | `waiver` | Delega in bianco *(solo se si ha già un potere)* | usare un potere apre la finestra critica per 2 s |
| Soglia | `valve` | Valvola | in scontro la Risonanza cala il 50% più in fretta |
| Soglia | `notch` | Tacca limata | sopra 60 di Risonanza: velocità +12% |
| Soglia | `fuse` | Fusibile | una volta per piano, a 100 la Risonanza scende a 70 e lo Sguardo non si apre |
| Soglia | `hotplate` | Piastra rovente *(solo Deserto)* | sopra 60 di Risonanza il primo colpo del caricatore fa danno triplo |
| Soglia | `overflow` | Troppopieno | perdere integrità abbassa la Risonanza di 25 |
| Soglia | `redline` | Fondo scala | sopra 80 di Risonanza gli spari sono sempre critici |
| Profondità | `plumb` | Filo a piombo | danno +10% in zona intermedia, +20% in soglia e nel Nucleo |
| Profondità | `ballast` | Zavorra *(solo Vetta, Deserto, Fondale)* | scivolamento, calore e corrente ridotti del 40% |
| Profondità | `lantern` | Lume di scavo | la Risonanza da `P_eff` cresce alla metà |
| Profondità | `brasslung` | Polmone d'ottone *(solo Fondale)* | una volta per piano, entrando in soglia: +1 integrità |
| Profondità | `samples` | Carotaggio | dalla zona intermedia in poi, ogni stanza ripulita lascia 2 monete |
| Profondità | `sounding` | Scandaglio | +3% di danno per ogni stanza vista nel piano, fino a +30% |
| Inchiostro | `carpet` | Tappeto portatile | dopo 1,5 s senza sparare il primo sparo fa +35%; nell'Archivio il rumore cala il 60% più in fretta |
| Inchiostro | `bookmark` | Segnalibro teso | ogni quarto sparo a segno lega un nemico minore (fino a 9 punti vita, non élite, non Custode) per 1 s |
| Inchiostro | `ink` | Inchiostro denso | gli spari rallentano per 1,2 s; chi muore macchiato fa 2 danni entro 28 px |
| Inchiostro | `shade` | Ombra del Custode | una volta per stanza, la prima uccisione manda un Custode sul bersaglio più vicino: 6 danni |
| Inchiostro | `margin` | Nota a margine | spari critici contro chi è legato o stordito, e al primo sparo entro 2 s da una restituzione |
| Inchiostro | `fireproof` | Carta ignifuga | il fuoco ferisce dopo 1,2 s invece di 0,2; una volta per stanza, un colpo subìto libera 4 danni entro 44 px |
| Inchiostro | `index` | Indice sigillato | scatto nella finestra critica, una volta per finestra: -15 Risonanza, rumore a zero per 2 s, cadono i colpi nemici entro 80 px |

- **«Solo» riguarda dove si trova:** una volta preso, il modulo funziona in tutti i piani. *Zavorra* fa eccezione: agisce solo dove c'è un modificatore ambientale.

#### Rarità (`rarityWeights`)
La rarità misura quanto un modulo cambia uno scontro. Decide quanto spesso esce e quanto costa al banco. Si vede da uno, due o tre quadratini e dal nome sulle carte, al banco, nell'inventario e sul piedistallo.

| Rarità | Moduli | Prezzo | Via principale | Stanza reperto | *Sopprimi* | Banco | Modulo iniziale |
|---|---|---|---|---|---|---|---|
| Comune | 17 | 6 | 60 | 48 | 36 | 54 | 70 |
| Non comune | 17 | 8 | 32 | 38 | 42 | 34 | 30 |
| Raro | 9, uno per tag e tre per Inchiostro | 13 | 8 | 14 | 22 | 12 | 0 |

- I pesi valgono fra i moduli del tag estratto. Il peso dei rari cresce del 15% per ogni piano già passato e del 40% con *Canale riservato*.
- **Peso proprio (`w`):** a pari rarità i moduli più trasformativi escono meno: `index` 0,5, `mirror` 0,7, `redline` e `flywheel` 0,8, gli altri 1. Non c'è una quarta fascia.
- **Comuni:** `tar`, `kneeler`, `brake`, `drum`, `bearing`, `cullet`, `seal`, `carbon`, `ledger`, `valve`, `notch`, `overflow`, `ballast`, `lantern`, `samples`, `carpet`, `bookmark`.
- **Rari:** `deadpoint`, `flywheel`, `mirror`, `waiver`, `redline`, `sounding`, `margin`, `fireproof`, `index`. Tutti gli altri sono non comuni. La rarità sta nel catalogo e non si salva.

#### Riflessione dei colpi (`reflected`)
- Un proiettile cambia padrone una volta sola. Il segno `reflected` lo mette chiunque lo rimandi: immobilità, Spinta, sinergie, aura dell'esecutore, dei Meditanti e dei Saggi.
- Un colpo già rimandato dai nemici ha un anello bianco. L'immobilità lo ferma ancora, quindi resta una difesa, ma al rilascio cade a terra. Anche Spinta, *Eco ritardata* e *Secondo strato* non lo restituiscono.
- L'unica eccezione è il modulo raro *Doppio specchio*.

- **Forma conservata (`projectileShape`):** il colpo del giocatore rimandato da un nemico resta lo stesso oggetto, con tipo, raggio, critico e disegno di partenza. Cambiano padrone, rotta e danno (1). Il segno di colpo già riflesso resta.
- **Onda respinta:** è lo stesso arco, girato sulla nuova rotta, con scia Bayer nel colore del bioma e un secondo fronte punteggiato al posto dell'anello. Colpisce lungo l'arco disegnato, non in un cerchio. Torna al 60% della velocità degli altri colpi e si dissolve dopo 0,9 s (circa 90 px). Non assorbe e non trapassa più.

#### Pool per piano (`upgradePoolByFloor`)

| Piano | Stasi | Attrito | Vetro | Protocollo | Soglia | Profondità | Inchiostro |
|---|---|---|---|---|---|---|---|
| Foresta | **4** | 2 | 1 | 0 | 2 | 1 | 0 |
| Vetta Innevata | 2 | 1 | **4** | 0 | 2 | 1 | 1 |
| Deserto | 1 | 2 | 1 | 0 | **4** | 2 | 1 |
| Fondale Marino | 1 | 1 | 2 | 1 | 1 | **4** | 1 |
| Archivio Silente | 3 | 1 | 2 | 2 | 1 | 1 | **4** |
| Base Militare | 1 | **4** | 2 | 2 | 1 | 0 | 1 |
| Ufficio | 1 | 1 | 1 | **4** | 2 | 1 | 1 |
| Tre Saggi | 1 | 1 | 1 | 1 | 1 | 1 | 1 |

- **Estrazione:** si estrae prima il tag in base al peso, poi la rarità in base alla fonte, poi un modulo tra quelli disponibili e non ancora presi. Peso 0 vuol dire che il tag non esce. Se un tag è esaurito, il suo peso va agli altri.
- **Scelte vere:** le opzioni proposte insieme hanno sempre tag diversi, finché ce ne sono.
- **Spinta alla build:** dal secondo piano, se due offerte di fila non fanno avanzare nessuna sinergia iniziata, la successiva ne contiene una che lo fa.
- **Tre Saggi:** nessun modulo esclusivo e nessun banco. L'unica stanza reperto propone, se esiste, un modulo che completa una sinergia.
- **Ripetibilità:** l'estrazione usa il seme della run. Uscire e riprendere non cambia l'offerta.

#### Sinergie
Si attivano appena il requisito è soddisfatto e durano fino a fine run.

| # | Sinergia | Requisito | Effetto |
|---|---|---|---|
| 1 | **Uomo assente** *(trio)* | `tar` + `badge` + `fuse` | quando scatta il Fusibile o si chiude lo Sguardo, i nemici ti perdono per 3 s |
| 2 | **Officina chiusa** *(trio)* | `drum` + `lens` + `plumb` | l'ultimo colpo del caricatore, se critico, libera 4 schegge |
| 3 | **Eco ritardata** *(coppia)* | `pendulum` + `cullet` | alla fine della finestra critica, fino a 4 proiettili residui entro 90 px si fermano 0,5 s e ripartono verso i nemici |
| 4 | **Freno motore** *(coppia)* | `grit` + `valve` | ogni nemico attraversato con lo scatto toglie 8 di Risonanza |
| 5 | **Nulla osta** *(coppia)* | `seal` + `notch` | sopra 60 di Risonanza lo Sguardo alza il Sospetto alla metà |
| 6 | **Massima pendenza** *(coppia)* | `shard` + `plumb` | i colpi restituiti guadagnano +1 danno per ogni nemico attraversato, fino a +3, e non si fermano al primo |
| 7 | **Fermo immagine** | 3 punti Stasi | finestra critica +1 s |
| 8 | **Attrito statico** | 3 punti Attrito | nella finestra critica, attraversare un nemico ricarica subito lo scatto |
| 9 | **Secondo strato** | 3 punti Vetro | nella finestra critica, i primi 3 proiettili residui che ti sfiorano (14 px) diventano tuoi |
| 10 | **Copertura d'ufficio** | 3 punti Protocollo | una volta per stanza, un colpo subìto alza il Sospetto di 12 invece di togliere integrità |
| 11 | **Scarico a terra** | 3 punti Soglia | uscendo dall'immobilità sopra 60, spendi 20 di Risonanza e respingi nemici e proiettili entro 48 px |
| 12 | **Pressione** | 3 punti Profondità | in soglia e nel Nucleo la prima Sincronizzazione di ogni stanza non costa Risonanza |
| 13 | **Inchiostro di ritorno** | `ink` + un modulo Vetro | i colpi restituiti fanno 2 danni e rallentano entro 30 px; +1 danno sui Meditanti |
| 14 | **Voto del silenzio** | `index` + un modulo Stasi | ogni Sincronizzazione apre il silenzio dell'Indice, senza costo |
| 15 | **Carta che cova** | `fireproof` + un modulo Soglia | sopra 60 di Risonanza gli spari danno fuoco ai nemici: 3 danni in 1,5 s |
| 16 | **Fuori posto** | `bookmark` + un modulo Attrito | attraversare un nemico con lo scatto lega i nemici minori entro 50 px per 1 s |
| 17 | **Sala di lettura** | 3 punti Inchiostro | nelle stanze, dopo 2,5 s senza sparare i nemici ti perdono per 3 s; di nuovo dopo 12 s |

- **Modulo più tag (13–16):** il tag conta solo quando si possiede già il modulo della biblioteca, così chi ha un vetro qualsiasi non si vede proporre *Inchiostro di ritorno*. Gli effetti dell'Inchiostro sono in `src/58_ink.js`, i valori in `INK`.
- **Misure dell'Inchiostro (bot, non giocatori; 40–60 piani per caso):** nella Base i moduli presi da soli danno 14,7–15,6 s a stanza, i vecchi 15,1–15,5. Nell'Archivio tutti e sette insieme portano da 17,1 a 12,9 s e da 0,36 a 0,13 colpi subiti a stanza.
- **Precisazioni:** il danno triplo di *Piastra rovente* è il danno base di quel colpo, il limite di +100% vale solo per i bonus. *Polmone d'ottone* si consuma solo se manca integrità. *Eco ritardata* prende i colpi nemici ancora in volo.
- **Misure (bot, non giocatori; 120 partite per caso):** il profilo umano che sopprime arriva in media al piano 3,9, come con il vecchio catalogo. Se ruba il potere arriva al 3,0 contro il 3,6 di prima. Chi completa la run ha quasi tutte le sinergie: ogni piano dà circa 4 moduli. Con 36 moduli e le rarità, su 88 partite per caso, il piano medio è 3,45 contro 3,8 prima: la differenza rientra nell'incertezza della misura.
- **Regola dei proiettili:** la Sincronizzazione continua a non toccare i proiettili in volo. *Eco ritardata* e *Secondo strato* sono le uniche deroghe, e valgono solo con la sinergia attiva.
- **Limiti:** finestra critica mai oltre 4,5 s. Bonus al danno sommati tra loro, non moltiplicati, fino a +100% prima del critico. Nessuna sinergia abbassa la Risonanza sotto il minimo dato dal Contagio.
- **Copertura d'ufficio** non agisce se il Sospetto arriverebbe a 100: non può chiamare la squadra da sola.

#### Skin dinamica
- **Cinque zone sul rig:** maschera, spalline, cuciture, falde, traccia a terra. Ogni sinergia ne occupa una; i trio ne occupano due.
- **Colori:** *palette swap* a tabella sui quattro toni base (`#0A0A0C`, `#80767B`, `#C4C9CD`, `#F2F2F0`) più l'accento della sinergia. Al massimo due accenti insieme sul corpo; i punti sulla cintura non contano.

| # | Sinergia | Zona | Modifica | Accento |
|---|---|---|---|---|
| 1 | Uomo assente | maschera + falde | la maschera si spegne in nero, resta un contorno gesso di 1 px; falde a retino | `#C53030` |
| 2 | Officina chiusa | spalline + cuciture | spalline quadre d'acciaio, rivetti sul petto | `#DD6B20` |
| 3 | Eco ritardata | traccia | una sagoma a retino segue l'agente con 0,2 s di ritardo | `#BFE3F0` |
| 4 | Freno motore | falde | orlo bruciato e irregolare | `#DD6B20` |
| 5 | Nulla osta | maschera | barra orizzontale di censura sugli occhi | `#C53030` |
| 6 | Massima pendenza | spalline | una sola spallina, dal lato dell'arma | `#4FD1C5` |
| 7 | Fermo immagine | falde | orlo dritto, che non oscilla camminando | `#9CC7A8` |
| 8 | Attrito statico | spalline | due tacche oblique; scintille di 1 px allo scatto | `#DD6B20` |
| 9 | Secondo strato | maschera | incrinatura diagonale di 1 px | `#BFE3F0` |
| 10 | Copertura d'ufficio | cuciture | cucitura verticale ed etichetta 2×2 sul petto | `#2B6CB0` |
| 11 | Scarico a terra | cuciture | le cuciture si accendono dal basso, una per ogni tacca di Risonanza | `#C53030` |
| 12 | Pressione | traccia | tre impronte che svaniscono e ombra più larga | `#4FD1C5` |
| 13 | Inchiostro di ritorno | traccia | gocce d'inchiostro accanto alle impronte | `#B79CF0` |
| 14 | Voto del silenzio | maschera | bocca cucita con tre punti | `#B79CF0` |
| 15 | Carta che cova | spalline | fogli gesso piegati, con braci nell'accento | `#B79CF0` |
| 16 | Fuori posto | falde | un segnalibro appeso all'orlo, lontano dall'arma | `#B79CF0` |
| 17 | Sala di lettura | cuciture | dorso e righe di pagina sul petto | `#B79CF0` |

- **Priorità:** vince il numero più basso della tabella. Chi perde la zona lascia comunque un punto del suo accento sulla cintura, così nessuna sinergia diventa invisibile. A parità di sinergie il risultato è sempre lo stesso, in qualunque ordine siano state prese.
- **Convivenza:** foglia, bossolo e gli altri ricordi dei Meditanti restano sopra la skin. Nel Fondale il casco copre la maschera: l'accento passa sul bordo dell'oblò.
- **Leggibilità:** la sagoma resta di 9–11 × 20–24 px e l'area di impatto non cambia. Danno, scatto e aggancio dello Sguardo hanno la precedenza sui colori della skin. Durante gli *Zero-DB Cut* l'immagine si ferma e l'accento resta acceso.
- **Attivazione:** 0,3 s di lampo a retino nel colore della sinergia, con il suo nome in basso. Il gioco non si ferma.

#### Piedistallo di ritrovamento
Da non confondere con l'Altare di contagio, che è il Nucleo dopo la sconfitta del bersaglio.

- **Struttura:** monolite brutalista di circa 32×40 px. Blocco tagliato con uno spigolo mancante, morsa aperta in alto che regge il modulo, una fessura verticale e un cavo che entra nel pavimento. Bordi di 1 px, ombre e materiali a retino *Bayer*.
- **Ingombro:** è solido, occupa due caselle vicino al centro e ripara da spari e Sguardo come una copertura. Chi ci passa dietro resta visibile a retino.
- **Luce:** una sola, nella fessura. Prende l'accento dell'opzione che fa avanzare di più una sinergia; se nessuna lo fa, quello della prima opzione.
- **Stati:**

  | Stato | Quando | Aspetto |
  |---|---|---|
  | chiuso | stanza non ancora ripulita | morsa serrata sul modulo, luce spenta |
  | in offerta | modulo disponibile | morsa aperta, luce fissa |
  | compatibile | un'opzione completa una sinergia | la fessura si sdoppia e pulsa con il respiro |
  | svuotato | dopo il prelievo | morsa abbassata, luce spenta, cavo staccato; resta così per tutto il piano |

- **Materiali per piano:**

  | Piano | Materiale |
  |---|---|
  | Foresta | pietra tagliata, muschio nelle fessure, una radice al posto del cavo |
  | Vetta Innevata | roccia ghiacciata, morsa bloccata nel ghiaccio |
  | Deserto | blocco di sabbia compressa che si sgretola alla base |
  | Fondale Marino | paratia di relitto con rivetti e incrostazioni |
  | Base Militare | cassa tattica in acciaio, cinghie e stampigliatura |
  | Ufficio | plinto d'archivio con cassetti, uno socchiuso |
  | Tre Saggi | stele cerimoniale avorio e nero, spenta: la luce si accende solo se c'è un modulo compatibile |

#### Leggibilità e stato
- **HUD:** sotto l'arena, a destra delle barre. Una riga con le forme dei tag delle sinergie attive e un solo prossimo passo, quello più vicino (es. rombo `2/3`). Se non c'è nulla di iniziato, la riga è vuota.
- **Inventario (pausa):** moduli raggruppati per tag, sinergie attive con effetto, sinergie a un passo dal completarsi con il pezzo mancante. Le altre restano nascoste finché non si possiede almeno un loro modulo.
- **Scelta:** ogni opzione mostra tag, effetto e la sinergia che farebbe avanzare.
- **Campi in `runState`:**

  | Campo | Forma | Note |
  |---|---|---|
  | `acquiredUpgrades[]` | `{ id, floor }`, oppure `{ id: 'stitch', tag, floor }` per una Cucitura | unica fonte di verità |
  | `activeSynergies[]` | `id` in ordine di priorità | salvato, ma ricalcolato al caricamento |
  | `skinModifiers[]` | `{ zone, synergy }` | salvato, ma ricalcolato al caricamento |

- **Compatibilità:** introdotta con `SAVE_VERSION` 8, con un passo di `migrateSave` per le run in corso.
  - Diventano moduli equivalenti: `metronome` e `plugs` → `kneeler`, `sole` → `tar`, `mag` → `drum`, `wire` → `grit`, `casing` → `shard`, `mica` → `lens`, `tape` → `valve`, `fake` → `seal`. I doppioni contano una volta.
  - Ogni altro oggetto vecchio diventa 6 monete. L'integrità massima già guadagnata resta.
  - Le offerte non ancora raccolte si estraggono di nuovo dal nuovo pool.
  - Il Deposito tra una run e l'altra non cambia: *Magazziniere amico* e *Prova sottratta* si applicano ai moduli.
- **Campi nel loop JS:**
  - `upgradePoolByFloor`: `{ [level]: { weights: { tag: peso }, only: [id] } }`. Tabella fissa, letta quando si crea un'offerta o il banco; non si salva.
  - `synergyResolverState`: `{ points: { tag: n }, active: [id], next: { id, have, need } | null }`. Ricalcolato solo quando cambiano moduli o poteri, poi letto da regole, HUD, skin e piedistallo; non si salva.

### Comparsa dei Nemici (`spawnSafeRadius`)
- Nessun nemico compare a meno di 112 px dall'agente, né all'ingresso né durante le ondate, né se lo chiama un boss. Uno scatto ne copre circa 46. Se non c'è posto si usa la casella più lontana.
- Un segno a terra lo annuncia per 0,75 s (0,8 s nel Deserto). Se l'agente gli arriva entro 56 px mentre si apre, il segno si sposta altrove.
- Chi esce resta fermo e innocuo per 0,35 s, dentro un anello che si stringe. Si può già colpire.
- I fucili in orbita attorno al Meditante della Base escono sul lato opposto all'agente. Valori in `SPAWN`, `src/50_game.js`.

### Dotazioni (Requisitions): Potenziamenti Fissi
Si comprano con i residui, dal menu iniziale o direttamente dalla schermata di morte. Stanno nei meta-progressi (`META.shop`), mai nello snapshot della run. I livelli già comprati restano e `SAVE_VERSION` non cambia.

| Dotazione | Livelli | Costo | Effetto per livello |
|---|---|---|---|
| Imbottitura | 2 | 30, 80 | +1 integrità iniziale |
| Tasca interna | 2 | 20, 50 | +2 colpi nel caricatore |
| Postura | 2 | 30, 70 | aura di immobilità +12% |
| Magazziniere amico | 1 | 90 | una scelta in più fra i moduli |
| Prova sottratta | 1 | 110 | si inizia con un modulo casuale, mai raro |
| Agente di copertura | 1 | 70 | Sospetto -25% |
| Fondo spese | 3 | 15, 35, 60 | +4 monete a inizio missione |
| Mani ferme | 2 | 20, 50 | ricarica 12% più rapida |
| Suole nuove | 2 | 30, 75 | scatto pronto l'8% prima |
| Cinghia isolata | 2 | 35, 80 | poteri 15% più rapidi a ricaricarsi |
| Profilo basso | 2 | 40, 90 | aggancio dello Sguardo 12% più lento |
| Coperta di servizio | 1 | 60 | un riposo in più in ogni rifugio |
| Canale riservato | 1 | 120 | moduli rari 40% più frequenti |
| Pratica sospesa | 1 | 200 | una volta per missione si resta a 1 integrità invece di morire |

- **Costo totale:** 1.460 residui contro i 278 di prima. Nelle partite simulate un bot frettoloso ne guadagna circa 17 a partita, uno di livello umano circa 130, uno esperto circa 270.

### Shop & Economia di Piano (Ex Agente)
- **Generazione:** stanze shop opzionali agganciate come rami laterali agli anelli del grafo (con `P_eff` basso o schermato, così offrono una pausa tattica senza azzerare la contaminazione).
- **Economia (drop non garantito):** i nemici sconfitti hanno una probabilità non deterministica di droppare **monete** (es. recuperi/crediti dell'Organizzazione); nessuna garanzia di drop a ogni kill, così il budget resta un *push-your-luck*.
- **Catalogo:**
  - **Moduli (3 per piano):** estratti dal pool del piano, 6 monete se comuni, 8 se non comuni, 13 se rari.
  - **Cucitura (1 per piano, costosa):** 18 monete, aggiunge 1 punto a un tag di cui si possiede già un modulo. Serve a chiudere una sinergia quando il pezzo non esce.
  - **Servizio (1 per piano):** *Fiaschetta* (+2 integrità, 4 monete) o *Lasciapassare scaduto* (Sospetto -25, 5 monete). Consumo immediato: non sono potenziamenti e non hanno tag.
- **Stanza:** più piccola delle altre, 20×10 caselle invece di 28×12, con un corridoio corto verso ogni porta. Muri spessi in cemento, bordo di 1 px, `0117` lasciato nella cassaforma. È vuota: nessun banco, teca, cassa o copertura. C'è solo l'Ex Agente, al centro.
- **Interazione:** `E` accanto all'Ex Agente, da qualunque lato, apre il catalogo. Solo lui è solido; chi gli passa dietro resta visibile a retino. Nel resto di questo documento «banco» indica il suo catalogo.
- **Mega zaino:** l'Ex Agente porta l'inventario sulle spalle. Lo zaino è più alto di lui (46×46 px), nei grigi della palette base con ombre a retino *Bayer*; cinghie e fibbie prendono l'accento del piano. Nel ritratto del catalogo si vede per intero.
- **NPC — L'Ex Agente:** un ex membro anziano della tua stessa squadra di eliminazione vende ciò che porta nello zaino. È possibile scambiare due parole (battute brevi, secche e in tono dossier/brutalista):
  - Accenni ambigui sul tempo passato in servizio, sulle vecchie bonifiche e sul prezzo reale dell'immortalità (coerenti con il twist dei vertici immortali, senza spoilerarlo subito).
  - Reazioni contestuali in base a `suspicion`, `playerResonance` e `contagionLayers` (es. notando se hai trattenuto una connessione).
- **Coerenza visiva/audio (JS/Canvas + Web Audio):** NPC in pixel art coerente con la palette base (`#0A0A0C`, `#80767B`, `#C4C9CD`, `#F2F2F0`) più l'accento del piano; *ducking* leggero del bus di tensione durante il dialogo e *one-shot* secchi per transazioni.
- **Nel gioco:** un solo banco per piano; il livello dei Tre Saggi non ne ha. Le monete valgono solo per la run e si perdono alla sua fine. Prezzi e probabilità di drop stanno in `src/55_shop.js`. Il prezzo del servizio sale di 1 moneta per ogni piano già passato.

### Intro di Apertura (Contesto Visivo)
- **Scopo:** dare subito contesto ai nuovi giocatori, dopo il clic sulla pagina d'avvio e prima del menu, tramite una sequenza a **tavole illustrate con testo sottostante** (coerente con l'impaginazione editoriale brutalista e la pixel art `480×270` / `gl.NEAREST` del gioco).
- **Struttura (6 tavole, 1–2 righe sotto, skip istantaneo):**
  1. *La Regola:* meditare immobili a lungo apre la soglia dell'immortalità.
  2. *La Risonanza:* più la stasi dura, più la risonanza sale e piega l'ambiente rendendo il bersaglio visibile agli Immortali.
  3. *Il Luogo:* bosco, caserma o ufficio prendono il respiro di chi medita, e chi ci vive si ferma.
  4. *La Bonifica:* dove il respiro finisce, l'Organizzazione copre tutto di cemento e chiude la pratica.
  5. *L'Organizzazione:* assegna i bersagli, conta i giorni, archivia i nomi; nessuno è mai salito all'ultimo piano.
  6. *Il Tuo Ruolo:* sei un agente della squadra di eliminazione incaricato di interrompere il ciclo prima del collasso (nessuno spoiler iniziale sui vertici).
- **Varianti tra run (meta-narrazione):** al crescere di `dossierCount`, `suspicion` o `contagionLayers`, le tavole mantengono il layout ma sostituiscono una frase o un dettaglio grafico (es. timbro/nota a margine) per anticipare il monopolio degli Immortali.
- **UX & Web (JS/HTML):** avanzamento a clic/tasto, *skip* sempre attivo, *ducking* leggero dell'audio ambientale e salvataggio in `runState` / `localStorage` (`seenIntroBriefing`) per poterla rivedere da un pulsante "Dossier" senza bloccare il retry.
- **Nel gioco:** parte da sola una volta, dopo il clic sulla pagina d'avvio; *Nuovo incarico*, *Riprendi* e *Nuovo agente* non la mostrano mai. Si salta con `Esc`, con un clic su SALTA o tenendo premuto Spazio, Invio o il clic per mezzo secondo. Si rivede dalla voce *Dossier* nel menu e nella schermata di morte, che segnala quando c'è una variante non letta. `seenIntroBriefing` sta nel salvataggio permanente. Poiché sospetto e contagio si azzerano a ogni run, le varianti usano il massimo raggiunto nelle run concluse, oltre ai dossier. Prima variante: nota a margine; seconda: timbro, frase e dettaglio cambiati. Testi e soglie stanno in `src/75_intro.js`.

### Agenti — Scelta della Classe
*Stato: realizzati (`src/25_agents.js`).*

- **Flusso:** avvio → intro (la prima volta) → menu → *Nuova missione* → **scelta dell'agente** → scheda del bersaglio → Foresta. Passa di qui anche chi riprova dopo la morte: il cursore parte sull'ultimo agente inviato, basta confermare. *Continua* salta la scelta, perché l'agente è già nella run.
- **La run nasce alla conferma.** `Esc` torna al menu senza toccare la partita salvata.
- **Schermata (480×270):** tre schede 150×112 con sagoma ×3 in idle e quattro barre da cinque tacche (Mobilità, Cadenza, Portata, Rigenerazione); sotto, un riquadro 456×90 con arma, stile di gioco e tre tratti. Bordi da 1 px, ombra a dithering, palette di base.
- **Comandi:** frecce o WASD sui due assi, `Spazio`/`Invio`/tasto d'uso o clic per confermare. Con il mouse la scheda sotto il puntatore è già scelta.
- **Sblocchi:** chi è bloccato si vede come sagoma a retino, con lucchetto, requisito e avanzamento. Chi si è appena liberato porta l'etichetta *Nuovo*, e la schermata di morte lo annuncia.

| | Bonifica (`standard`) | Infiltrazione (`infiltrator`) | Soppressione (`suppressor`) |
|---|---|---|---|
| Sblocco | subito | Foresta superata, in qualunque missione | 3 livelli di Requisizioni acquistati |
| Arma | Fucile a Impulsi Sincronizzati | Doppie Lame Risonanti | Cannone a Risonanza Pesante |
| Attacco | un colpo da 1 ogni 0,17 s | tre dardi da 0,45 ogni 0,20 s, a ventaglio, circa 110 px | onda a carica: 0,72 s più 0,18 s di recupero, danno 4,2, costa 2 colpi |
| Tratto proprio | preciso a ogni distanza | lo scatto taglia per 2 danni, una volta per nemico | l'onda trapassa la fila, respinge e assorbe fino a 2 proiettili (+0,5 danni l'uno) |
| Velocità | ×1 | ×1,18 | ×0,84 |
| Attesa dello scatto | ×1 | ×0,62 | ×1,35 |
| Ricarica | ×1 | ×0,8 | ×1,25 |
| Aura di immobilità | ×1 | ×0,8 | ×1,35 |
| Finestra di Sincronizzazione | ±0,20 s | ±0,13 s | ±0,20 s |
| Colpi critici | ×2 | ×3 | ×2 |
| Risonanza | ×1 | cala ×1,25 | sale ×1,35 fuori sincronia, più 0,5 (×1,35) per ogni onda piena lanciata fuori finestra; cala ×0,8 |
| Raggio colpibile | 3,5 px | 3 px | 4,5 px |

- **Fattori, non eccezioni:** ogni numero moltiplica quello dello standard, quindi moduli, sinergie e Requisizioni pesano allo stesso modo su tutti. Il prezzo in Risonanza dei poteri resta quello mostrato, uguale per tutti.
- **Onda:** un tocco lancia comunque un'onda piccola (danno 1, un colpo). Contro un Meditante si ferma come ogni proiettile.
- **Tenuta dei Meditanti fuori rotta:** un ventaglio critico la consuma quanto un colpo critico solo.
- **Sagome:** cappotto lungo; mantella corta con visore luminoso; spallacci e piastre più larghi della testa. Stessa cella e stesso appoggio dei piedi: skin, ricordi dei Meditanti e cutscene valgono per tutti. Sul corpo largo spalline e falde escono di 1 px.
- **Stato:** `run.selectedAgentClass`; un valore assente o sconosciuto vale `standard`. In `meta`: `lastClass`, `classSeen`. Nessuna migrazione.
- **Misura (bot, 22–30 prove per caso, ±15 punti circa):** contro l'Eremita vincono 63% Bonifica, 73% Infiltrazione se combatte da vicino e 65% Soppressione (prima del ritocco qui sotto). Il bot che resta a distanza con l'Infiltratore scende al 50%.
- **Ritocco della Soppressione (bot, 80 prove per caso, ±10 punti):** contro i Meditanti scende da 62% a 29% nella Foresta, da 84% a 45% nel Deserto, da 72% a 38% nell'Ufficio. Nelle stanze normali resta al 96%. Gran parte del calo viene dalle onde respinte: prima assorbivano sé stesse e sparivano, ora tornano davvero. Da confermare giocando.

### Armi sul Corpo (`weaponAnchor`)
*Stato: realizzate (`src/26_weapon.js`). Solo disegno: danno, cadenza, traiettorie e riflessione non cambiano.*

Coordinate intere nella cella 14×22 del rig: asse `x=6`, spalle `y=8`, piedi `y=22`. Ordine: fronte / lato / schiena.

| Classe | Aggancio | `offsetIdle` | `offsetAim` | `layerOrder` in mira |
|---|---|---|---|---|
| `standard` | *grip* | 4,12 / 6,13 / 8,12, canna bassa | 5,12 / 7,12 / 11,11 | fronte e lato: torso → braccio d'appoggio → fucile → mano; schiena: braccia e fucile → torso |
| `infiltrator` | *forearm*, due lame | 2,13 + 10,13 / 7,14 + 5,14 / 10,13 + 2,13, punte in basso | 2,12 + 10,12 / 7,12 + 4,12 / 10,12 + 2,12, più 2 px verso la mira | fronte: torso → lame; lato: lama lontana → torso → lama vicina; schiena: lame → torso |
| `suppressor` | *shoulder* | 2,9 / 3,9 / 10,9, canna in alto | 2,10 / 5,10 / 10,10 | fronte e lato: torso → cannone → mano; schiena: cannone → torso |

- **Stati:** mira durante lo scontro e per 1,2 s dopo un colpo; riposo a stanza tranquilla; in meditazione l'arma va sulla schiena (dietro al torso di fronte e di lato, sopra di spalle).
- **Solidale col torso:** dondolio, inclinazione dello scatto e tremolio della Risonanza spostano corpo e arma insieme. Il rinculo arretra l'arma di 2 px (fucile) o 3 px (cannone) e la mano la segue; nel fermo immagine tutto resta fermo.
- **Rotazione:** 32 direzioni a pixel interi. La metà sinistra è lo specchio esatto della destra.
- **Braccia:** con l'arma in mano il corpo usa fotogrammi senza braccia (`free`), ridisegnate da spalla a impugnatura. Le skin delle sinergie valgono su entrambi.
- **Proiettili:** nascono dove nascevano. Il disegno parte dalla bocca dell'arma e rientra sulla linea vera in 0,1 s.
- **Debug:** `F8` → *SOCKET ARMA* mostra anchor (rosso), impugnatura (bianco), spalle e mani (blu e azzurro), bocca (oro), con ingrandimento ×3.

### Dissolvenze tra le Schermate
*Stato: realizzate (`src/76_fade.js`).*

- **Dove:** pagina d'avvio → intro → menu → scelta dell'agente → scheda del bersaglio → primo frame della run; poi arena dopo la scelta e passaggio al piano seguente.
- **Resa:** l'immagine si chiude a blocchi di 16 px che si riempiono di `#0A0A0C` per soglie Bayer, con un quadratino `#F2F2F0` al centro finché il blocco è a metà. Il cambio avviene a schermo pieno, poi i blocchi si riaprono. Nessuna sfocatura e nessuna trasparenza.
- **Durata:** 0,20 s per chiudere, 0,05 s pieno, 0,26 s per riaprire.
- **Audio:** musica, ambiente e respiro scendono insieme al 10% e risalgono con l'immagine; gli effetti restano.
- **Input:** mentre dura, clic e tasti non hanno effetto e il gioco aspetta fermo sul primo frame. `Esc` la taglia; se si apre sull'intro, salta l'intro.

### Meditazione Finale — Sblocco Garantito
- Caduto l'ultimo Saggio, il seggio si offre in tutta l'arena: scritta fissa a schermo con il tasto dell'immobilità e barra di 7 s. Vale anche dalla zona più lontana.
- Lo Sguardo e ciò che resta dello scontro (finestra critica, rallentamento, spinte, ricarica) si chiudono lì. L'immobilità è vietata solo mentre lo Sguardo è davvero aperto: nessun flag separato può sopravvivergli. Vale per tutti i boss.
- Se restano stanze o oggetti, la domanda compare lo stesso, ma dopo i 7 s parte su *Lascia*. Dalla porta parte ancora su *Resta*.
- `FINALE` in `src/57_sages.js` tiene `sagesDefeatedAt`, `meditationPromptAvailable`, `finalMeditationCompleted`: a schermo e in console dopo un salto di debug. Se il tasto è premuto per 1 s e l'agente non si ferma, la console lo segnala sempre.

### Trofei (`trophiesState`)
*Stato: realizzati (`src/78_trophies.js`).*

Trentasei trofei in tre gruppi da 12, più il Platino. Tutti si possono ottenere sullo stesso salvataggio, anche con le dotazioni al massimo e con l'aiuto attivo.

- **Fasce:** 13 Bronzo (`#B8693D`), 14 Argento (`#C4C9CD`), 9 Oro (`#E0A92E`), 1 Platino (`#BFE3F0`). La fascia si legge anche senza colore: da uno a quattro punti sotto l'icona.
- **Percorso:** sei boss dei piani (bronzo; il Bibliotecario non ha un trofeo suo), *Ancora in vita* (risparmiarne uno, bronzo), *Ordini eseguiti* (ucciderne sei in un incarico, argento), *Ordini rifiutati* (risparmiarne sei, oro), *Promosso* (argento), *Il quarto seggio* e *Uscita* (oro, segreti).
- **Contagio:** *Primo contagio* (bronzo), *Più di una voce* (3 poteri, argento), *Coro completo* (6 poteri, oro), *Cambio di pelle* (prima sinergia, bronzo), *Fuori ordinanza* (8 sinergie insieme, argento), *Guardaroba* (12 sinergie diverse, anche in incarichi diversi, argento), *Tasche piene* (20 moduli in un incarico, argento), *Andata e ritorno* (rimandare un colpo già riflesso con *Doppio specchio*, argento), *Tra colleghi* (primo acquisto, bronzo), *Firma qui* (prima dotazione, bronzo), *Magazzino vuoto* (tutte le dotazioni al massimo, oro), *Senza omissis* (12 dossier, argento).
- **Disciplina:** *A tempo* (3 respiri sincronizzati di fila, bronzo), *Mai stato qui* (chiudere lo Sguardo senza perdere integrità, argento), *Chi fissa chi* (25 s sotto lo Sguardo e poi chiuderlo, argento, segreto), *Febbre* (8 stanze liberate con risonanza a 60 o più in un incarico, argento), *Giro di ronda* (uscire da un piano senza lasciare nulla, bronzo), *Nulla da dichiarare* (sei piani così nello stesso incarico, oro), *Distanza giusta* (boss senza perdere integrità, argento), *Divisa pulita* (piano intero senza perdere integrità, oro), *Respiro intatto* (Tre Saggi senza perdere integrità, oro), *Mani in tasca* (boss senza sparare, argento, segreto), *Senza modifiche* (boss del Deserto o successivo senza moduli raccolti, argento), *Allerta rossa* (concludere con allerta 3 o più, oro).
- **Platino — *Archivio completo*:** arriva da solo con l'ultimo degli altri 36.
- **Avviso:** riquadro di 91×24 px all'estremità destra della striscia sotto l'arena, l'unico tratto che l'HUD non usa. Prima la fascia, poi il nome; 3,9 s in tutto. Due note leggere sul bus degli effetti, musica al 55% per 0,8 s. Se ne arrivano più d'uno si mettono in fila; durante cutscene e intro aspettano.
- **Schermata:** voce *TROFEI X/37* nel menu del titolo. Griglia, conteggio per gruppo e per fascia, e per ogni trofeo descrizione, progresso, data, numero dell'incarico e agente. I segreti mostrano `?` e un indizio.
- **Salvataggio:** chiave propria, `{unlockedIds, unlockedAt, progressById, platinumUnlockedAt}`, letta da `migrateSave`. *Cancella progressi* non la tocca. Un id sconosciuto resta nel salvataggio.
- **Progressi già fatti:** al titolo si accreditano i trofei che i salvataggi precedenti provano da soli (boss, finali, dossier, dotazioni), con un solo avviso.
- **Vincoli onesti:** un colpo subìto vale anche se si chiude il gioco a metà scontro. La *Copertura d'ufficio* non conta come colpo, perché non toglie integrità. Anteprima delle cutscene e salti di debug non sbloccano nulla: dopo un salto l'avviso compare con *NON SALVATO*.

## 4. Progressione dei Livelli / Boss (Natura → Controllo → Automazione)
1. **Livello 1 — La Foresta (L'Eremita):** controllo biologico e istintivo.
   - *Periferia/Fase 1:* rami mobili, fauna ostile ma leggibile.
   - *Intermedia/Fase 2:* flora in sincrono, corridoi chiusi, trappole di spore.
   - *Soglia-Nucleo/Fase 3:* ecosistema unificato, alberi sradicati come barriere/armi.
2. **Livello 2 — La Base Militare (Il Soldato):** controllo cinetico e tattico.
   - *Periferia/Fase 1:* sensori, torrette, armi nelle rastrelliere che levitano e mirano.
   - *Intermedia/Fase 2:* proiettili telecinetici, veicoli senza pilota, blackout tattici.
   - *Soglia-Nucleo/Fase 3:* bombardamento orchestrato dal respiro immobile del bersaglio.
3. **Livello 3 — L'Ufficio / Azienda di Macchinari (Il Dirigente):** controllo sistemico e industriale.
   - *Periferia/Fase 1:* dipendenti in trance con pattern rigidi, blocchi d'accesso.
   - *Intermedia/Fase 2:* stampanti, droni e bracci robotici come torrette mobili; formazioni coordinate.
   - *Soglia-Nucleo/Fase 3:* architettura riconfigurata come catena di montaggio/espulsione.

### Dopo il Boss — Piano Libero e Soglia d'Uscita
*Stato: realizzato (`src/77_extract.js`).*

- **Regola:** nessun boss chiude il piano. Dopo la scelta e la sua cutscene l'agente torna nell'arena, le porte si riaprono e può visitare le stanze rimaste, i piedistalli, l'Ex Agente, l'archivio e il rifugio.
- **Arena:** con Sopprimi o Sottrai resta spoglia e grigia, come alla fine della cutscene; con Risparmia il Meditante resta al suo posto e respira. Il boss non torna.
- **Il piano continua:** orologio della meditazione, fasi, freddo, caldo, buio e correnti valgono come prima. Esplorare dopo il boss ha lo stesso costo di esplorare prima.
- **Soglia d'uscita:** una lastra con gradini sul lato dell'arena opposto alla porta. Si attiva con USA e nella mappa il Nucleo diventa *Uscita*. Dopo l'Ufficio porta all'ascensore, da cui si può ancora tornare indietro.
- **Conferma:** compare solo se resta qualcosa. Elenca stanze mai viste, moduli e dossier lasciati; rifugio e cure solo se l'agente è ferito. La scelta iniziale è *Resta* (*Lascia* solo dopo la meditazione finale); da lì si può aprire la mappa.
- **Tre Saggi:** caduti loro, si riapre la porta d'ingresso e se ne apre una nuova. Restare immobili o uscire dalla porta nuova chiude la run, con la stessa conferma.
- **Stato:** `floorCleared` e `extractionUnlocked` nel salvataggio della run; tornano `false` al piano seguente. I salvataggi precedenti li ricevono con il valore iniziale, senza migrazione. Se la run non registra la sorte del Meditante, i due valori vengono annullati.
- **Contagio:** la Risonanza assorbita aspetta il piano successivo, anche se si esce e si riprende la partita.

### Boss Fight Aggiuntive — Meditanti Fuori Rotta (Vetta, Deserto, Fondale)
*Stato: Vetta, Deserto e Fondale realizzati, con le loro cutscene.*

Tre meditanti isolati, lontani da ogni struttura. Ognuno ha un piano proprio, con le stesse regole degli altri: tre fasi, gradiente di prossimità, bersaglio immobile nel Nucleo. Cambia una cosa sola per piano: come ci si muove, dove si può sostare, quanto si vede.

- **Posto nella run (deciso):** sono tappe obbligatorie, presenti in ogni run. *Fuori rotta* descrive i meditanti, lontani da ogni struttura, non il percorso.
  - *Ordine (deciso):* Foresta → Vetta → Deserto → Fondale → Archivio Silente → Base → Ufficio → Tre Saggi. Prima i paesaggi naturali, poi i luoghi costruiti dall'uomo. L'Ufficio resta l'ultimo prima dell'ascensore, quindi il primo finale e la discesa dai Saggi funzionano come oggi.
  - *Regole comuni ai tre boss* (`src/57_far.js`): chiedono di leggere le aperture, senza più vita né nugoli di colpi.
    - *Respiro trattenuto:* ogni 3 o 4 respiri il Meditante resta chiuso fino a tre quarti del respiro, poi si apre per il solito tempo. Lo annuncia un anello più largo con quattro fermi. I colpi sparati a memoria tornano indietro più veloci.
    - *Tenuta:* 22 punti. La consumano solo i colpi restituiti, i critici e quelli rimasti in aria durante una Sincronizzazione. Spezzata, annulla gli attacchi in preparazione e lascia il boss aperto per 1,7 s.
    - *Soglie:* al 70% e al 36% della vita il boss si chiude per 1,2 s. Una raffica non può saltare una fase.
    - *Risposta allo scatto:* un colpo annunciato nel punto di arrivo, una volta per respiro.
    - *Risposta alla stasi:* chi resta nello stesso punto per 2,3 s ne riceve uno sotto i piedi; 1,5 s dalla seconda tacca di risonanza in su.
    - *Misura (bot, non giocatori; 60 scontri per caso, prima 60 o 40):* chi gioca di fretta vince 18% sulla Vetta (prima 38%), 18% nel Deserto (58%), 38% nel Fondale (63%). Il bot esperto resta tra il 95% e il 100%.
  - *Durata:* la run passa da tre a sette piani prima dell'ascensore. Difficoltà, monete, cure e potenziamenti vanno ritarati sull'intero percorso; se risulta troppo lunga, si accorciano le stanze di ogni piano, non i boss.
  - *Misura (bot, non giocatori):* 14 run intere con il profilo prudente, tutti e sette i piani: 12 arrivano ai Saggi e li battono, in 22–25 minuti. Con l'Archivio (8 piani, 6 run): le 3 che superano la Foresta arrivano in fondo in 23–31 minuti, e l'Archivio ne occupa 2–3,5.

#### 1. Vetta Innevata — Il Meditante della Cima (`#5B7C99` + `#BFE3F0`)
- **Contesto:** ha finito la scalata e non è più sceso. Si sale verso di lui tra neve compatta e lastre di ghiaccio, sempre più estese vicino al Nucleo.
- **Ghiaccio (`surfaceFriction`):** meno presa, quindi l'agente parte e si ferma in ritardo. Sulla neve il controllo resta quello normale.
  - *Movimento:* circa 0,35 s per raggiungere la velocità piena o fermarsi (oggi circa 0,05 s).
  - *Scatto:* stessa distanza e stessa protezione, seguito da una breve scivolata.
  - *Lettura:* le lastre hanno un bordo netto e non portano mai dentro un pericolo non segnalato.
- **Bufera (`visibilityMask`):** 2 s di preavviso, 6 s di bufera, almeno 14 s di calma. Vicino all'agente si vede sempre, entro circa 90 px.
- **Nemici:** a tema gelo, con colpi o aree che rallentano: −35% di velocità per 1,5 s. Il rallentamento non si somma e non tocca lo scatto.
- **Legame con il loop:** andando immobili sul ghiaccio si scivola ancora per un massimo di 24 px. La Sincronizzazione riesce comunque, ma va preparata: chi la chiama all'ultimo può finire nella linea di tiro, con la `resonance` già salita.
- **Boss:**
  - *Fase 1:* il respiro spinge raffiche di neve in una direzione annunciata; a respiri alterni la corda si tende dal Meditante all'agente e schiocca lungo la linea.
  - *Fase 2:* al culmine una parte del pavimento gela.
  - *Fase 3:* bufera e valanghe a corsie. Due corsie sembrano libere, una si chiude a metà annuncio, l'altra resta sempre libera.
- **Potere, il Gelo:** una lastra davanti all'agente, che porta al 40% la velocità dei nemici e dei loro proiettili. I colpi dell'agente non rallentano.
- **Nel gioco:** regole e valori in `src/58_summit.js`.
  - *Ghiaccio:* circa 0,65 s per arrivare a velocità quasi piena e fino a 23 px di scivolata andando immobili. Dopo uno scatto si scivola per altri 21 px.
  - *Bufera:* solo negli scontri fuori dalla periferia. Con il boss, solo in fase 3.
  - *Nemici:* Lupo (salta in linea retta), Brina (vola e spara 3 schegge), Guglia (ferma, alterna schegge e gelo a terra), Scalatore congelato (lento e resistente). Il gelo a terra rallenta ma non toglie integrità.
  - *Boss:* vita 140. Le raffiche ci sono in fase 1 e 2; in fase 3 la prima valanga seppellisce il ghiaccio, così restano due pressioni. La corsia che si chiude tardi è sempre accanto a quella libera e lascia almeno 1,25 s.
  - *Gelo:* 1 carica, 7 s di ricarica, 25 di risonanza, lastra di 4 s.
  - *Cutscene:* realizzata, vedi la sezione Cutscene.

#### 2. Deserto — Il Meditante delle Dune (`#9C4A2F` + `#F0A04B`)
- **Contesto:** siede in mezzo al nulla, senza riparo. Stanze ampie, poche coperture, ombre corte.
- **Tempesta di sabbia (`visibilityMask`):** stessi tempi e stesse garanzie della bufera.
- **Nemici imboscati:** la sabbia si muove 0,8 s prima che escano; mai sotto i piedi dell'agente.

  | Nemico | Cosa fa | Come si risponde |
  |---|---|---|
  | Ragno | esce e salta sul punto in cui si trovava l'agente | spostarsi appena salta |
  | Scorpione | tiene la posizione e colpisce in linea con la coda | uscire dalla linea, aggirarlo |
  | Serpente | si sposta sotto la sabbia lasciando una scia | seguire la scia, colpirlo quando emerge |

- **Cammello:** cavalcatura facoltativa, circa ×1,6 di velocità nelle stanze ripulite e nelle aree aperte. In sella non si spara e non ci si sincronizza. All'inizio di uno scontro si scende da soli; il cammello si mette al riparo e non può morire.
- **Calore e risonanza (`thermalExposure`):**
  - *Al sole:* la temperatura va da 0 a 1 in circa 8 s. Più è alta, più la `resonance` sale, fino a 4 al secondo, e il decadimento si ferma.
  - *Limite:* il calore da solo porta la barra al massimo al 60%. Lo Sguardo arriva solo se il giocatore ci aggiunge le proprie azioni.
  - *All'ombra:* la temperatura scende in circa 4 s e il decadimento riprende. Sincronizzazione, poteri, serie di uccisioni e immobilità costano come sempre.
  - *Lettura:* il confine dell'ombra è netto. Le ombre si spostano con il respiro, quindi nessun punto è sicuro per sempre.
- **Boss:**
  - *Fase 1:* le ombre ruotano a ogni respiro; a respiri alterni la sabbia si apre nell'ombra in cui ci si ripara.
  - *Fase 2:* emergono i nemici imboscati, al massimo due insieme; una seconda ondata riempie i vuoti della prima.
  - *Fase 3:* tempesta e ombre ridotte, mai meno di una raggiungibile.
- **Potere, il Miraggio:** l'agente lascia sul posto la propria immagine. Nemici, Meditanti e Saggi mirano a quella; il contatto, i colpi già in volo e lo Sguardo restano per l'agente vero.
- **Nel gioco:** regole e valori in `src/59_desert.js`.
  - *Ombra:* la proietta ogni copertura, larga 30 px e lunga 54. Gira di un sedicesimo di giro a ogni espirazione, e un tratteggio mostra prima dove andrà. Rifugio e banco dell'Ex Agente sono tutti in ombra.
  - *Calore:* una linea tra le due barre dell'HUD ne mostra il livello. Al sole il decadimento rallenta con la temperatura e si ferma al massimo. Sotto lo Sguardo il calore non aggiunge nulla.
  - *Tempesta:* solo negli scontri fuori dalla periferia. Con il boss, solo in fase 3.
  - *Ragno:* segna il punto prima di saltare. *Scorpione:* ruota lentamente e le chele dimezzano i danni che arrivano di fronte. *Serpente:* sotto la sabbia non si può colpire; la Sincronizzazione lo fa uscire.
  - *Cammello:* aspetta nella prima stanza e segue l'agente di stanza in stanza. `E` per salire e scendere; si scende anche restando immobili. Non entra nel rifugio, al banco e nel Nucleo.
  - *Boss:* vita 155. I bracci di proiettili seguono la direzione delle ombre. In fase 3 la sabbia seppellisce due rocce su quattro e le ombre si accorciano del 28%.
  - *Miraggio:* 1 carica, 8 s di ricarica, 25 di risonanza, dura 4 s.
  - *Cutscene:* realizzata, vedi la sezione Cutscene.

#### 3. Fondale Marino — Il Meditante dell'Abisso (`#12405C` + `#4FD1C5`)
- **Contesto:** discesa con attrezzatura da palombaro, sopra il rig attuale. Non c'è un timer dell'ossigeno: la pressione viene dal buio, non dall'orologio.
- **Corrente:** deriva costante di circa 18 px al secondo, sempre superabile camminando. Particelle in sospensione ne mostrano la direzione, che cambia solo tra una stanza e l'altra o con il respiro del boss.
- **Profondità (`depthFactor`, da 0 a 1):** cresce dall'ingresso al Nucleo e decide buio e fauna.

  | Fascia | Luce | Fauna |
  |---|---|---|
  | Superficie, 0–0,35 | piena | banchi di pesci, schemi semplici |
  | Intermedia, 0,35–0,7 | bordi in ombra | predatori che caricano in linea |
  | Abisso, 0,7–1 | solo vicino all'agente | creature abissali, riconoscibili dai propri lumi |

- **Torcia (`torchActive`):** si accende e si spegne dalla fascia intermedia in giù, con un tasto rimappabile.
  - *Accesa:* un cono nella direzione di mira mostra stanza, coperture e nemici.
  - *Prezzo:* è una firma. Le creature abissali puntano la luce; spegnendola perdono il bersaglio dopo circa 1,5 s. Nessuna batteria: un solo compromesso, facile da capire.
- **Boss:**
  - *Fase 1:* il respiro inverte la corrente. Risacca: a respiri alterni le bolle rimaste in acqua si fermano e tornano dal Meditante; in fase 3 a ogni respiro.
  - *Fase 2:* le luci della stanza si spengono a turno.
  - *Fase 3:* buio quasi totale. Gli attacchi si leggono dai lumi anche a torcia spenta.
- **Potere, il Gorgo:** un vortice nel punto mirato attira i nemici e inghiotte i loro proiettili. Nemici fissi, Meditanti e colpi dell'agente non ne risentono.
- **Nel gioco:** regole e valori in `src/59_deep.js`.
  - *Corrente:* una direzione per stanza, 18 px al secondo; non agisce durante lo scatto, nel rifugio e al banco. Nel Nucleo il Meditante attira e respinge l'acqua a ogni respiro, fino a 28 px al secondo; in fase 3 scende a 16.
  - *Buio:* cerchio visibile di 128 px nella fascia intermedia e di 60 nell'abisso. Restano sempre in vista proiettili, segni a terra, porte aperte, anello del boss, lumi e occhi dei nemici.
  - *Torcia:* tasto `T` o `L3`, cono di 235 px. A torcia spenta anche la vampata dello sparo tradisce la posizione, al massimo una volta ogni 0,9 s. Un anello grigio mostra dove le creature credono che sia l'agente.
  - *Superficie:* Pesce (gira in banco; quando uno punta, gli altri lo seguono), Medusa (lenta, anello di bolle).
  - *Intermedia:* Luccio (carica in linea retta, si stordisce contro le coperture), Medusa.
  - *Abisso:* Pescatrice (ventaglio di bolle), Sifonoforo (fermo, raffica in linea). Mirano alla luce; i loro lumi vanno e vengono, ma restano accesi quando stanno per colpire.
  - *Boss:* vita 165. In fase 2 si spegne una lampada su quattro a turno, annunciata dal suo sfarfallio, e una Pescatrice esce dal quadrante buio.
  - *Gorgo:* 1 carica, 9 s di ricarica, 25 di risonanza, dura 2,5 s, raggio 66 px.
  - *Misura (bot, non giocatori):* piano superato 24 volte su 30 con la torcia sempre accesa, 28 su 30 sempre spenta, 0 su 10 senza mai fermarsi. Il bot non soffre il buio: misura solo il prezzo della luce.
  - *Cutscene:* realizzata, vedi la sezione Cutscene.

#### 4. Archivio Silente — Il Meditante Bibliotecario (`#4A3A6B` + `#B79CF0`)
*Stato: realizzato, in `src/59_archive.js`; cutscene in `src/87_cut_archive.js`. Quinto piano, subito prima della Base Militare.*

- **Contesto:** ha letto tutto e da 62 giorni non apre bocca. Il piano punisce il rumore, non la lentezza.
- **Silenzio (`noiseMeter`, costanti `NOISE`):** soglia 100, 70 nella terza fase del boss.

  | Aumenta | | Cala, al secondo | |
  |---|---|---|---|
  | colpo `standard` / `infiltrator` / `suppressor` | 2,2 / 1,4 / 8 | immobile | 20 |
  | scatto | 6 | passo lento | 14 |
  | esplosione | 8 | passo normale | 7 |
  | rimbalzo | 2 | sopra un tappeto, in più | 16 |

  - Il calo riparte 0,4 s dopo l'ultimo rumore. Il colpo del `suppressor` si riduce se l'onda non è carica.
  - *Dove si legge:* una linea di 2 px nell'HUD e un anello attorno all'agente. Nessun grafico in più.
- **Custodi:** a soglia piena ne arriva uno, annunciato per 1,1 s e mai entro `spawnSafeRadius`. Al massimo due insieme, uno solo nella terza fase del boss; tra un arrivo e l'altro passano 7 s. Lenti, 24 punti vita, tolgono 2 punti; il secondo punto non uccide mai da solo. Se ce ne sono già abbastanza accelerano per 2,5 s. Se ne vanno dopo 5 s di quiete o a stanza finita, e non tengono chiusa la stanza.
- **Nemici:** stormi di libri; macchie d'inchiostro, che restituiscono il colpo con la forma e il raggio originali (un'onda resta un'onda) e morendo si dividono in due; segnalibri, che legano l'agente a un cerchio finché non scatta, abbattono il segnalibro o passa il tempo.
- **Carta e fuoco (`FIRE`):** lampade colpite e parola `FUOCO` accendono i fogli; il fuoco passa ai fogli e agli scaffali vicini, poi resta cenere. `GELO` lo spegne. Brucia chi ci resta più di 0,2 s.
- **Boss, 205 punti vita:** le fasi seguono solo la vita, così si giocano sempre tutte e tre.
  1. *Scaffali* che scorrono su sei corsie (avviso 1,1 s), *Pagine taglienti* in tre ventagli, *Parola scritta* con 1 s di anticipo (da `FUOCO` si esce, in `GELO` si sta fermi), *Silenzio assoluto* (2,4 s: il rumore vale 2,5 volte e anche camminare svelti conta).
  2. *Libro gigante:* una pagina ogni 2 respiri, nell'ordine Foresta, Vetta, Deserto, Fondale, ognuna con la sua arena e il suo attacco.
  3. *L'Indice Vuoto:* dopo 1,6 s di avviso gli scaffali crollano e resta una pedana di 16×9 caselle. Otto pagine in orbita, parole in coppia a 0,75 s, soglia del rumore a 70. Il colpo finale è uno *Zero-DB Cut* che toglie Custodi, parole, orbite e fuoco insieme.
- **Dopo:** il piano resta aperto e si esce a mano verso la Base. *Sottrai* dà `word` (*Parola*): scrive `FUOCO`, poi `GELO`, nel punto mirato; 25 risonanza, 2 cariche.
- **Tre Saggi:** risparmiato, zittisce tutti e tre per un respiro e cancella i loro attacchi annunciati. Ucciso, lascia ai Saggi la coppia `FUOCO` e `GELO`.
- **Salvataggio:** `SAVE_VERSION` 10: campo `ribbon` nella run e `meta.best` spostato di uno dalla Base in poi. Una run già arrivata alla Base o oltre resta dov'è e non incontra il Bibliotecario.
- **Misure (bot, non giocatori):** 40 scontri per agente, vinti 95% `standard`, 100% `infiltrator`, 85% `suppressor`, in 48, 32 e 50 s. Nelle stanze 75–85% dei piani finiti. Nella Base lo stesso bot vince 92% e 78%.

#### Regole comuni e integrazione tecnica (JS/Canvas + Web Audio)
- **Leggibilità:** neve, sabbia e buio stanno sotto proiettili, telegraph e HUD, che restano sempre visibili. Le scene più fitte non superano due pressioni ambientali insieme.
- **Rendering:** `480×270`, *integer scaling* e *Bayer dithering* a livelli; nessun *blur*. Il gioco oggi disegna solo in Canvas 2D: la maschera si può fare con i retini già in uso e WebGL non è necessario.
- **Audio:** vento, sabbia e acqua sul bus ambientale. Per ora il fondale ha solo un rumore d'acqua basso; un eventuale effetto ovattato non userà il *lowpass* della musica, che segnala già le soglie di `resonance`. I suoni di avviso restano puliti.
- **Parametri del piano:** letti dal loop a ogni passo. Negli altri piani valgono i valori neutri, quindi nulla cambia.

  | Parametro | Neutro | Da dove viene | Si salva? |
  |---|---|---|---|
  | `surfaceFriction` | 1 | tipo di suolo sotto l'agente | no |
  | `visibilityMask` | 0 | orologio del piano, profondità, torcia | no |
  | `thermalExposure` | 0 | tempo al sole, meno tempo all'ombra | sì |
  | `depthFactor` | 0 | distanza della stanza dal Nucleo | no |
  | `torchActive` | `false` | scelta del giocatore | sì |

- **Salvataggio:** in `run.floor` bastano `thermalExposure`, `torchActive` e `mounted` (in sella o no), campi nuovi con un valore predefinito. Ci sono tutti e tre.
  - *Piani:* `run.level` resta l'identificativo del piano. Foresta, Base, Ufficio e Saggi tengono 0, 1, 2 e 3; Vetta, Deserto, Fondale e Archivio prendono 4, 5, 6 e 7. L'ordine sta in una tabella a parte, così le run già salvate restano valide.
  - *Record:* `meta.best` conta i piani superati e cambia scala a ogni piano aggiunto: `SAVE_VERSION` 5 per la Vetta, 6 per il Deserto, 7 per il Fondale e 10 per l'Archivio, ognuno con il suo passo di `migrateSave`.
  - *Nel gioco:* l'ordine è `ORDER` in `src/00_core.js`, la difficoltà delle stanze `HARD` in `src/40_level.js`.
- **Da decidere:** niente in sospeso per i tre piani.

### Endgame — I Tre Saggi (Boss Finale) (`#E2C799` su `#0A0A0C`)
*Stato: realizzato. I valori in uso sono in «Nel gioco», in fondo alla sezione.*

- **Premessa & twist:** i Tre Saggi sono i vertici immortali dell'Organizzazione, i «fondatori» citati nel resto del documento. Sono immortali da troppo tempo: presi uno per uno sono più deboli di chi medita oggi, e in tre le loro risonanze si disturbano a vicenda. Per questo danno la caccia a ogni potenziale nuovo immortale: il monopolio regge solo se nessuno arriva alla soglia.
- **Livello di accesso (la vera prova):** nettamente più ostico di Foresta, Base Militare e Ufficio.
  - *Densità:* più nemici per stanza e più ondate che nell'Ufficio, senza periferia: si parte già dalla pressione della zona intermedia o della soglia.
  - *Pressione ambientale:* coperture che si spostano a ogni respiro e `P_eff` alto in tutte le stanze di scontro.
  - *Agenti d'élite:* molti usano poteri meditativi, uno solo per agente e sempre annunciato. Al massimo due élite attivi insieme, perché la stanza resti leggibile.

    | Potere | Cosa fa | Come si risponde |
    |---|---|---|
    | Sincronizzazione | sul culmine del respiro azzera la ricarica dei compagni, che agiscono insieme | eliminarlo o interromperlo prima del culmine |
    | Proiettili alterati | i colpi si fermano a mezz'aria e ripartono verso l'agente | non sostare sulla traiettoria, usare lo scatto alla ripartenza |
    | Lettura di linea | aggancia la linea di tiro e anticipa chi corre dritto | spezzare la linea con una copertura o cambiare direzione |

  - *Recupero:* scarso e a scelta. Nessun banco dell'Ex Agente; un rifugio, se raggiunto, cura solo in parte.
- **Arena:** la stanza più ampia del gioco, 896×464 pixel contro i 480×240 di tutte le altre. La vista resta `480×270`: la telecamera segue l'agente con un leggero anticipo verso il mirino, si ferma ai bordi e si muove solo di pixel interi, quindi vale l'*integer scaling* di sempre. Un Saggio fuori vista è segnalato da una freccia sul bordo, che lampeggia quando agisce.
- **I tre Saggi:** seduti, scorrono lenti su un'ellisse attorno al centro. Un potere ciascuno.

  | Saggio | Potere | Cosa fa | Come si risponde |
  |---|---|---|---|
  | Archivio | controllo spaziale | alza barriere attorno all'agente, sempre con almeno un lato aperto, che feriscono e fermano i suoi colpi; poi un reticolo di proiettili | uscire dal lato aperto durante l'avviso, passare tra le file o scattare |
  | Protocollo | pressione cinetica | una linea segue l'agente, si ferma, poi parte una raffica veloce. Contro una copertura la scuote, spinge via chi vi è appoggiato e al quarto colpo la apre per 14 s | lasciare la linea quando si ferma; chi è immobile non viene spinto |
  | Soglia | deriva di risonanza | anelli lenti: chi ne è investito rallenta e sale di Risonanza, senza perdere integrità | mettere una copertura in mezzo o attraversarli con lo scatto |

- **Assorbimento & cura:** quando un Saggio cade, il superstite più ferito prende i suoi poteri e recupera il 30% della vita massima. L'ultimo ha tutti e tre i poteri. Il passaggio si vede (scia di luce, nome del potere sul Saggio) e si sente.
- **Interferenza:** con meno Saggi le risonanze si disturbano meno. Chi resta agisce più spesso e con colpi più veloci, e la sua presenza tiene più alta la Risonanza dell'agente.

  | Saggi vivi | Interferenza | Atti per respiro | Velocità dei colpi | La Risonanza sale da sola fino a |
  |---|---|---|---|---|
  | 3 | 1 | 1 | base | 12 |
  | 2 | 0,5 | 2 | +12% | 26 |
  | 1 | 0 | 2 o 3, alternati | +25% | 38 |

  La sola presenza resta sotto la prima soglia (40) e non chiama lo Sguardo. Gli anelli della Soglia sì, se non si evitano.
- **Scelte di run:** ogni Meditante incontrato pesa sull'ultimo scontro, da una parte o dall'altra.
  - *Risparmiati:* appaiono a turno accanto al Saggio più vicino, in bianco e con un suono di campana, lo colpiscono con il proprio potere e se ne vanno. Non feriscono mai l'agente.
  - *Uccisi:* cedono una frazione del loro potere ai Saggi, nel colore del bioma d'origine. Passa anch'essa a chi assorbe.
  - *Sottrai conta come ucciso:* dopo Sottrai il Meditante si dissolve. L'agente ha il potere, i Saggi ne hanno una parte.

  | Meditante | Risparmiato: contro i Saggi | Ucciso: contro l'agente |
  |---|---|---|
  | Eremita | radici: il Saggio resta fermo e aperto per 2,2 s | fila di cinque radici |
  | Cima | gelo: fermo e aperto per 3 s | chiazza di gelo che rallenta |
  | Dune | un miraggio attira la mira | tre getti di sabbia in fila |
  | Abisso | l'acqua porta via i proiettili vicini | quattro colonne di bolle attorno all'agente |
  | Soldato | ventaglio di cinque colpi | cinque colpi che si fermano e ripartono |
  | Dirigente | il Saggio salta due respiri | due timbri a terra |

- **Difficoltà:** viene da come si arriva e da chi si è lasciato indietro. Nessun colpo toglie più di un punto e non c'è limite di tempo. Chi arriva integro deve trovare lo scontro abbordabile.
- **Regole di attrito:**
  - All'ingresso dell'arena nessun ripristino: integrità, caricatore, cariche e ricariche dei poteri, `resonance` e `suspicion` restano quelli dell'ultima stanza.
  - Uniche eccezioni: gli effetti espliciti di *Soppressione* o *Contagio*, mostrati a schermo quando si applicano.
  - I Saggi non si adattano all'usura: non diventano più deboli se l'agente è ferito, né più forti se è integro.
  - Uscire e riprendere riporta alla porta dell'arena con la stessa usura, mai con più risorse.
- **Regia visiva e sonora:** due linguaggi che si contrastano.
  - *I Saggi, istituzione:* simmetria, moto lento e regolare, avorio su nero, testi da protocollo. *Hum* continuo a bassa frequenza e *Zero-DB Cut* cerimoniali, uno per ogni cambio di fase.
  - *L'agente, frammentazione:* i poteri rubati portano nell'arena frammenti di colore e di suono del bioma d'origine (Foresta, Base, Ufficio), brevi e fuori simmetria. Chi non ha rubato nulla affronta un'arena quasi muta.
  - *Leggibilità:* *hum* e tagli non coprono mai i suoni di avviso; i frammenti di colore non coprono proiettili e telegraph.
- **Integrazione tecnica (JS/Canvas + Web Audio):**
  - Campi salvati in `runState`:
    - `sparedBossIds[]`, `killedBossIds[]`: chi è stato risparmiato e chi ucciso, in ordine. Un nome sta in una sola lista. Sostituiscono il contatore `spared`.
    - `sagesEncounterState`: `{ phase: 'sealed' | 'protocol' | 'open' | 'last' | 'done', hp: [n, n, n] }`. Alla ripresa torna a `sealed`, con i tre Saggi a vita piena.
    - `preBossAttritionSnapshot`: `{ hp, ammo, resonance, suspicion, powers: [{ id, ch, cd }] }`. Si scrive una sola volta, varcando la porta dell'arena, e si rilegge solo alla ripresa. Non serve a regolare la difficoltà.
  - Campi nel loop, mai salvati, ricavati alla porta dell'arena:
    - `sagesAliveCount` (3 → 0) e `interferenceFactor` = (vivi − 1) / 2: si aggiornano a ogni caduta e decidono cadenza, velocità e pressione sulla Risonanza.
    - `inheritedPowersBySide`: `{ sages: killedBossIds, player: sparedBossIds }`: chi interviene per chi.
  - `SAVE_VERSION` 9. Le run precedenti conservavano solo il numero dei risparmiati: chi è stato sottratto si riconosce da poteri e ricordi, gli altri si assegnano lungo il percorso, prima gli uccisi. I totali sono esatti, i nomi possono non esserlo.
- **Nel gioco (realizzato):**
  - *Livello:* quattro stanze di scontro, una stanza reperto (sorvegliata) e un rifugio, tutte alla pressione della soglia. Ogni stanza ha due ondate, tre nel 35% dei casi. La prima ondata porta un élite, le successive due.
  - *Adepto (sincronizzazione):* inspira un respiro sì e uno no. Al culmine i compagni agiscono di nuovo insieme dopo 0,55 s e i custodi caricano per 1,2 s. Lo interrompono 4 danni durante l'inspirazione, uno stordimento o una Sincronizzazione del giocatore.
  - *Deviatore (proiettili alterati):* ventaglio di 5 colpi al culmine, fermi 0,5 s a mezz'aria, poi diretti verso l'agente.
  - *Lettore (lettura di linea):* linea tratteggiata per 1,15 s, poi ferma per 0,4 s, poi un colpo rapido lungo la linea. Mira dove l'agente sta andando.
  - *Annuncio:* al primo incontro di ogni piano una scritta dà nome e risposta; una targhetta sopra la testa distingue i tre élite.
  - *Recupero:* un solo uso del rifugio; niente medicazione garantita dopo gli scontri (32% di probabilità).
  - *Arena:* 3 s sigillata, con i Meditanti dei due schieramenti a schermo; poi *Protocollo I*, *II* e *III* con tre, due e un Saggio. Vita 108 ciascuno.
  - *Interventi:* con sei risparmiati uno ogni 2 respiri, con uno solo ogni 6; ognuno toglie 9 punti vita. I poteri ceduti occupano un turno a testa in un giro di 6 respiri, che scende a 5 e poi a 4 quando cadono i Saggi.
  - *Regia:* il *hum* suona solo nell'arena e tace in pausa; lo *Zero-DB Cut* dura 0,4 s a ogni cambio di fase e ferma anche l'azione.
  - *Ripresa:* se i Saggi sono già caduti, la run riprende dal trono, o dalla stanza in cui l'agente era tornato.
  - *Misure (bot prudente, non giocatori; 21 moduli, ingresso con 5 punti su 12, 48 scontri per caso):* vince il 62% con sei uccisi e il 96% con sei risparmiati. Con 12 moduli e 6 punti su 11 (32 scontri): 44% con sei uccisi, 72% con tre e tre. Lo scontro dura circa 100 s. La Risonanza media passa da 13 con tre Saggi a 28 con due e 46 con uno.
  - *Discesa (deciso: si mantiene):* scendendo al quarto livello si recuperano 2 punti di integrità, il caricatore torna pieno e la risonanza riparte dal minimo della run.

### Cutscene Pre- e Post-Boss (Direzione Pixel Art 2D, Zero Dialoghi Superflui)
Tutte le cutscene rispettano l'estetica brutalista/editoriale: **poche battute o solo testi diegetici/dossier**, framing rigidi da 1 px, contrasto netto, palette shift verso il colore d'accento del bioma e transizioni basate sul "respiro" immobile del bersaglio. Durata breve (8–15 secondi) per non spezzare il ritmo roguelite.

#### 1. La Foresta — L'Eremita (`#3D5A45` + `#D99B26`)
- **Pre-Boss ("Radici in Apnea"):** la camera scorre dal corridoio di tronchi sradicati verso una radura perfettamente circolare. Al centro, l'Eremita è seduto a terra, coperto di muschio e corteccia, gli occhi chiusi. La pioggia si ferma a mezz'aria in sincrono col suo respiro. Un cervo e decine di insetti ruotano la testa di scatto verso l'ingresso. Dithering ocra pesante lungo i bordi; l'HUD stampa una sola riga fredda: `SOGGETTO 01 — STATO: RADICAMENTO CRITICO`.
- **Post-Boss ("Scomparsa del Bosco"):** l'Eremita non cade di lato ma si dissolve letteralmente in spore ocra `#D99B26` che risucchiano il verde dalla mappa, lasciando la stanza spoglia e grigia (`#80767B`). Le radici si ritirano nel terreno con un rumore sordo. *Bivio visivo:* se il giocatore sceglie di assorbire la connessione, una singola foglia verde si attacca al colletto del trench dell'agente; se sopprime il bersaglio, un drone dell'Organizzazione cala dall'alto per sigillare il suolo in cemento.
- **Nel gioco (Foresta realizzata):**
  - *Ordine:* connessione spezzata → scelta → cutscene. L'Eremita si dissolve solo con Sopprimi o Sottrai.
  - *Risparmia:* l'Eremita richiude gli occhi, il respiro riprende, la pioggia ricomincia a cadere e il cervo torna a brucare.
  - *Attesa:* entrati nella stanza, 2 s di nero con il solo respiro dell'Eremita, poi l'immagine riaffiora in dithering (1 s dalla seconda visione).
  - *Durata:* pre-boss 2 s di nero + 3 respiri (11,6–14 s), post-boss 8 s; dalla seconda visione 5 s e 4 s. Tenere premuto il tasto USA salta la scena.

#### 2. La Base Militare — Il Soldato (`#2F855A` + `#DD6B20`)
- **Pre-Boss ("Balistica Silenziosa"):** l'agente varca la porta blindata del bunker. Tutte le luci si spengono di colpo; resta solo il verde notturno `#2F855A` dei visori e dei radar. Al centro della stanza vuota, il Soldato è in posizione di loto su una cassa di munizioni. Intorno a lui, decine di fucili, granate e bossoli levitano immobili formando anelli concentrici perfettamente geometrici. Un unico click metallico: tutte le canne puntano simultaneamente verso il giocatore, accendendo traccianti arancioni `#DD6B20`. Testo diegetico: `SOGGETTO 02 — CONTROLLO CINETICO TOTALE`.
- **Post-Boss ("Caduta Libera"):** l'ultima raffica si spezza a metà corsa; l'intero arsenale sospeso cade all'unisono sul pavimento di acciaio `#C4C9CD` con uno *screen-shake* secco di 2 px e un boato metallico. Il radar al centro smette di ruotare e si ferma sul profilo del Soldato immobile. *Bivio visivo:* se il giocatore assorbe la risonanza, un singolo bossolo vuoto resta sospeso a mezz'aria dietro la sua spalla; se sopprime, il sistema di sicurezza automatico avvia la procedura di sterilizzazione della stanza con un timbro rosso su schermo.
- **Nel gioco (Base realizzata):**
  - *Ordine:* nero con il solo respiro → corridoio illuminato, stanza al buio → le luci saltano → visione notturna → silenzio → click. Dopo il boss: connessione spezzata → scelta → cutscene.
  - *Raffica:* i proiettili si bloccano a metà corsa all'inizio della cutscene post-boss; con Sopprimi e Sottrai l'arsenale cade all'unisono.
  - *Risparmia:* le armi voltano le canne verso l'esterno e si posano a terra piano, il Soldato richiude gli occhi, respiro e radar riprendono.
  - *Timbro:* `STERILIZZATO`. Il bossolo di Sottrai resta sospeso dietro la spalla per tutta la partita.
  - *Durata e salto:* come nella Foresta.

#### 3. L'Ufficio / Azienda di Macchinari — Il Dirigente (`#2B6CB0` + `#C53030`)
- **Pre-Boss ("Turno Straordinario"):** le porte dell'ascensore/corridoio si aprono su un open space infinito e simmetrico, illuminato dal blu fluorescente `#2B6CB0`. Decine di dipendenti in trance battono sulla tastiera esattamente nello stesso istante (animazione a *step* identica per tutti). Al centro, su una scrivania rialzata come un altare, il Dirigente medita circondato da bracci robotici e stampanti industriali che vomitano fogli di dossier senza sosta. Un allarme silenzioso vira gli schermi al rosso timbro `#C53030`. Testo diegetico: `SOGGETTO 03 — AUTOMAZIONE COMPLETA`.
- **Post-Boss ("Fine Turno"):** le macchine si bloccano di colpo a metà movimento; i dipendenti crollano sincroni sulle scrivanie o si risvegliano fissando il vuoto, mentre centinaia di fogli bianchi `#F2F2F0` piovono lentamente sullo schermo oscurando la palette. *Twist visivo:* l'ultimo foglio stampato cade ai piedi dell'agente e mostra in pixel art nitida il **logo dei fondatori immortali dell'Organizzazione** con una dicitura rossa: `ELIMINAZIONE APPROVATA — PROSSIMO BERSAGLIO: AGENTE`. È il gancio visivo che prepara il ribaltamento verso l'endgame.
- **Nel gioco (Ufficio realizzato):**
  - *Ordine:* nero con il solo respiro → ascensore che sale al piano 40 → open space blu → silenzio → un solo tasto, schermi rossi e tutti gli sguardi sull'agente. Dopo il boss: connessione spezzata → scelta → cutscene.
  - *Foglio:* logo dei fondatori e `ELIMINAZIONE APPROVATA — PROSSIMO BERSAGLIO: AGENTE` compaiono con tutte e tre le scelte.
  - *Sopprimi:* i dipendenti crollano sulle scrivanie e sul foglio viene timbrato il numero dell'agente.
  - *Sottrai:* i dipendenti crollano; l'agente strappa l'angolo del foglio e lo tiene in tasca per tutta la partita.
  - *Risparmia:* i dipendenti si risvegliano e fissano il vuoto; la casella del timbro resta vuota e il respiro riprende.
  - *Durata e salto:* pre-boss come nella Foresta; post-boss 11 secondi, 5,5 dalla seconda visione.

#### 4. Vetta Innevata — Il Meditante della Cima (`#5B7C99` + `#BFE3F0`)
- **Pre-Boss ("Cordata"):** l'agente segue una corda fissata lungo una cresta larga un uomo, con il vuoto ai lati. La bufera soffia quando il Meditante espira e copre quasi tutto. Poi il respiro si ferma e l'aria si svuota di colpo: intorno a lui, legati alla stessa corda, ci sono gli scalatori saliti prima. Uno schiocco: tutte le corde si tendono, una arriva all'agente, e gli scalatori aprono gli occhi verso di lui. Testo diegetico: `FUORI ROTTA 01 — CORDATA SENZA DISCESA`.
- **Post-Boss ("La neve risale"):** il Meditante si sfalda in neve dalla testa in giù, e la neve della stanza torna verso l'alto lasciando la roccia nuda e grigia. La corda resta a terra: ai due capi non c'è nessuno. *Bivio visivo:* con Sopprimi l'Organizzazione cala un traliccio con una lampada rossa al suo posto; con Sottrai due fiocchi non risalgono, si posano sulle spalle dell'agente e non si sciolgono più.
- **Nel gioco (Vetta realizzata):** in `src/83_cut_summit.js`.
  - *Risparmia:* il nodo attorno all'agente si scioglie e la corda torna indietro, il Meditante richiude gli occhi e la neve cade dritta, senza vento.
  - *Inizio dello scontro:* la bufera si richiude e gli scalatori si disfano in neve.
  - *Numerazione:* `FUORI ROTTA` ha un conteggio a parte, così i Soggetti 01, 02 e 03 non cambiano.
  - *Durata e salto:* come nella Foresta.

#### 5. Deserto — Il Meditante delle Dune (`#9C4A2F` + `#F0A04B`)
- **Pre-Boss ("Mezzogiorno"):** l'agente cammina tra due dune su molte file di impronte che vanno tutte in avanti; una sola torna, storta. Il cammello si sdraia e non prosegue. Nella stanza le ombre girano con il respiro del Meditante, che è l'unico a non averne. Poi il respiro si ferma: è mezzogiorno, le ombre si ritirano fino a sparire e sulla sabbia restano coppie di impronte ferme, senza nessuno sopra. Uno schiocco: le ombre tornano tutte insieme, puntate verso l'agente, e da ogni coppia di impronte parte l'ombra di una persona che non c'è. Testo diegetico: `FUORI ROTTA 02 — NESSUNA OMBRA PROPRIA`.
- **Post-Boss ("Clessidra"):** il Meditante si svuota in sabbia e tutta la sabbia della stanza scende con lui in un foro al centro, come in una clessidra. Sotto c'è argilla secca e grigia, con le borracce di chi lo aveva seguito. *Bivio visivo:* con Sopprimi l'Organizzazione pianta file di picchetti e divide il deserto in lotti; con Sottrai un filo di sabbia esce dal foro, sale lungo il cappotto dell'agente e non smette più di cadere.
- **Nel gioco (Deserto realizzato):** in `src/84_cut_desert.js`.
  - *Risparmia:* il Meditante richiude gli occhi e per la prima volta proietta un'ombra, che gira insieme alle altre.
  - *Inizio dello scontro:* le ombre senza corpo si disfano in sabbia.
  - *Durata e salto:* come nella Foresta.

#### 6. Fondale Marino — Il Meditante dell'Abisso (`#12405C` + `#4FD1C5`)
- **Pre-Boss ("Fine del cavo"):** l'agente segue un cavo posato sul fondo, con una lampada ogni pochi passi: ognuna si spegne quando la supera. Davanti alla porta il cavo finisce con il gancio aperto. L'acqua va e viene con il respiro del Meditante. Nella stanza si spengono una alla volta anche le quattro lampade alle pareti, e resta il buio, con due riflessi dietro il vetro del casco e le bolle dell'agente. Un colpo sordo: sotto di loro si apre un occhio grande quanto la stanza. Il Meditante siede nella pupilla, e l'occhio guarda l'agente. Testo diegetico: `FUORI ROTTA 03 — CAVO ESAURITO, DISCESA IN CORSO`.
- **Post-Boss ("Bassa marea"):** l'aria esce dal colletto in una colonna di bolle, lo scafandro si affloscia vuoto e il casco rotola a terra: dietro il vetro non c'è nessuno. L'acqua si ritira verso i bordi e scopre fango grigio e due file di costole: la stanza era dentro qualcosa. *Bivio visivo:* con Sopprimi l'Organizzazione cala quattro riflettori e illumina tutto, anche se non c'è più nessuno da cercare; con Sottrai una bolla non risale, raggiunge il casco dell'agente e resta con lui.
- **Nel gioco (Fondale realizzato):** in `src/85_cut_deep.js`.
  - *Risparmia:* le luci dietro il vetro si abbassano, le quattro lampade si riaccendono una alla volta e nel buio compaiono puntini di plancton che si muovono con il respiro.
  - *Inizio dello scontro:* l'occhio si chiude e le lampade tornano.
  - *Durata e salto:* come nella Foresta.

#### 7. Archivio Silente — Il Meditante Bibliotecario (`#4A3A6B` + `#B79CF0`)
- **Pre-Boss:** le lampade della corsia si spengono, le lettere si staccano dai fogli e girano attorno al Meditante. Sul pavimento compare il numero dell'agente.
- **Post-Boss:** con *Sopprimi* la sala diventa un foglio e le righe vengono censurate; con *Sottrai* resta un nastro rosso addosso all'agente; con *Risparmia* le lampade si riaccendono.
- **Nel gioco:** in `src/87_cut_archive.js`, stessa durata e stesso salto delle altre.

#### 8. I Tre Saggi — Prima e Dopo (`#E2C799` su `#0A0A0C`)
*Stato: realizzata, in `src/86_cut_sages.js`.*

- **Forma:** tavole come quelle del dossier, 432×164 px, bordo da 1 px, una battuta sotto. Le prime cinque durano circa 25 s se non si tocca nulla: è l'unica eccezione agli 8–15 s, e solo la prima volta.
- **Prima dello scontro:** *La sala* (panoramica sull'arena vera), *I fondatori*, *Il paradosso*, *Chi hai incontrato*, *Come arrivi*.
- **Dopo lo scontro:** *L'ultimo* (il Saggio caduto per ultimo, con i tre poteri che non trovano nessuno), *Chi resta*, *Il resto*, *Il posto* (panoramica dalla porta aperta all'agente).
- **Dalla seconda volta:** solo le tavole che cambiano con la run: *Chi hai incontrato* e *Come arrivi*, poi *Chi resta* e *Il posto*.
- **Varianti:**

  | Tavola | Da cosa dipende | Versioni |
  |---|---|---|
  | Chi hai incontrato, Chi resta | `sparedBossIds`, `killedBossIds` | tutti risparmiati, misto, tutti consegnati, nessuno |
  | Come arrivi | `preBossAttritionSnapshot` | integro, consumato, a pezzi (integrità fino al 40%); una frase in più con sospetto da 60 |
  | L'ultimo | il Saggio caduto per ultimo | tre |
  | Il resto | sospetto e risonanza al colpo finale | telefoni (sospetto da 60), respiro (risonanza da 30), silenzio |

- **Comandi:** USA o conferma completa la battuta o gira la tavola; tenuto premuto 0,45 s salta tutto. Il fuoco non fa nulla, un tasto già premuto all'ingresso non conta, la pausa ferma la scena.
- **Sicurezza:** la scena sta sopra uno stato già pronto. Prima, lo scontro è sigillato e i 3 s del sigillo partono alla fine. Dopo, il seggio è già offerto e la run già salvata: saltare o chiudere il gioco non toglie la meditazione finale. Alla ripresa la scena non si ripete.
- **Suono:** musica abbassata come nel dossier, *hum* dei Saggi acceso prima e spento dopo, un suono per tavola tra quelli esistenti. Alla fine i bus tornano come prima.
- **Salvataggio:** `meta.cs` conserva `sagesPre` e `sagesPost`. Nessun campo nuovo in `runState`.
- **Visualizer:** voce *I Tre Saggi* nel menu provvisorio, con lati, condizione e versione intera o breve. Il salto *Meditazione finale* arriva al seggio senza scena.

### 🎵 Temi dei Boss
*Stato: realizzati, in `src/12_music.js`. Tutto è sintetizzato dal gioco: nessun file audio.*

- **Regola:** ogni tema divide il respiro in un numero di passi tutto suo. Metro e velocità cambiano da boss a boss, ma il culmine del respiro cade sempre su un accento, e il tema accelera quando il respiro si accorcia (4 → 3,6 → 3,2 s).
- **Mappa:**

  | Boss | Tema | Passi | Ritmo e BPM | Timbro | Fase II | Fase III |
  |---|---|---|---|---|---|---|
  | Foresta | *Radice che corre* | 36 | galoppo in terzine, 180→225 | tamburi, lead legnoso | contrappunto | dal ritornello, +3 semitoni |
  | Base | *Adunata* | 32 | marcia in 4/4, 120→150 | metallo, ottoni | rullate | doppia cassa, +2 |
  | Ufficio | *Quaranta piani* | 40 | 5/4 meccanico, 150→187 | clic, campanello, onde quadre | tasti in ostinato | +2 |
  | Vetta | *Vetro* | 48 | batteria a metà tempo, 180→225 | cristalli | rullante sul tempo | +1 |
  | Deserto | *Sette passi* | 42 | tre battute di 7/8, 158→197 | percussioni secche, ancia, corde | corde in ostinato | +3 |
  | Fondale | *Due atmosfere* | 32 | battito a due colpi, 120→150 | *sub-bass*, sonar | bolle | colpi più fitti, +1 |
  | Archivio | *Undici scaffali* | 44 | quattro gruppi da undici passi, 60→75 per gruppo | organo, gong, tasti | tasti in ostinato | coro in più, +3 |
  | Tre Saggi | *Quorum* | 48 | cerimoniale, 180→225 | coro, organo, ottoni, gong | due voci insieme | tre voci e il tema sopra |

- **Tre Saggi:** ogni potere è una voce, Archivio (organo), Protocollo (ottoni), Soglia (coro). Con tre Saggi vivi cantano a turno, scordate da `interferenceFactor`; con due insieme; l'ultimo le ha tutte. Ogni quattro respiri torna il motivo di un Meditante consegnato con il suo timbro, e quello di un risparmiato come campana. Durante il sigillo si sente solo la salita.
- **Eventi:** il tema parte a cutscene finita e tace durante le scene. Finestra critica: una linea acuta su ogni passo. Risonanza da 60: un tritono batte sul tempo, sotto il *lowpass* delle soglie. Vittoria: un colpo finale e una coda. Morte: dissolvenza di 0,5 s.
- **Leggibilità:** gli avvisi vengono prima. A ogni avviso il tema si abbassa per circa 0,1 s (`DIP`), e durante i temi avvisi e colpi in arrivo suonano più forti.
- **Bus:** strati (batteria, basso, melodia, armonia, accenti) → compressore → `mus`. Valgono quindi volume *Ambiente*, soglie di risonanza, Sguardo, tagli a zero dB e pausa. Se un tema dà errore torna la musica generica e lo scontro continua.
- **Prova (provvisoria):** F8 → *Musica dei boss*, in `src/92_jukebox.js`: tema, fase, finestra critica, risonanza, *muto* e *solo* per strato, *Verifica bus*. Non salva nulla.

## 5. Direzione Artistica (Pixel Art 2D)
- **Estetica:** *Brutalismo Surreale & Chiaroscuro Editoriale* tradotto in pixel art pulita, ad alta leggibilità e a **bassa risoluzione nativa** (es. `480×270` o `320×180` scalata con integer scaling). Niente neon cyberpunk, anti-aliasing morbido o sfumature sporche ("pillow shading").
- **Trattamento Pixel:**
  - *Silhouette nette:* sprite del protagonista compatto (es. `16×24` o `24×32` px), trench scuro, maschera chiara di 2-3 pixel per massima visibilità.
  - *Dithering selettivo:* pattern geometrici/retini a scacchiera al posto dei gradienti per ombre lunghe, nebbia e zone di risonanza.
  - *Outlines:* contorni scuri o colorati solo sugli elementi interattivi (nemici, proiettili, coperture) per staccarli dallo sfondo piatto.
- **Evoluzione visiva per prossimità/fase (via palette swap e animazione):**
  - *Periferia / Fase 1:* tileset architettonico rigido, palette base fredda, animazioni regolari.
  - *Intermedia / Fase 2:* *palette shift* progressivo verso il colore d'accento del bioma, ombre allungate radiali verso il centro, leggero offset/jitter di 1 px quando la risonanza sale.
  - *Soglia-Nucleo / Fase 3:* sfondi ridotti a masse piatte e dithering pesante, sprite nemici ad altissimo contrasto e animazioni a frame rate ribassato/scattoso (*limited animation*).
- **UI/HUD diegetico:** font bitmap nitidi (stile terminale/dossier governativo), cornici da 1 px, timer di meditazione a scatti, effetto di *screen-shake* da 1 px e corruzione cromatica minima quando sale la risonanza.
  - **Nel gioco:** integrità e caricatore in alto a sinistra (nessun grafico del respiro: il culmine si legge dall'anello attorno all'agente e dal suono); piano, `P_eff`, tasto mappa e stanze vicine in alto a destra; Risonanza e Sospetto sotto l'arena, con il valore attuale e la prossima soglia (es. 34/40). `Tab` o `M` apre la mappa ad anelli, che ferma il gioco: un anello per ogni zona, il Nucleo al centro, la via principale nel colore d'accento. Le stanze secondarie compaiono solo quando sono vicine o visitate. L'Altare di contagio non è una stanza a sé: è il Nucleo dopo la sconfitta del bersaglio. I poteri stanno in basso a sinistra, uno accanto all'altro, con le cariche sotto l'icona e una cornice su quello in mano.
  - **Opzioni:** tre schede, dal menu o dalla pausa.
    - *Video:* scala intera automatica, fissa o a schermo pieno; schermo intero; linee di scansione; tremolio e separazione colore; vibrazione 0–100%; lampi; lingua; assistenza.
    - *Audio:* Generale, Effetti, Ambiente (musica e pioggia), Respiro e tensione (respiro e Sguardo), più Muto.
    - *Comandi:* due tasti per azione. Un tasto già usato viene scambiato; se toglierlo lascerebbe l'altra azione senza tasti, la modifica è rifiutata. `Esc`, frecce e `Invio` nei menu e i tasti del gamepad sono fissi.
    - *Salvataggio:* `settingsState`, separato da run e progressi; *Cancella progressi* non lo tocca.
- **Riferimenti:** *Signalis* (atmosfera e contrasto), *Hyper Light Drifter* (silhouette e composizione cromatica), *Katana ZERO* (animazione chirurgica e game feel), *Into the Breach* (leggibilità della griglia e UI pulita).

## 6. Palette Cromatica (Ottimizzata per Pixel Art)
Palette ristretta: pochi toni netti per evitare rumore visivo, massima leggibilità sprite/sfondo.

- **Base (Organizzazione, Protagonista, UI):**
  - Nero Assoluto / Grafite: `#0A0A0C` (ombre, outline, vuoti)
  - Grigio Pietra / Talpa: `#80767B` (architetture secondarie, mezzitoni)
  - Bianco Gesso: `#F2F2F0` (maschera protagonista, flash, testi critici)
  - Acciaio Freddo: `#C4C9CD` (superfici metalliche, luci dirette, linee tattiche)
- **Accenti per Bioma (Ramp a 2 colori: ombra/attivo):**
  - *1. Foresta:* Verde Muschio Ossido `#3D5A45` + Ocra Spore `#D99B26`
  - *2. Base Militare:* Verde Notturno/Radar `#2F855A` + Arancione Balistico `#DD6B20`
  - *3. Ufficio:* Blu Fluorescente/Freddo `#2B6CB0` + Rosso Timbro/Allarme `#C53030`
  - *Archivio Silente:* Viola Inchiostro `#4A3A6B` + Lilla `#B79CF0`
  - *Endgame (Capi Immortali):* Oro Pallido / Avorio `#E2C799` su `#0A0A0C`

## 7. Istruzioni per l'Assistente (Claude)
Mantieni coerenza con questo documento in ogni risposta: rispetta il tono editoriale/brutalista, la progressione tematica Foresta → Base Militare → Ufficio e i vincoli della pixel art 2D (bassa risoluzione, palette limitata, dithering, leggibilità delle silhouette, gradiente di prossimità per stanza). Non introdurre estetiche neon o fantasy generiche salvo esplicita richiesta e lega sempre le proposte meccaniche alla tensione tra immobilità, risonanza e sospetto dell'Organizzazione.
