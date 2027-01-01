// Modules found on the way: tags, catalogue, what each floor offers, synergies, and the one resolver everything else reads.
// run.acquiredUpgrades is the only truth: [{id,floor}] or {id:'stitch',tag,floor}. activeSynergies and skinModifiers are written from it.
const TAGS={
 stasis:{c:'#9CC7A8',power:'roots',it:'Stasi',en:'Stasis',px:['.###.','#...#','#...#','#...#','.###.']},
 friction:{c:'#DD6B20',power:'kinetic',it:'Attrito',en:'Friction',px:['..#.#','.#.#.','#.#..','.#...','#....']},
 glass:{c:'#BFE3F0',power:'frost',it:'Vetro',en:'Glass',px:['..#..','..#..','.#.#.','.#.#.','#####']},
 protocol:{c:'#2B6CB0',power:'protocol',it:'Protocollo',en:'Protocol',px:['#####','#...#','#...#','#...#','#####']},
 threshold:{c:'#C53030',power:'mirage',it:'Soglia',en:'Threshold',px:['##.##','##.##','##.##','##.##','##.##']},
 depth:{c:'#4FD1C5',power:'whirl',it:'Profondità',en:'Depth',px:['..#..','.#.#.','#...#','.#.#.','..#..']},
 ink:{c:'#B79CF0',power:'word',it:'Inchiostro',en:'Ink',px:['.###.','.###.','.###.','.###.','.#.#.']}};
