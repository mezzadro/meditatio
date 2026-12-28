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
  - *Corsa veloce:* ambienti meno mutati e meno ostili, ma meno risorse/potenziamenti.
  - *Soste / esplorazione:* reliquie e sinergie più forti, ma escalation ambientale e rischio di allerta.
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
    - *Contagio:* assorbire una connessione porta +30 nel piano successivo e, per il resto della partita, la barra non scende più sotto 8 per ogni connessione assorbita.
    - *`P_eff`:* negli scontri fuori dalla periferia la barra sale di 3 al secondo fino a un livello che dipende da vicinanza al nucleo e fase, al massimo il 35%. Da sola questa fonte non chiama mai lo Sguardo.
    - *Decadimento:* 1,5 s di pausa, poi 4 al secondo in scontro e 14 a stanza ripulita. Durante lo Sguardo il calo passivo si ferma: valgono solo le azioni elencate sotto *Lo Sguardo*.
    - *Poteri:* i poteri presi dai Meditanti convivono in `acquiredPowers[]`; `activePowerIndex` indica quello in mano. Ognuno ha cariche e ricarica proprie: Radici 2 cariche, 5 s l'una; Spinta 1, 6 s; Protocollo 1, 9 s. Il costo in risonanza non cambia. `Q` usa quello in mano, rotella o `C` lo cambiano, `1` `2` `3` usano direttamente il primo, il secondo o il terzo. Valori in `PWR`, `src/50_game.js`.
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

