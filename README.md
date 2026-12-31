# MEDITATIO

Roguelite d'azione in pixel art (480×270). Italiano e inglese. JavaScript puro, arte e suoni generati dal codice.

## Provarlo
- Browser: apri `dist/web/index.html` con un doppio clic.
- Windows, installato: `dist/Meditatio-Setup.exe` (per utente, senza permessi di amministratore).
- Windows, portatile: estrai `dist/meditatio-windows.zip` e avvia `Meditatio.exe`.

## Comandi
WASD muoviti · mouse mira · clic fuoco · **Spazio o clic destro: resta immobile** · Shift scatto · R ricarica · Q potere · rotella o C cambia potere · 1–6 potere diretto · T torcia (Fondale) · E usa · Tab o M mappa · N muto · Esc pausa · tieni premuto E per saltare una cutscene · F11 finestra (Windows). Gamepad supportato. I tasti si cambiano in Opzioni, Comandi.

## Pubblicarlo su itch.io
1. *Create new project*, **Kind of project: HTML**.
2. Carica `dist/meditatio-web.zip` e spunta **This file will be played in the browser**.
3. Viewport **960 × 540**, attiva **Fullscreen button**. Lascia spento *Mobile friendly*: servono tastiera o gamepad.
4. Carica `dist/meditatio-windows.zip` e spunta **Windows**. È questo il file che l'app di itch installa e aggiorna. `Meditatio-Setup.exe` è facoltativo, per chi scarica dal sito.
5. Copertina e schermate sono in `itch/`.
6. Compila la sezione **AI Disclosure**: codice, grafica, suoni e testi sono stati realizzati con un'IA.
7. Salva come *Draft*, prova la pagina, poi pubblica.

Con butler: `butler push dist/web utente/meditatio:html5` e `butler push dist/windows utente/meditatio:windows`.

## Giocarlo da GitHub Pages
`docs/index.html` è il gioco completo in un solo file. Su GitHub: *Settings → Pages → Deploy from a branch*, ramo `main`, cartella `/docs`.
Dopo ogni modifica a `src/` lancia `python tools/build.py`, poi fai commit e push: la pagina si aggiorna da sola.

## Modificarlo
`src/` contiene il gioco: `25_agents.js` classi di agente, armi e schermata di scelta, `26_weapon.js` aggancio delle armi al corpo, `30_text.js` testi, `40_level.js` livelli e incontri, `45_save.js` salvataggi e migrazioni, `50_game.js` regole e boss, `55_shop.js` monete e banco dell'Ex Agente, `56_upgrades.js` moduli, pool per piano e sinergie, `57_far.js` regole comuni ai boss di Vetta, Deserto e Fondale, `57_sages.js` ultimo livello, élite e Tre Saggi, `58_summit.js` Vetta Innevata, `59_desert.js` Deserto, `59_deep.js` Fondale Marino, `61_skin.js` skin dell'agente e piedistalli, `61_icons.js` icone dei moduli, `62_gaze.js` disegno dello Sguardo, `72_options.js` opzioni, `65_hud.js` HUD, mappa e icone delle stanze, `10_audio.js` suoni e bus, `12_music.js` temi dei boss, `20_sprites.js` arte, `75_intro.js` intro a tavole, `76_fade.js` dissolvenze, `77_extract.js` piano libero e uscita dopo il boss, `78_trophies.js` trofei (tabella, trigger, icone, avviso, schermata), `80_cutscene.js` regia delle cutscene e Foresta, `81_cut_base.js` Base, `82_cut_office.js` Ufficio, `83_cut_summit.js` Vetta, `84_cut_desert.js` Deserto, `85_cut_deep.js` Fondale, `86_cut_sages.js` Tre Saggi, prima e dopo.
**Provvisorio:** la voce di menu CUTSCENE sta in `src/90_preview.js`. Per toglierla prima di pubblicare, cancella il file e ricostruisci.

**Provvisorio:** l'ascolto dei temi dei boss (F8, *Musica dei boss*) sta in `src/92_jukebox.js`. Per toglierlo, cancella il file e ricostruisci.

**Provvisorio:** il pannello di debug (F8 apre e chiude, F9 riavvia la stanza dopo un salto) sta in `src/91_debug.js`. Dopo un salto la partita salvata e i progressi non vengono toccati, finché non attivi SALVA LA RUN; tornando al titolo il debug finisce. Per spegnerlo metti `DEBUG_JUMP=false`; per toglierlo, cancella il file. Poi ricostruisci.

**Provare gli agenti:** `F8` → colonna STATO → *AGENTE* cambia classe nella stanza in corso, senza toccare vita, monete o nemici. Vale come un salto di debug: non scrive nulla finché non attivi SALVA LA RUN.

**Provare l'aggancio delle armi:** `F8` → *SOCKET ARMA* → *SÌ*, poi *AGENTE* per passare da una classe all'altra. In basso a destra compare l'agente ingrandito con i punti di aggancio.

**Provare il finale:** `F8` → colonna STATO → *MEDITAZIONE FINALE*. Porta nella sala dei Saggi già vinta; tieni premuto il tasto dell'immobilità per 7 secondi. `F9` ripete. Non scrive nulla.

**Versione:** sta solo nel file `VERSION` (es. `0.0.3` o `0.0.3-a`). Aggiornala prima di ricostruire e usa lo stesso numero nel messaggio del commit.

**Salvataggi** (`src/45_save.js`): gli aggiornamenti non richiedono di cancellare i progressi.
- *Campo nuovo:* aggiungilo con il suo valore in `DEFAULT_SAVE_STATE`. I vecchi salvataggi lo ricevono da soli.
- *Preferenze e tasti:* stanno in `meditatio.settingsState`, fuori da questo sistema. I valori predefiniti sono `DEFAULT_SETTINGS` e `DEFAULT_KEYS` in `src/00_core.js`; una voce nuova o danneggiata prende il suo predefinito.
- *Campo rinominato o con un altro significato:* alza `SAVE_VERSION` e aggiungi un passo a `MIGRATIONS`. Non cancellare mai i passi vecchi.
- *Briefing o cutscene riscritti:* alza il numero in `CONTENT_REV`; tutti rivedono la versione nuova per intero, una volta.
- *Trofei:* stanno in `meditatio.trophiesState`, terza chiave dello stesso sistema. *Cancella progressi* non la tocca. Per aggiungerne uno: una riga in `TROPHIES`, un'icona e una chiamata `tro('id')` dove accade. Non cambiare mai un id già pubblicato.
- *Livelli generati in modo diverso:* non serve nulla. Riparte solo il piano in corso; agente, dotazioni, monete e dossier restano.

`python tools/package.py` ricostruisce tutto (servono Python e Windows). `python tools/build.py --dev` crea anche la versione di prova usata da `tools/bot.js`, `matrix.js` e `checks.js`.

Il guscio Windows usa le librerie Microsoft WebView2 1.0.1264.42 in `native/webview2` (licenza in `native/THIRD_PARTY.txt`).