const TAGK=Object.keys(TAGS);
const MODS={
 pendulum:{tag:'stasis',rarity:'uncommon',it:['Pendolo fermo','La finestra critica dura 0,5 s in più.'],en:['Still pendulum','The critical window lasts 0.5 s longer.']},
 tar:{tag:'stasis',rarity:'common',it:['Catrame nelle suole','L’aura di immobilità è più ampia del 30%.'],en:['Tarred soles','Your aura of stillness is 30% wider.']},
 kneeler:{tag:'stasis',rarity:'common',it:['Inginocchiatoio','I primi 0,8 s di immobilità non alzano la risonanza.'],en:['Kneeler','The first 0.8 s of stillness build no resonance.']},
 sap:{tag:'stasis',rarity:'uncommon',only:[0],it:['Linfa ferma','La Sincronizzazione ferma la stanza per 1,2 s invece di 0,8.'],en:['Still sap','Synchrony halts the room for 1.2 s instead of 0.8.']},
 windup:{tag:'stasis',rarity:'uncommon',it:['Carica a molla','Ogni Sincronizzazione riempie il caricatore.'],en:['Wound spring','Every Synchrony fills the magazine.']},
 deadpoint:{tag:'stasis',rarity:'rare',it:['Punto morto','Sincronizzarsi rallenta i nemici per tutta la finestra critica.'],en:['Dead point','A Synchrony slows enemies for the whole critical window.']},
 grit:{tag:'friction',rarity:'uncommon',it:['Polvere di mola','Lo scatto infligge 3 danni a chi attraversi.'],en:['Grinding dust','Your dash deals 3 damage to whatever you pass through.']},
 brake:{tag:'friction',rarity:'common',it:['Ganascia','Entro 0,6 s da uno scatto, il primo sparo fa +50% di danno.'],en:['Brake shoe','Within 0.6 s of a dash, your first shot deals +50% damage.']},
 drum:{tag:'friction',rarity:'common',it:['Tamburo maggiorato','+4 colpi nel caricatore.'],en:['Oversized drum','+4 rounds per magazine.']},
 recoil:{tag:'friction',rarity:'uncommon',only:[1],it:['Rinculo guidato','Uccidere nella finestra critica rimette 2 colpi nel caricatore.'],en:['Guided recoil','A kill in the critical window puts 2 rounds back.']},
 bearing:{tag:'friction',rarity:'common',it:['Cuscinetto a sfere','Lo scatto si ricarica il 25% più in fretta.'],en:['Ball bearing','Your dash is ready 25% sooner.']},
 flywheel:{tag:'friction',rarity:'rare',w:.8,it:['Volano','Ogni uccisione ricarica subito lo scatto e rimette 1 colpo nel caricatore.'],en:['Flywheel','Every kill readies your dash at once and puts 1 round back.']},
 shard:{tag:'glass',rarity:'uncommon',it:['Scheggia','I colpi restituiti attraversano un nemico.'],en:['Splinter','Returned shots pass through one enemy.']},
 cullet:{tag:'glass',rarity:'common',it:['Cascame','I proiettili già in volo quando ti sincronizzi fanno +1 danno, se li restituisci.'],en:['Cullet','Shots already in the air when you synchronise deal +1 damage once returned.']},
 lens:{tag:'glass',rarity:'uncommon',it:['Lente incrinata','Sopra 60 di risonanza i tuoi spari fanno +40% di danno.'],en:['Cracked lens','Above 60 resonance your own shots deal +40% damage.']},
 frostglass:{tag:'glass',rarity:'uncommon',only:[4],it:['Vetro brinato','I colpi restituiti rallentano chi colpiscono per 2 s.'],en:['Frosted glass','Returned shots slow whatever they hit for 2 s.']},
 prism:{tag:'glass',rarity:'uncommon',it:['Prisma','Il primo colpo che restituisci si divide in tre: i due in più fanno metà danno.'],en:['Prism','The first shot you return splits in three: the two extra ones deal half damage.']},
 mirror:{tag:'glass',rarity:'rare',w:.7,it:['Doppio specchio','Restituisci anche i proiettili già rimbalzati, con +1 danno.'],en:['Double mirror','You also return shots that have already bounced, for +1 damage.']},
 seal:{tag:'protocol',rarity:'common',it:['Ceralacca','Il sospetto cresce del 35% in meno.'],en:['Sealing wax','Suspicion grows 35% slower.']},
 carbon:{tag:'protocol',rarity:'common',it:['Carta carbone','Il primo potere usato in ogni stanza costa metà risonanza.'],en:['Carbon paper','The first power used in each room costs half the resonance.']},
 badge:{tag:'protocol',rarity:'uncommon',it:['Cartellino altrui','I nemici di ogni stanza attendono 0,6 s prima di agire.'],en:['Someone’s badge','Enemies in every room wait 0.6 s before they act.']},
 ledger:{tag:'protocol',rarity:'common',only:[2],it:['Registro a ricalco','Stanza ripulita senza subire danni: sospetto -6.'],en:['Duplicate ledger','Clear a room without taking damage: suspicion -6.']},
 dryseal:{tag:'protocol',rarity:'uncommon',it:['Timbro a secco','I nemici fermi o storditi subiscono il 30% di danno in più.'],en:['Embossing stamp','Halted or stunned enemies take 30% more damage.']},
 waiver:{tag:'protocol',rarity:'rare',when:r=>r.acquiredPowers.length>0,it:['Delega in bianco','Usare un potere apre la finestra critica per 2 s.'],en:['Blank mandate','Using a power opens the critical window for 2 s.']},
 valve:{tag:'threshold',rarity:'common',it:['Valvola','Negli scontri la risonanza cala il 50% più in fretta.'],en:['Valve','In a fight resonance fades 50% faster.']},
 notch:{tag:'threshold',rarity:'common',it:['Tacca limata','Sopra 60 di risonanza: velocità +12%.'],en:['Filed notch','Above 60 resonance: +12% speed.']},
 fuse:{tag:'threshold',rarity:'uncommon',it:['Fusibile','Una volta per piano: a 100 la risonanza scende a 70 e lo Sguardo non si apre.'],en:['Fuse','Once per floor: at 100, resonance drops to 70 and the Gaze stays shut.']},
 hotplate:{tag:'threshold',rarity:'uncommon',only:[5],it:['Piastra rovente','Sopra 60 di risonanza il primo colpo del caricatore fa danno triplo.'],en:['Hot plate','Above 60 resonance the first round of a magazine deals triple damage.']},
 overflow:{tag:'threshold',rarity:'common',it:['Troppopieno','Quando perdi integrità, la risonanza scende di 25.'],en:['Overflow','When you lose integrity, resonance drops by 25.']},
 redline:{tag:'threshold',rarity:'rare',w:.8,it:['Fondo scala','Sopra 80 di risonanza i tuoi spari sono sempre critici.'],en:['Full scale','Above 80 resonance your own shots are always critical.']},
 plumb:{tag:'depth',rarity:'uncommon',it:['Filo a piombo','Danno +10% in zona intermedia, +20% in soglia e nel Nucleo.'],en:['Plumb line','+10% damage in the middle zone, +20% at the threshold and in the Nucleus.']},
 ballast:{tag:'depth',rarity:'common',only:[4,5,6],it:['Zavorra','Ghiaccio, calore e corrente pesano il 40% in meno.'],en:['Ballast','Ice, heat and current weigh on you 40% less.']},
 lantern:{tag:'depth',rarity:'common',it:['Lume di scavo','La risonanza che viene dal Nucleo cresce alla metà.'],en:['Mining lamp','The resonance drawn from the Nucleus grows at half speed.']},
 brasslung:{tag:'depth',rarity:'uncommon',only:[6],it:['Polmone d’ottone','Una volta per piano, entrando ferito in soglia: +1 integrità.'],en:['Brass lung','Once per floor, entering the threshold wounded: +1 integrity.']},
 samples:{tag:'depth',rarity:'common',it:['Carotaggio','Dalla zona intermedia in poi, ogni stanza ripulita lascia 2 monete.'],en:['Core sample','From the middle zone on, every cleared room leaves 2 coins.']},
 sounding:{tag:'depth',rarity:'rare',it:['Scandaglio','+3% di danno per ogni stanza vista in questo piano, fino a +30%.'],en:['Sounding line','+3% damage for each room seen on this floor, up to +30%.']},
 // the library. w: how often one module comes up against its equals of the same rarity (1 if missing)
 carpet:{tag:'ink',rarity:'common',it:['Tappeto portatile','Primo sparo dopo 1,5 s di silenzio: +35% di danno. In Archivio il rumore cala più in fretta: +60%.'],en:['Portable carpet','First shot after 1.5 s of silence: +35% damage. In the Archive noise fades 60% faster.']},
 bookmark:{tag:'ink',rarity:'common',it:['Segnalibro teso','Ogni quarto sparo a segno lega un nemico minore per 1 s.'],en:['Taut bookmark','Every fourth shot that lands binds a lesser enemy for 1 s.']},
 ink:{tag:'ink',rarity:'uncommon',it:['Inchiostro denso','I tuoi spari rallentano i nemici. Chi muore macchiato schizza: 2 danni attorno.'],en:['Thick ink','Your shots slow enemies. Whoever dies stained splashes: 2 damage around.']},
 shade:{tag:'ink',rarity:'uncommon',it:['Ombra del Custode','Una volta per stanza, la prima uccisione manda un Custode sul bersaglio più vicino: 6 danni.'],en:['Keeper’s shade','Once per room, your first kill sends a Keeper to the nearest target: 6 damage.']},
 margin:{tag:'ink',rarity:'rare',it:['Nota a margine','Spari critici contro chi è legato o stordito, e al primo sparo entro 2 s da una restituzione.'],en:['Marginal note','Critical shots against the bound or stunned, and on the first shot within 2 s of a return.']},
 fireproof:{tag:'ink',rarity:'rare',it:['Carta ignifuga','Il fuoco ferisce dopo 1,2 s. Una volta per stanza, se ferito, vampata da 4 danni.'],en:['Fireproof paper','Fire hurts only after 1.2 s. Once per room, a hit taken releases a blaze: 4 damage around.']},
 index:{tag:'ink',rarity:'rare',w:.5,it:['Indice sigillato','Scatto nella finestra critica: -15 risonanza, rumore zero per 2 s, cadono i colpi vicini.'],en:['Sealed index','Dashing in the critical window costs 15 resonance: nearby shots drop, no noise for 2 s.']}};