### Shop & Economia di Piano (Ex Agente)
- **Generazione:** stanze shop opzionali agganciate come rami laterali agli anelli del grafo (con `P_eff` basso o schermato, così offrono una pausa tattica senza azzerare la contaminazione).
- **Economia (drop non garantito):** i nemici sconfitti hanno una probabilità non deterministica di droppare **monete** (es. recuperi/crediti dell'Organizzazione); nessuna garanzia di drop a ogni kill, così il budget resta un *push-your-luck*.
- **Catalogo:**
  - **Trinket:** oggetti tattici o di risonanza con effetti passivi/attivi mirati.
  - **Potenziamenti (costosi):** upgrade strutturali ad alto costo (es. soglie di *Resonance*, copertura o efficacia contro il dominio), pensati per scelte di fine piano o risparmio tra run/stanze.
- **NPC — L'Ex Agente:** un ex membro anziano della tua stessa squadra di eliminazione gestisce il banco. È possibile scambiare due parole (battute brevi, secche e in tono dossier/brutalista):
  - Accenni ambigui sul tempo passato in servizio, sulle vecchie bonifiche e sul prezzo reale dell'immortalità (coerenti con il twist dei vertici immortali, senza spoilerarlo subito).
  - Reazioni contestuali in base a `suspicion`, `playerResonance` e `contagionLayers` (es. notando se hai trattenuto una connessione).
- **Coerenza visiva/audio (JS/Canvas + Web Audio):** banco e NPC in pixel art coerente con la palette base (`#0A0A0C`, `#80767B`, `#C4C9CD`, `#F2F2F0`) più un solo accento d'inventario; *ducking* leggero del bus di tensione durante il dialogo e *one-shot* secchi per transazioni.
- **Nel gioco:** un solo banco per piano nei primi tre piani; il quarto non ne ha. Le monete valgono solo per la run e si perdono alla sua fine. Ogni piano offre 3 trinket e 2 potenziamenti; catalogo, prezzi e probabilità di drop stanno in `src/55_shop.js`.

### Briefing Pre-Run (Contesto Visivo)
- **Scopo:** dare subito contesto ai nuovi giocatori prima della prima infiltrazione tramite una sequenza a **tavole illustrate con testo sottostante** (coerente con l'impaginazione editoriale brutalista e la pixel art `480×270` / `gl.NEAREST` del gioco).
- **Struttura (3 tavole, 1–2 righe sotto, skip istantaneo):**
  1. *La Regola:* meditare immobili a lungo apre la soglia dell'immortalità.
  2. *Il Rischio:* più la stasi dura, più la risonanza sale e piega l'ambiente rendendo il bersaglio visibile agli Immortali.
  3. *Il Tuo Ruolo:* sei un agente della squadra di eliminazione incaricato di interrompere il ciclo prima del collasso (nessuno spoiler iniziale sui vertici).
- **Varianti tra run (meta-narrazione):** al crescere di `dossierCount`, `suspicion` o `contagionLayers`, le tavole mantengono il layout ma sostituiscono una frase o un dettaglio grafico (es. timbro/nota a margine) per anticipare il monopolio degli Immortali.
- **UX & Web (JS/HTML):** avanzamento a clic/tasto, *skip* sempre attivo, *ducking* leggero dell'audio ambientale e salvataggio in `runState` / `localStorage` (`seenIntroBriefing`) per poterla rivedere da un pulsante "Dossier" senza bloccare il retry.
- **Nel gioco:** parte da solo una volta, con *Nuovo incarico*; *Riprendi* e *Nuovo agente* non lo mostrano mai. Si rivede dalla voce *Dossier* nel menu e nella schermata di morte, che segnala quando c'è una variante non letta. `seenIntroBriefing` sta nel salvataggio permanente. Poiché sospetto e contagio si azzerano a ogni run, le varianti usano il massimo raggiunto nelle run concluse, oltre ai dossier. Prima variante: nota a margine; seconda: timbro, frase e dettaglio cambiati. Testi e soglie stanno in `src/75_intro.js`.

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

### Endgame — Il Livello dei Tre Saggi (`#E2C799` su `#0A0A0C`)
*Stato: realizzato. I valori in uso sono in «Nel gioco», in fondo alla sezione.*

- **Premessa & twist:** i Tre Saggi sono i vertici immortali dell'Organizzazione, i «fondatori» citati nel resto del documento. Sono immortali da troppo tempo: la loro risonanza attiva è spenta o residuale e non hanno la potenza bruta di chi sta meditando. Il loro vero potere è l'**influenza sistemica**. Per questo danno la caccia a ogni potenziale nuovo immortale: chi medita oggi è più forte di loro, e il monopolio regge solo se nessuno arriva alla soglia.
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
- **Bossfight (attrito & logoramento):** i Saggi non sono una prova di riflessi né di danno al secondo.
  - *Schemi:* pochi, lenti e leggibili, ripresi da quelli già imparati. Nessun colpo che uccide da integrità piena, nessun limite di tempo, nessuna furia finale.
  - *Difficoltà:* viene da come si arriva, cioè con integrità ridotta, cariche consumate e residui di `resonance` e `suspicion`. Chi arriva integro deve trovare lo scontro abbordabile.
  - *Influenza sistemica:* i Saggi restano seduti e agiscono per interposta persona, con protocolli, ordini e scorte. La loro arena non aggiunge risonanza: quella che pesa è già addosso all'agente.
- **Regole di attrito:**
  - All'ingresso dell'arena nessun ripristino: integrità, caricatore, cariche e ricariche dei poteri, `resonance` e `suspicion` restano quelli dell'ultima stanza.
  - Uniche eccezioni: gli effetti espliciti di *Soppressione* o *Contagio*, mostrati a schermo quando si applicano.
  - I Saggi non si adattano all'usura: non diventano più deboli se l'agente è ferito, né più forti se è integro.
  - Uscire e riprendere riporta alla porta dell'arena con la stessa usura, mai con più risorse.
- **Regia visiva e sonora:** due linguaggi che si contrastano.
  - *I Saggi, istituzione:* simmetria, immobilità, avorio su nero, testi da protocollo. *Hum* continuo a bassa frequenza e *Zero-DB Cut* cerimoniali, uno per ogni cambio di fase.
  - *L'agente, frammentazione:* i poteri rubati portano nell'arena frammenti di colore e di suono del bioma d'origine (Foresta, Base, Ufficio), brevi e fuori simmetria. Chi non ha rubato nulla affronta un'arena quasi muta.
  - *Leggibilità:* *hum* e tagli non coprono mai i suoni di avviso; i frammenti di colore non coprono proiettili e telegraph.
- **Integrazione tecnica (JS/Canvas + Web Audio):** due campi in `runState`, aggiunti con i valori predefiniti del sistema di salvataggio.
  - `sagesEncounterState`: `{ phase: 'sealed' | 'protocol' | 'open' | 'done', hp: [n, n, n] }`. È la fase dello scontro con la vita dei tre Saggi; guida schemi, *hum* e tagli. Alla ripresa torna a `sealed`, con i Saggi a vita piena.
  - `preBossAttritionSnapshot`: `{ hp, ammo, resonance, suspicion, powers: [{ id, ch, cd }] }`. Si scrive una sola volta, varcando la porta dell'arena, e si rilegge solo alla ripresa. Non serve a regolare la difficoltà.
- **Nel gioco (realizzato):**
  - *Livello:* quattro stanze di scontro, una stanza reperto (sorvegliata) e un rifugio, tutte alla pressione della soglia. Ogni stanza ha due ondate, tre nel 35% dei casi. La prima ondata porta un élite, le successive due.
  - *Adepto (sincronizzazione):* inspira un respiro sì e uno no. Al culmine i compagni agiscono di nuovo insieme dopo 0,55 s e i custodi caricano per 1,2 s. Lo interrompono 4 danni durante l'inspirazione, uno stordimento o una Sincronizzazione del giocatore.
  - *Deviatore (proiettili alterati):* ventaglio di 5 colpi al culmine, fermi 0,5 s a mezz'aria, poi diretti verso l'agente.
  - *Lettore (lettura di linea):* linea tratteggiata per 1,15 s, poi ferma per 0,4 s, poi un colpo rapido lungo la linea. Mira dove l'agente sta andando.
  - *Annuncio:* al primo incontro di ogni piano una scritta dà nome e risposta; una targhetta sopra la testa distingue i tre élite.
  - *Recupero:* un solo uso del rifugio; niente medicazione garantita dopo gli scontri (32% di probabilità).
  - *Arena:* 3 s sigillata, poi *Protocollo I* con un Saggio che presiede a turno, ogni due respiri: *Convocazione* (un custode alla volta e un anello lento), *Verifica* (3 colpi che inseguono), *Sanzione* (5 segni a terra, a croce). *Protocollo II*, con due Saggi che presiedono, parte alla prima caduta o sotto il 55% della vita totale. Vita 72 ciascuno; ogni colpo toglie al massimo 1 punto.
  - *Regia:* il *hum* suona solo nell'arena e tace in pausa; lo *Zero-DB Cut* dura 0,4 s a ogni cambio di fase e ferma anche l'azione.
  - *Ripresa:* se i Saggi sono già caduti, la run riprende dal trono.
  - *Misure (bot, non giocatori):* partendo da 6/7 di integrità il profilo prudente arriva all'arena 41 volte su 70, con 3,9 punti in media, e vince 22 volte. Il profilo esperto, in run complete, arriva 18 volte su 22 con circa 7 punti su 9 e vince sempre.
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
  - **Nel gioco:** integrità e caricatore in alto a sinistra; piano, `P_eff`, tasto mappa e stanze vicine in alto a destra; Risonanza e Sospetto sotto l'arena, con il valore attuale e la prossima soglia (es. 34/40). `Tab` o `M` apre la mappa ad anelli, che ferma il gioco: un anello per ogni zona, il Nucleo al centro, la via principale nel colore d'accento. Le stanze secondarie compaiono solo quando sono vicine o visitate. L'Altare di contagio non è una stanza a sé: è il Nucleo dopo la sconfitta del bersaglio. I poteri stanno in basso a sinistra, uno accanto all'altro, con le cariche sotto l'icona e una cornice su quello in mano.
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
  - *Endgame (Capi Immortali):* Oro Pallido / Avorio `#E2C799` su `#0A0A0C`

## 7. Istruzioni per l'Assistente (Claude)
Mantieni coerenza con questo documento in ogni risposta: rispetta il tono editoriale/brutalista, la progressione tematica Foresta → Base Militare → Ufficio e i vincoli della pixel art 2D (bassa risoluzione, palette limitata, dithering, leggibilità delle silhouette, gradiente di prossimità per stanza). Non introdurre estetiche neon o fantasy generiche salvo esplicita richiesta e lega sempre le proposte meccaniche alla tensione tra immobilità, risonanza e sospetto dell'Organizzazione.