// ---- Rarity: how much a module changes a fight, and so how often it turns up and what it costs
const RARITY={common:{n:1,price:6,c:P.G,it:'Comune',en:'Common'},uncommon:{n:2,price:8,c:P.W,it:'Non comune',en:'Uncommon'},rare:{n:3,price:13,c:'#D99B26',it:'Raro',en:'Rare'}};
const RARK=Object.keys(RARITY);for(const k in MODS)MODS[k].price=RARITY[MODS[k].rarity].price;
// by source, in the order common, uncommon, rare: the pedestal on the way, the guarded room, the order carried out, the counter, the module one starts with
const rarityWeights={path:[60,32,8],relic:[48,38,14],order:[36,42,22],shop:[54,34,12],start:[70,30,0]};
const rarityAt=(src,lv)=>rarityWeights[src].map((w,i)=>i<2?w:w*(1+.15*posOf(lv))*(1+.4*shop('rare')));
// Floor ids as in run.level. Tag weights; `only` marks what a floor alone can offer. The last floor has nothing of its own.
const upgradePoolByFloor=(()=>{const w=(...a)=>Object.fromEntries(TAGK.map((k,i)=>[k,a[i]])),o={0:w(4,2,1,0,2,1,0),4:w(2,1,4,0,2,1,1),5:w(1,2,1,0,4,2,1),6:w(1,1,2,1,1,4,1),7:w(3,1,2,2,1,1,4),1:w(1,4,2,2,1,0,1),2:w(1,1,1,4,2,1,1),3:w(1,1,1,1,1,1,1)};
 return Object.fromEntries(Object.keys(o).map(k=>[k,{weights:o[k],only:Object.keys(MODS).filter(m=>MODS[m].only&&MODS[m].only.includes(+k))}]));})();
// In order of priority: the first wins a contested part of the coat. need: module ids, or a tag that must reach 3 points. '#tag' among the ids: any module of that tag, counted only once the named one is owned.
const SYN=[
 {id:'absent',need:['tar','badge','fuse'],tag:'threshold',zones:['mask','tails'],it:['Uomo assente','Quando scatta il Fusibile o si chiude lo Sguardo, i nemici ti perdono per 3 s.'],en:['Absent man','When the Fuse blows or the Gaze closes, enemies lose you for 3 s.']},
 {id:'workshop',need:['drum','lens','plumb'],tag:'friction',zones:['pads','seams'],it:['Officina chiusa','L’ultimo colpo del caricatore, se critico, libera 4 schegge.'],en:['Closed workshop','The last round of a magazine, if critical, releases 4 splinters.']},
 {id:'delay',need:['pendulum','cullet'],tag:'glass',zones:['trace'],it:['Eco ritardata','A fine finestra critica, fino a 4 proiettili nemici vicini si fermano e tornano indietro.'],en:['Delayed echo','When the critical window ends, up to 4 enemy shots nearby stop and turn back.']},
 {id:'engine',need:['grit','valve'],tag:'friction',zones:['tails'],it:['Freno motore','Ogni nemico attraversato con lo scatto toglie 8 di risonanza.'],en:['Engine brake','Each enemy you dash through takes 8 resonance away.']},
 {id:'permit',need:['seal','notch'],tag:'threshold',zones:['mask'],it:['Nulla osta','Sopra 60 di risonanza lo Sguardo alza il sospetto alla metà.'],en:['Clearance','Above 60 resonance the Gaze raises suspicion at half speed.']},
 {id:'slope',need:['shard','plumb'],tag:'depth',zones:['pads'],it:['Massima pendenza','I colpi restituiti attraversano fino a 4 nemici: +1 danno per ognuno, fino a +3.'],en:['Steepest line','Returned shots pass through up to 4 enemies: +1 damage for each, up to +3.']},
 {id:'frame',need:'stasis',tag:'stasis',zones:['tails'],it:['Fermo immagine','La finestra critica dura 1 s in più.'],en:['Freeze frame','The critical window lasts 1 s longer.']},
 {id:'static',need:'friction',tag:'friction',zones:['pads'],it:['Attrito statico','Nella finestra critica, attraversare un nemico ricarica subito lo scatto.'],en:['Static friction','In the critical window, passing through an enemy readies your dash at once.']},
 {id:'layer',need:'glass',tag:'glass',zones:['mask'],it:['Secondo strato','Nella finestra critica, i primi 3 proiettili che ti sfiorano diventano tuoi.'],en:['Second layer','In the critical window, the first 3 shots that graze you become yours.']},
 {id:'cover',need:'protocol',tag:'protocol',zones:['seams'],it:['Copertura d’ufficio','Una volta per stanza, un colpo subìto alza il sospetto di 12 e non toglie integrità.'],en:['Office cover','Once per room, a hit raises suspicion by 12 and takes no integrity.']},
 {id:'ground',need:'threshold',tag:'threshold',zones:['seams'],it:['Scarico a terra','Uscendo dall’immobilità sopra 60, spendi 20 di risonanza e respingi tutto entro 48 px.'],en:['Earthing','Leaving stillness above 60, you spend 20 resonance and push everything within 48 px away.']},
 {id:'press',need:'depth',tag:'depth',zones:['trace'],it:['Pressione','In soglia e nel Nucleo la prima Sincronizzazione di ogni stanza non costa risonanza.'],en:['Pressure','At the threshold and in the Nucleus, the first Synchrony of each room costs no resonance.']},
 {id:'reflux',need:['ink','#glass'],tag:'ink',zones:['trace'],it:['Inchiostro di ritorno','I colpi restituiti schizzano: 2 danni e rallentamento entro 30 px, +1 danno sui Meditanti.'],en:['Returning ink','Returned shots splash: 2 damage and a slow within 30 px, +1 damage on Sitters.']},
 {id:'vow',need:['index','#stasis'],tag:'ink',zones:['mask'],it:['Voto del silenzio','Ogni Sincronizzazione apre il silenzio dell’Indice, senza costo.'],en:['Vow of silence','Every Synchrony opens the silence of the Index, at no cost.']},
 {id:'ember',need:['fireproof','#threshold'],tag:'ink',zones:['pads'],it:['Carta che cova','Sopra 60 di risonanza i tuoi spari danno fuoco ai nemici: 3 danni in 1,5 s.'],en:['Smouldering paper','Above 60 resonance your shots set enemies alight: 3 damage over 1.5 s.']},
 {id:'file',need:['bookmark','#friction'],tag:'ink',zones:['tails'],it:['Fuori posto','Attraversare un nemico con lo scatto lega per 1 s i nemici minori entro 50 px.'],en:['Misfiled','Dashing through an enemy binds lesser enemies within 50 px for 1 s.']},
 {id:'reading',need:'ink',tag:'ink',zones:['seams'],it:['Sala di lettura','Nelle stanze, dopo 2,5 s senza sparare i nemici ti perdono per 3 s. Di nuovo dopo 12 s.'],en:['Reading room','In rooms, after 2.5 s without firing enemies lose you for 3 s. Again after 12 s.']}];
const SYNX=Object.fromEntries(SYN.map(s=>[s.id,s]));
const UPT={it:{stitch:['Cucitura','+1 punto a un tag di cui hai già un modulo:'],noStitch:'Niente da cucire. Prima portami della stoffa.',next:'PROSSIMO',miss:'manca',active:'SINERGIE ATTIVE',near:'IN CORSO',mods:'MODULI',build:'MODULI E SINERGIE',any:'un modulo',done:'completa',points:'punti',empty:'Nessun modulo. Cerca i piedistalli.',nosyn:'nessuna',on:'SINERGIA',stitched:'cucito',fuse:'Il fusibile salta',covered:'Coperto d’ufficio',lost:'Ti hanno perso'},
 en:{stitch:['Stitch','+1 point to a tag you already own a module of:'],noStitch:'Nothing to stitch. Bring me some cloth first.',next:'NEXT',miss:'missing',active:'ACTIVE SYNERGIES',near:'UNDER WAY',mods:'MODULES',build:'MODULES AND SYNERGIES',any:'a module:',done:'complete',points:'points',empty:'No modules yet. Look for the pedestals.',nosyn:'none',on:'SYNERGY',stitched:'stitched',fuse:'The fuse blows',covered:'Covered by the office',lost:'They have lost you'}};
const UP=k=>UPT[OPT.lang][k],tagName=t=>TAGS[t][OPT.lang];

// ---- Resolver -----------------------------------------------------------------------------------
const owned=(r,k)=>r.acquiredUpgrades.some(q=>q.id===k),has=k=>!!run&&owned(run,k);
const tagPoints=r=>Object.fromEntries(TAGK.map(t=>[t,r.acquiredUpgrades.reduce((n,q)=>n+((q.id==='stitch'?q.tag:(MODS[q.id]||{}).tag)===t?1:0),0)+(r.acquiredPowers.some(q=>q.id===TAGS[t].power)?1:0)]));
const metNeed=(r,k)=>k[0]==='#'?r.acquiredUpgrades.some(q=>MODS[q.id]&&MODS[q.id].tag===k.slice(1)):owned(r,k),needTag=k=>k[0]==='#'?k.slice(1):MODS[k].tag,needName=k=>k[0]==='#'?UP('any')+' '+tagName(k.slice(1)):L2(MODS[k])[0];
const synHave=(r,s,pts)=>Array.isArray(s.need)?s.need.some(k=>k[0]!=='#'&&owned(r,k))?s.need.filter(k=>metNeed(r,k)).length:0:Math.min(3,pts[s.need]),synNeed=s=>Array.isArray(s.need)?s.need.length:3;
function resolveSynergies(r){const points=tagPoints(r),active=[];let next=null;
  for(const s of SYN){const have=synHave(r,s,points),need=synNeed(s);if(have>=need)active.push(s.id);else if(have&&(!next||need-have<next.need-next.have||need-have===next.need-next.have&&have>next.have))next={id:s.id,have,need};}
  return{points,active,next};}
// one synergy per part of the coat; at most two accents on the body, whoever loses its part keeps a dot on the belt
function skinOf(active){const taken={},acc=[],mods=[];for(const id of active){const s=SYNX[id];if(s.zones.some(z=>taken[z])){mods.push({zone:'belt',synergy:id});continue;}for(const z of s.zones){taken[z]=1;mods.push({zone:z,synergy:id});}const c=TAGS[s.tag].c;if(!acc.includes(c)&&acc.length<2)acc.push(c);}
  return mods;}
let synergyResolverState={points:{},active:[],next:null};
const syn=k=>synergyResolverState.active.includes(k);
function refreshSynergies(announce){const was=synergyResolverState.active;synergyResolverState=run?resolveSynergies(run):{points:{},active:[],next:null};if(run){run.activeSynergies=synergyResolverState.active.slice();run.skinModifiers=skinOf(run.activeSynergies);if(announce)for(const k of run.activeSynergies)if(!was.includes(k)){GS.synQ.push(k);troSyn(k);}}
  if(!announce)GS.synQ=[];dressAgent(run?run.skinModifiers:[]);}
const withMod=(id)=>({acquiredUpgrades:run.acquiredUpgrades.concat({id}),acquiredPowers:run.acquiredPowers});
// what a module would do for the build: the synergy it completes, else the nearest one already begun that it moves on
function helps(id){const r=withMod(id),p0=synergyResolverState.points,p1=tagPoints(r);let b=null;for(const s of SYN){if(syn(s.id))continue;const h0=synHave(run,s,p0),h1=synHave(r,s,p1),need=synNeed(s);if(h1<=h0)continue;const q={id:s.id,have:h1,need,done:h1>=need,begun:h0>0};if(!b||q.done>b.done||q.done===b.done&&(q.begun>b.begun||q.begun===b.begun&&need-h1<b.need-b.have))b=q;}return b;}

// ---- Offers ---------------------------------------------------------------------------------------
const poolAt=lv=>Object.keys(MODS).filter(k=>!owned(run,k)&&(!MODS[k].only||MODS[k].only.includes(lv))&&(!MODS[k].when||MODS[k].when(run)));
// the floor decides the tag, the source decides the rarity among the modules of that tag still to be had
function pickMods(r,lv,n,first,src='path'){const out=[],Q=rarityAt(src,lv),W=upgradePoolByFloor[lv].weights;let pool=poolAt(lv);
  const take=l=>{if(!l.length)return false;const ts=TAGK.filter(t=>l.some(k=>MODS[k].tag===t)),sum=ts.reduce((s,t)=>s+(W[t]||.001),0);let x=r()*sum,t=ts[ts.length-1];for(const q of ts){x-=W[q]||.001;if(x<0){t=q;break;}}const c=l.filter(q=>MODS[q].tag===t),rs=RARK.filter((q,i)=>Q[i]>0&&c.some(m=>MODS[m].rarity===q));let O=q=>Q[RARK.indexOf(q)]*Math.max(...c.filter(m=>MODS[m].rarity===q).map(m=>MODS[m].w||1)),z=r()*rs.reduce((s,q)=>s+O(q),0),v=rs[rs.length-1];for(const q of rs){z-=O(q);if(z<0){v=q;break;}}const u=v?c.filter(q=>MODS[q].rarity===v):c;let y=r()*u.reduce((s,q)=>s+(MODS[q].w||1),0),k=u[u.length-1];for(const q of u){y-=MODS[q].w||1;if(y<0){k=q;break;}}out.push(k);pool=pool.filter(q=>q!==k);return true;};
  if(first)take(pool.filter(k=>first(k)&&(W[MODS[k].tag]>0)));
  while(out.length<n){const used=out.map(k=>MODS[k].tag),live=pool.filter(k=>W[MODS[k].tag]>0);if(!take(live.filter(k=>!used.includes(MODS[k].tag)))&&!take(live)&&!take(pool))break;}
  return out;}
// two offers in a row that move no synergy along, from the second floor on: the third one does. The last floor looks for what completes one.
function offerMods(key,n,quiet,src){const r=RNG(run.seed+'mod'+key),lv=run.level,moves=k=>{const h=helps(k);return!!h&&h.begun;};
  const o=pickMods(r,lv,n,lv===LAST?k=>{const h=helps(k);return!!h&&h.done;}:posOf(lv)>0&&run.upgradeMiss>=2?moves:null,src);
  if(!quiet)run.upgradeMiss=o.some(moves)?0:run.upgradeMiss+1;return r.shuffle(o);}
const offerSize=()=>2+shop('choice');
function pedOffer(q){if(q.done)return[];const n=q.opts?q.opts.length:0,left=(q.opts||[]).filter(k=>MODS[k]&&!has(k));if(!n||left.length<n){const more=offerMods(run.level+'|'+L.cur+(n?'+'+run.acquiredUpgrades.length:''),Math.max(n,offerSize()),n>0,rm.type==='relic'?'relic':'path');q.opts=left.concat(more.filter(k=>!left.includes(k)&&!left.some(j=>MODS[j].tag===MODS[k].tag))).slice(0,Math.max(n,offerSize()));if(!q.opts.length)q.opts=left.concat(more).slice(0,1);if(!q.opts.length)q.done=true;}return q.opts;}
// the first module of each floor also widens the coat: +1 maximum integrity, 2 recovered
function gainUpgrade(id,tag){if(MODS[id]&&!run.acquiredUpgrades.some(q=>MODS[q.id]&&q.floor===run.level)){run.max++;run.hp=Math.min(run.max,run.hp+2);if(pl)float('+1',pl.x,pl.y-28,P.W);}run.acquiredUpgrades.push(id==='stitch'?{id,tag,floor:run.level}:{id,floor:run.level});AU.play('relic');troMax('coat',run.acquiredUpgrades.filter(q=>MODS[q.id]&&q.floor>=0).length);if(id==='drum'&&pl)pl.ammo=Math.min(magSize(),pl.ammo+4);refreshSynergies(true);}
// the tag a stitch would go to: owned, not stitched yet, and the closest to three points
function stitchTag(){const p=synergyResolverState.points;return TAGK.filter(t=>p[t]<3&&run.acquiredUpgrades.some(q=>MODS[q.id]&&MODS[q.id].tag===t)&&!run.acquiredUpgrades.some(q=>q.id==='stitch'&&q.tag===t)).sort((a,b)=>p[b]-p[a])[0]||null;}

// ---- Rules read by the loop ---------------------------------------------------------------------------
const HOT=60; // the notch several modules wait for
const critTime=()=>Math.min(4.5,SYNC.crit+(has('pendulum')?.5:0)+(syn('frame')?1:0));
// bonuses add up and stop at +100%; the critical and the triple shot come after
const depthBonus=()=>has('plumb')?rm.zone>=2?.2:rm.zone>=1?.1:0:0;
const seenBonus=()=>has('sounding')?Math.min(.3,.03*Object.values(L.rooms).filter(r=>r.seen).length):0;
const dmgBonus=b=>1+Math.min(1,b+depthBonus()+seenBonus());
const critNow=()=>pl.syncCritTimer>0||has('redline')&&pl.res>=80;
const ballast=()=>has('ballast')?.6:1;
function loseSight(){if(syn('absent'))vanish();}
function vanish(){const p=pl;GS.lost={x:p.x,y:p.y,vx:0,vy:0,still:false,stillT:0,moving:false,dash:0,held:0,t:0};float(UP('lost'),p.x,p.y-38,TAGS.threshold.c);}
function blowFuse(){const p=pl;if(!has('fuse')||!p.fuse)return false;p.fuse=false;p.res=70;AU.play('stamp');float(UP('fuse'),p.x,p.y-30,TAGS.threshold.c);spark(p.x,p.y-9,12,[TAGS.threshold.c,P.W],90,.4);loseSight();return true;}
// passing through someone with a dash
function dashThrough(){fileAway();const p=pl,cut=has('grit'),eng=syn('engine'),st=syn('static')&&p.syncCritTimer>0;if(!cut&&!eng&&!st)return;
  for(const e of ents)if(!e.under&&!e.wired&&dist(e.x,e.y-6,p.x,p.y-6)<16){e.wired=.4;if(cut)hitEnemy(e,3*dmgBonus(0),'d');if(eng)loseRes(8);if(st&&p.dashCd>0){p.dashCd=0;spark(p.x,p.y-4,6,[TAGS.friction.c,P.W],70,.25);}}}
// the end of the critical window: a few shots still in the air stop, then go home
function delayEcho(){const p=pl;if(!syn('delay'))return;bul.filter(b=>b.o==='e'&&!b.h&&!b.dead&&canReflect(b)&&dist(b.x,b.y,p.x,p.y-9)<90).sort((a,b)=>dist(a.x,a.y,p.x,p.y-9)-dist(b.x,b.y,p.x,p.y-9)).slice(0,4).forEach(b=>{b.o='r';b.reflected=true;b.wait=.5;b.d=b.resid&&has('cullet')?3:2;b.r=Math.max(b.r,3);b.tk=0;b.hom=0;b.hs=null;b.crit=false;b.d*=dmgBonus(0);pierceOf(b);AU.play('freeze');});}
function pierceOf(b){b.pierce=syn('slope')?3:has('shard')?1:0;b.up=syn('slope')?3:0;b.skip=null;}
function homeward(b){let t=null,m=1e9;for(const e of ents.concat(bosses)){if(e.dead||e.under)continue;const d=dist(e.x,e.y-9,b.x,b.y);if(d<m){m=d;t=e;}}const a=t?Math.atan2(t.y-(t.ch||9)-b.y,t.x-b.x):Math.atan2(b.y-pl.y+9,b.x-pl.x);b.vx=Math.cos(a)*285;b.vy=Math.sin(a)*285;b.t=0;}
function graze(b){const p=pl;if(!syn('layer')||p.syncCritTimer<=0||p.grazed>=3||p.still||!canReflect(b)||dist(b.x,b.y,p.x,p.y-9)>=14)return false;p.grazed++;const a=Math.atan2(p.ay-b.y,p.ax-b.x);b.o='r';b.reflected=true;b.vx=Math.cos(a)*285;b.vy=Math.sin(a)*285;b.crit=true;b.d=(b.resid&&has('cullet')?3:2)*critMul()*dmgBonus(0);pierceOf(b);b.t=0;b.tk=0;b.hom=0;b.hs=null;b.slow=0;b.r=Math.max(b.r,3);AU.play('freeze');spark(b.x,b.y,5,[TAGS.glass.c,P.W],50,.25);return true;}
function splinters(b,skip){for(let i=0;i<4;i++){const a=i*TAU/4+rnd(1);bul.push({x:b.x,y:b.y,vx:Math.cos(a)*240,vy:Math.sin(a)*240,o:'r',d:2,r:3,t:0,k:'orb',skip});}}
function earth(){const p=pl;if(!syn('ground')||p.res<HOT||!GS.fight)return;p.res=Math.max(resFloor(),p.res-20);hz.push({sh:'ring',x:p.x,y:p.y-6,t:0,l:.25,R:48});AU.play('boom');shake(1);
  for(const e of ents){const d=dist(e.x,e.y,p.x,p.y)||1;if(d<48&&!e.stat&&!e.orb){e.kx=(e.x-p.x)/d*190;e.ky=(e.y-p.y)/d*190;}}
  for(const b of bul)if(b.o==='e'&&!b.h){const d=dist(b.x,b.y,p.x,p.y-9)||1;if(d<48){const v=Math.hypot(b.vx,b.vy)||90;b.vx=(b.x-p.x)/d*v;b.vy=(b.y-p.y+9)/d*v;b.hom=0;b.tk=0;b.hs=null;}}}
function roomReset(){const p=pl;p.carbon=p.press=p.office=p.clean=true;p.grazed=0;GS.lost=null;inkReset();if(has('brasslung')&&p.lung&&rm.zone>=2&&run.hp<run.max){p.lung=false;run.hp++;AU.play('relic');float('+1',p.x,p.y-28,TAGS.depth.c);}}
function officeCover(){const p=pl;if(!syn('cover')||!p.office||run.sus+12>=100)return false;p.office=false;addSusRaw(12);p.inv=.9;AU.play('stamp');float(UP('covered'),p.x,p.y-30,P.S);spark(p.x,p.y-9,10,[P.S,TAGS.protocol.c],80);return true;}
// a new synergy: a flash on the coat, its name low on the screen, no pause
function stepUpgrades(dt){stepInk(dt);if(GS.lost&&(GS.lost.t+=dt)>3)GS.lost=null;if(GS.syn){GS.syn.t+=dt;if(GS.syn.t>2.4)GS.syn=null;}else if(GS.synQ.length&&!GS.trans&&!panels.length){GS.syn={id:GS.synQ.shift(),t:0};AU.play('sync');}
  const p=pl;if(syn('delay')){const T=GS.trail||(GS.trail=[]);T.push([p.x,p.y,p.dir,p.fl,agentFrame(p)]);if(T.length>13)T.shift();}else GS.trail=null;
  const tr=zoneSyn('trace');if(tr==='press'||tr==='reflux'){const S=GS.steps||(GS.steps=[]),n=F(p.walk);if(p.moving&&n!==GS.stepN&&n%2){S.push([p.x+(n%4>1?2:-2),p.y,GS.t]);if(S.length>3)S.shift();}GS.stepN=n;}else GS.steps=null;}
