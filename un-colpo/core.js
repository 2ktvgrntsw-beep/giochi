// Un colpo: simulazione pura, nessuna grafica. Unità: m, s, m/s, mrad.
// L'origine è il centro della zona del bersaglio; x = destra, y = alto, z = verso il tiratore, che sta in (0, h, d).
// armi: v velocità iniziale, k resistenza dell'aria (1/m), disp raggio del cono di dispersione, osc oscillazione della mira,
// fov campo verticale in gradi, tac mrad per tacca, z alzo iniziale, max alzo massimo, pas passo dell'alzo, rit ritardo dello scatto
// Velocità e resistenze sono vicine a quelle reali per le armi storiche, inventate per quelle future.
const ARMI=[
 {id:'arco',n:'Arco lungo',e:0,anno:'1350',costo:0,v:58,k:.002,disp:2.4,osc:8,fov:13,tac:10,z:30,max:80,pas:1,rit:0,d:'Lento e curvo: conta tutto, anche un metro di alzo.'},
 {id:'balestra',n:'Balestra',e:0,anno:'1400',costo:200,v:95,k:.002,disp:1.5,osc:5,fov:10,tac:10,z:40,max:130,pas:1,rit:0,d:'Più tesa e più stabile dell’arco.'},
 {id:'baker',n:'Fucile Baker',e:1,anno:'1800',costo:330,v:370,k:.003,disp:.85,osc:3,fov:5,tac:2,z:100,max:260,pas:5,rit:.12,d:'Pietra focaia: tra grilletto e sparo passa un attimo. Il vento lo sposta molto.'},
 {id:'whitworth',n:'Whitworth',e:2,anno:'1857',costo:560,v:410,k:.0012,disp:.42,osc:1.6,fov:3.1,tac:1,z:200,max:600,pas:10,rit:0,d:'Canna esagonale, preciso per la sua epoca.'},
 {id:'sharps',n:'Sharps 1874',e:2,anno:'1874',costo:700,v:430,k:.00095,disp:.32,osc:1.2,fov:2.4,tac:1,z:300,max:800,pas:10,rit:0,d:'Palla pesante: arriva lontano, ma con calma.'},
 {id:'mosin',n:'Mosin 1891/30',e:3,anno:'1932',costo:1000,v:865,k:.00085,disp:.25,osc:.9,fov:1.8,tac:1,z:300,max:1000,pas:10,rit:0,d:'Il doppio della velocità: metà del tempo di volo.'},
 {id:'m40',n:'M40',e:4,anno:'1966',costo:1750,v:790,k:.00065,disp:.16,osc:.6,fov:1.15,tac:.5,z:500,max:1300,pas:10,rit:0,d:'Otturatore scorrevole e buona ottica: molto preciso.'},
 {id:'barrett',n:'Barrett M82',e:5,anno:'1982',costo:3000,v:853,k:.00045,disp:.13,osc:.42,fov:.72,tac:.5,z:900,max:2000,pas:25,rit:0,tele:1,d:'Calibro 12,7: sente poco il vento. Ha il telemetro.'},
 {id:'m200',n:'CheyTac M200',e:5,anno:'2001',costo:3400,v:920,k:.00035,disp:.085,osc:.3,fov:.52,tac:.2,z:1200,max:2600,pas:25,rit:0,tele:1,d:'Nato per superare i 1500 metri. Ha il telemetro.'},
 {id:'guidato',n:'Fucile a guida',e:6,anno:'2060',costo:5300,v:950,k:.0003,disp:.05,osc:.22,fov:.4,tac:.2,z:1800,max:3500,pas:50,rit:0,tele:1,guida:1,d:'Il proiettile segue il mirino: dopo lo sparo continua a trascinare.'},
 {id:'gauss',n:'Fucile Gauss',e:6,anno:'2090',costo:6000,v:2600,k:.0002,disp:.035,osc:.17,fov:.32,tac:.1,z:2200,max:5000,pas:50,rit:0,tele:1,d:'Accelerazione magnetica: quasi tre volte più veloce.'},
 {id:'laser',n:'Laser',e:7,anno:'2190',costo:9500,v:0,k:0,disp:.012,osc:.13,fov:.24,tac:.1,z:3000,max:9999,pas:50,rit:0,tele:1,laser:1,d:'Nessuna caduta e nessun anticipo, ma il raggio parte solo dopo 0,8 secondi: tieni ferma la mira.'}];
const CARICA=.8,ALLARME=25;
// migliorie: 3 livelli ciascuna, effetto calcolato da stat()
const MIGL=[
 {n:'Precisione',cosa:'Restringe il cono in cui cade il colpo.',f:[1,.82,.67,.55],k:'disp'},
 {n:'Stabilità',cosa:'La mira oscilla meno.',f:[1,.8,.63,.5],k:'osc'},
 {n:'Ottica',cosa:'Ingrandisce di più il bersaglio.',f:[1,.87,.76,.66],k:'fov'},
 {n:'Velocità',cosa:'Accorcia il volo: meno caduta, meno vento, meno anticipo.',f:[1,1.06,1.12,1.18],k:'v'}];
const COSTO_M=[.18,.28,.42];
const EPOCHE=[
 {n:'Medioevo',a:'1350'},{n:'Napoleone',a:'1809'},{n:'Frontiera',a:'1878'},{n:'Macerie',a:'1943'},
 {n:'Guerra fredda',a:'1968'},{n:'Oggi',a:'2020'},{n:'Metropoli',a:'2090'},{n:'Luna',a:'2190'}];
const premio=e=>Math.round(120*1.72**e/10)*10;
const prezzoM=(i,l)=>Math.round(Math.max(150,ARMI[i].costo)*COSTO_M[l]/10)*10;
const stat=(i,up=[0,0,0,0])=>{const a={...ARMI[i]};MIGL.forEach((m,j)=>a[m.k]*=m.f[up[j]]);return a};
// scatole piene, [x, y base, z, larghezza, altezza, profondità, stile]: fermano i proiettili e disegnano la scena
const MONDI=[
 [[0,0,-15,76,9,3,'pietra'],[-23,0,-14,8,15,8,'pietra'],[23,0,-14,8,15,8,'pietra'],[0,0,-14.5,11,13,4,'pietra'],[-9,0,-5,3,1,1.4,'legno'],[10,0,-6,3.4,1,1.4,'legno']],
 [[-17,0,-13,12,5,8,'casa'],[18,0,-17,6,12,6,'mulino'],[18,6,-13.2,7,.25,2,'legno'],[7,0,-7,3,1.1,1.6,'legno'],[-3,0,-9,3.6,1.2,1.2,'sacchi']],
 [[-21,0,-11,12,7,8,'saloon'],[-8,0,-11,11,9,8,'saloon2'],[4.5,0,-11,11,6,8,'saloon3'],[17,0,-11,12,8,8,'saloon'],[-8,4,-5.9,11,.25,2,'legno'],[-2,0,-5.7,50,.25,2.4,'legno'],[-14,0,-1,.2,1.1,.2,'legno']],
 [[-19,0,-10,14,9,1,'rovina'],[-4,0,-13,9,6,1,'rovina'],[12,0,-10,14,11,1,'rovina'],[12,5,-8.4,14,.35,2.2,'cemento'],[2.5,0,-4,4,1,1.6,'macerie'],[-11,0,-3,3,.8,1.5,'macerie'],[28,0,-15,6,19,6,'rovina']],
 [[-17,0,-13,24,18,8,'palazzo'],[11,0,-13,22,23,8,'palazzo2'],[11,6.5,-8.1,7,.25,1.8,'cemento'],[-17,9.5,-8.1,7,.25,1.8,'cemento'],[0,0,-1,1,3,.6,'cemento']],
 [[-19,0,-9,12,2.6,2.5,'cont0'],[-19,2.6,-9,12,2.6,2.5,'cont1'],[-5,0,-10,12,2.6,2.5,'cont2'],[17,0,-9,12,2.6,2.5,'cont3'],[17,2.6,-9,12,2.6,2.5,'cont0'],[17,5.2,-9,12,2.6,2.5,'cont2'],[0,0,-34,100,10,12,'nave'],[27,10,-34,10,9,8,'plancia']],
 [[-20,0,-15,13,46,10,'torre'],[18,0,-17,14,60,10,'torre2'],[0,0,-34,18,75,10,'torre'],[0,7,-9,30,.4,2.6,'metallo'],[-14,0,-9,1,7,1,'metallo'],[14,0,-9,1,7,1,'metallo']],
 [[-15,0,-10,15,4,7,'modulo'],[11,0,-12,11,6,8,'modulo'],[0,0,-14,6,3,3,'modulo']]];
// attori. m = moto: ['via',x1,z1,x2,z2,velocità,sosta] avanti e indietro; ['giro',raggio,velocità angolare,quota]; ['pend',ampiezza,periodo]; ['su',altezza,velocità,sosta]
const uomo=(x,z,o={})=>({k:'uomo',x,y:0,z,...o}),cosa=(k,x,y,z,r,o={})=>({k,x,y,z,r,...o});
const T={tg:1};
// livello: e epoca, a arma consigliata, d distanza del centro zona, w vento (+ verso destra), raf raffica, noto=0 se la distanza va ricavata
const LIVELLI=[
 // 1. Medioevo
 {e:0,n:'La mela',a:'arco',d:30,h:3,w:0,t:'Colpisci la mela, non il paggio che la tiene sulla testa.',at:[uomo(0,0,{c:'#5b7fb0',hat:0}),cosa('mela',0,1.9,0,.13,T),uomo(-5,-3,{c:'#7a6a4a',hat:'elmo'}),uomo(5.5,-2,{c:'#7a6a4a',hat:'elmo'})]},
 {e:0,n:'Il ponte levatoio',a:'arco',d:34,h:3,w:0,t:'Trancia il nodo della fune che regge il ponte levatoio: è sopra la porta, 12 metri oltre il centro del cortile.',noto:0,hint:'Il centro del cortile è a 34 m.',at:[cosa('nodo',0,6.5,-12,.2,T),uomo(-4,-6,{c:'#8c8577',hat:'elmo'})]},
 {e:0,n:'Il capitano',a:'arco',d:45,h:4,w:3,t:'Il capitano è l’unico con il mantello rosso e il cappello nero. Attento: un soldato ha il mantello rosso, ma l’elmo.',at:[uomo(-7,-1,{c:'#a8322a',hat:'elmo'}),uomo(-2,-3,{c:'#3f5f8c',hat:'nero'}),uomo(3,0,{c:'#a8322a',hat:'nero',tg:1}),uomo(8,-2,{c:'#3f5f8c',hat:'elmo'}),uomo(0,-7,{c:'#7a6a4a',hat:'elmo'})]},
 {e:0,n:'La lanterna',a:'balestra',d:62,h:4,w:-4,t:'La lanterna oscilla sul palo. Spegnila: il convoglio passerà al buio.',at:[cosa('lanterna',-3,3.4,0,.2,{tg:1,m:['pend',.7,3.4]}),uomo(-1,-2,{c:'#7a6a4a',hat:'elmo'}),uomo(6,-4,{c:'#7a6a4a',hat:'elmo'})]},
 {e:0,n:'Il ladro di corte',a:'balestra',d:75,h:5,w:5,t:'Il ladro ha il sacco giallo e si nasconde dietro un banco: spunta solo la testa. Gli altri mercanti hanno sacchi marroni.',noto:0,hint:'Le mura sono a 88 m: lui è 15 metri più vicino a te.',at:[uomo(2,0,{c:'#4f6b45',hat:0,it:'saccoG',tg:1,testa:1}),uomo(-6,-3,{c:'#4f6b45',hat:0,it:'saccoM'}),uomo(6,-4,{c:'#7b5a3c',hat:0,it:'saccoM'}),uomo(9,-2,{c:'#4f6b45',hat:'nero',it:'saccoM'}),uomo(-10,-5,{c:'#6b4a6b',hat:0})],b:[[2,0,.7,2.4,1.4,.8,'legno']]},
 // 2. Napoleone
 {e:1,n:'Polvere da sparo',a:'baker',d:110,h:6,w:0,t:'Fai saltare il barile di polvere, quello con la fascia rossa.',at:[cosa('barile',2,.6,-3,.38,{tg:1}),cosa('barileN',-1,.6,-4,.38),cosa('barileN',5,.6,-5,.38),uomo(-6,-3,{c:'#2f4a86',b:'#e8e2d0',hat:'shako'}),uomo(9,-2,{c:'#2f4a86',b:'#e8e2d0',hat:'shako'})]},
 {e:1,n:'L’ufficiale',a:'baker',d:130,h:7,w:3,t:'L’ufficiale ha la giacca blu e il bicorno. I soldati hanno lo shakò; il medico ha il bicorno, ma la giacca bianca.',at:[uomo(-3,-1,{c:'#2f4a86',b:'#e8e2d0',hat:'bicorno',tg:1}),uomo(-8,-2,{c:'#2f4a86',b:'#e8e2d0',hat:'shako'}),uomo(1.5,-4,{c:'#2f4a86',b:'#e8e2d0',hat:'shako'}),uomo(6,-1,{c:'#e6e1d6',b:'#5a4a3a',hat:'bicorno'}),uomo(10,-4,{c:'#2f4a86',b:'#e8e2d0',hat:'shako'})]},
 {e:1,n:'La bandiera',a:'baker',d:150,h:8,w:-4,t:'Trancia il nodo in cima al pennone: la bandiera cadrà e il reparto si fermerà.',at:[cosa('bandiera',4,7,-4,.24,T),uomo(3,-3,{c:'#2f4a86',b:'#e8e2d0',hat:'shako'}),uomo(-6,-3,{c:'#2f4a86',b:'#e8e2d0',hat:'shako'})]},
 {e:1,n:'Le due sentinelle',a:'baker',d:145,h:8,w:4,t:'Due bersagli: le sentinelle con il pennacchio rosso. Dopo il primo sparo hai pochi secondi per il secondo.',at:[uomo(-6,-1,{c:'#4b6b3f',b:'#cfc6ad',hat:'shakoR',tg:1}),uomo(5,-1,{c:'#4b6b3f',b:'#cfc6ad',hat:'shakoR',tg:1}),uomo(-1,-4,{c:'#4b6b3f',b:'#cfc6ad',hat:'shako'}),uomo(10,-5,{c:'#4b6b3f',b:'#cfc6ad',hat:'shako'})]},
 {e:1,n:'La spia del mulino',a:'baker',d:180,h:9,w:-3,t:'La spia, in cappotto verde, fa segnali dal ballatoio del mulino.',noto:0,hint:'La fattoria a sinistra è a 190 m. Il ballatoio è 3 metri più indietro.',at:[uomo(18,-13.2,{y:6.25,c:'#3f6b45',hat:'nero',tg:1}),uomo(-6,-4,{c:'#7b5a3c',hat:'nero'}),uomo(3,-5,{c:'#3f6b45',hat:0})]},
 // 3. Frontiera
 {e:2,n:'Tre bottiglie',a:'whitworth',d:220,h:8,w:0,t:'Tre bersagli: le bottiglie verdi sulla staccionata. Non toccare quelle marroni.',at:[-4,-2,0,2,4,6].map((x,i)=>cosa(i%2?'bottigliaV':'bottigliaM',x,1.3,0,.15,i%2?T:{no:1})).concat([uomo(9,-2,{c:'#7b5a3c',hat:'cowboy'})]),b:[[1,0,0,12,1.13,.2,'legno']]},
 {e:2,n:'Il baro',a:'whitworth',d:270,h:9,w:3,t:'Il baro è sul balcone, con gilet viola e cilindro. Il pianista ha il cilindro, ma è vestito di nero.',at:[uomo(-6,-5.9,{y:4.25,c:'#6b3f8c',hat:'cilindro',tg:1}),uomo(-3.6,-5.9,{y:4.25,c:'#26242a',hat:'cilindro'}),uomo(1,-3,{c:'#6b3f8c',hat:'cowboy'}),uomo(9,-3,{c:'#8c5a3c',hat:'cowboy'})]},
 {e:2,n:'La grazia',a:'whitworth',d:250,h:9,w:-3,t:'È innocente. Trancia il nodo della corda sopra di lui, senza colpirlo.',at:[cosa('corda',2,3.6,-1,.17,{tg:1,m:['pend',.25,3]}),uomo(2,-1,{y:.8,c:'#c9bfa8',hat:0}),uomo(-4,-3,{c:'#26242a',hat:'cowboy'}),uomo(7,-3,{c:'#5a6b7a',hat:'cowboy'})],b:[[2,0,-1,2.4,.8,2,'legno']]},
 {e:2,n:'L’ostaggio',a:'sharps',d:350,h:11,w:4,t:'Il bandito con il fazzoletto rosso si fa scudo di un ostaggio. Hai libera solo la testa, a destra di quella dell’ostaggio.',at:[uomo(.34,-2.5,{c:'#3c3630',hat:'cowboyB',it:'fazR',tg:1,testa:1}),uomo(-.06,-2,{c:'#b08a5a',hat:0}),uomo(-8,-3,{c:'#8c5a3c',hat:'cowboyB'}),uomo(7,-3.5,{c:'#3c3630',hat:'cowboy'})]},
 {e:2,n:'Dinamite',a:'sharps',d:430,h:13,w:-4,raf:.3,t:'Sul carro fermo davanti alla banca c’è una cassa rossa di dinamite. Falla esplodere. Il vento va a raffiche.',noto:0,hint:'I portici sono a 436 m, il carro è 5 metri più vicino a te.',at:[cosa('carro',2,1.3,-1,.36,T),uomo(-10,-4,{c:'#7b5a3c',hat:'cowboy'}),uomo(11,-4,{c:'#5a6b7a',hat:'cowboy'})]},
 // 4. Macerie
 {e:3,n:'Il riflettore',a:'mosin',d:380,h:14,w:0,t:'Spegni il riflettore sulla torre a destra.',noto:0,hint:'Il muro della casa con il solaio è a 390 m; il riflettore è 2 metri più indietro.',at:[cosa('faro',28,19.7,-12.4,.42,T),uomo(-4,-4,{c:'#5f6652',hat:'elmetto'}),uomo(6,-5,{c:'#5f6652',hat:'elmetto'})]},
 {e:3,n:'La mappa',a:'mosin',d:430,h:15,w:4,t:'L’ufficiale ha il berretto e una mappa in mano. Il portaordini ha il berretto, ma nessuna mappa.',at:[uomo(-1,-2,{c:'#6b6a55',hat:'berretto',it:'mappa',tg:1}),uomo(6,-3,{c:'#6b6a55',hat:'berretto'}),uomo(-9,-5,{c:'#5f6652',hat:'elmetto'}),uomo(9,-8.4,{y:5.35,c:'#5f6652',hat:'elmetto',it:'mappa'})]},
 {e:3,n:'Silenzio radio',a:'mosin',d:470,h:16,w:-5,raf:.35,t:'La radio da campo è sul solaio, accanto all’operatore. Distruggi la radio, non l’uomo. Il vento va a raffiche.',at:[cosa('radio',10,5.7,-8,.3,T),uomo(11.4,-8.4,{y:5.35,c:'#5f6652',hat:'elmetto'}),uomo(-8,-4,{c:'#5f6652',hat:'elmetto'})]},
 {e:3,n:'I manichini',a:'mosin',d:520,h:17,w:3,t:'Dietro i sacchi ci sono quattro elmetti, ma tre sono manichini. Il cecchino vero ogni tanto si sposta.',at:[uomo(-15.5,-6,{c:'#5f6652',hat:'elmetto'}),uomo(-9,-6,{y:-.3,c:'#5f6652',hat:'elmetto'}),uomo(-3,-6,{y:-.3,c:'#5f6652',hat:'elmetto'}),uomo(6.4,-6,{y:-.3,c:'#5f6652',hat:'elmetto',tg:1,m:['via',6.1,-6,6.8,-6,.35,3]}),uomo(11,-6,{y:-.3,c:'#5f6652',hat:'elmetto'})],b:[[-9,0,-5.4,2.6,.75,.5,'sacchi'],[-3,0,-5.4,2.6,.75,.5,'sacchi'],[6.4,0,-5.4,2.6,.75,.5,'sacchi'],[11,0,-5.4,2.6,.75,.5,'sacchi']]},
 {e:3,n:'I due genieri',a:'mosin',d:590,h:18,w:-4,t:'Due bersagli: i genieri con il detonatore giallo. Il terzo geniere ha solo una borsa.',noto:0,hint:'Un uomo è alto 1,8 m senza cappello. Misuralo nel mirino e regola l’alzo finché le tacche indicate a sinistra coincidono.',at:[uomo(-7,0,{c:'#6b6a55',hat:'elmetto',it:'detG',tg:1}),uomo(4,0,{c:'#6b6a55',hat:'elmetto',it:'detG',tg:1}),uomo(-2,-3,{c:'#6b6a55',hat:'elmetto',it:'borsaM'}),uomo(9,-6,{c:'#5f6652',hat:'elmetto'})]},
 // 5. Guerra fredda
 {e:4,n:'Lo scambio',a:'m40',d:540,h:20,w:0,t:'Tre uomini in cappotto grigio. Il corriere è quello con la valigetta rossa.',at:[uomo(-4,0,{c:'#6d7078',hat:'fedora',it:'valN'}),uomo(1.8,-1,{c:'#6d7078',hat:'fedora',it:'valR',tg:1}),uomo(8,-3,{c:'#6d7078',hat:'fedora'}),uomo(-9,-4,{c:'#3f4a5f',hat:0})]},
 {e:4,n:'La microspia',a:'m40',d:620,h:22,w:4,t:'La microspia è la scatoletta con la luce rossa sul balcone a sinistra, al terzo piano.',at:[cosa('spia',-15.4,10.2,-7.6,.2,T),uomo(-18,-8.1,{y:9.75,c:'#8c3f3f',hat:0}),uomo(4,-3,{c:'#3f4a5f',hat:'fedora'})]},
 {e:4,n:'Tre secondi',a:'m40',d:690,h:24,w:-3,t:'Il disertore si ferma tre secondi allo scoperto, poi rientra piano dietro il pilastro. Ha la sciarpa gialla.',at:[uomo(0,-2,{c:'#6d7078',hat:'fedora',it:'fazG',tg:1,m:['via',0,-2,1.5,-2,.6,3]}),uomo(-7,-3,{c:'#6d7078',hat:'fedora',it:'fazR'}),uomo(9,-4,{c:'#6d7078',hat:'fedora',m:['via',9,-4,-6,-4,1.2,2]})]},
 {e:4,n:'Buio in strada',a:'m40',d:740,h:25,w:5,raf:.3,t:'Tre bersagli: spegni i tre lampioni e l’agente potrà fuggire al buio.',at:[cosa('lampione',12,5.2,-3,.27,T),cosa('lampione',-2,5.2,-3,.27,T),cosa('lampione',-15,5.2,-3,.27,T),uomo(7,-3,{c:'#3f4a5f',hat:'berretto'})]},
 {e:4,n:'Il sosia',a:'m40',d:830,h:28,w:-4,t:'Tre uomini identici con l’ombrello. L’originale è l’unico che lo tiene chiuso.',noto:0,hint:'I palazzi sono a 839 m. L’originale è 9 metri più vicino a te.',at:[uomo(0,0,{c:'#26242a',hat:'fedora',it:'ombrelloC',tg:1}),uomo(-5,-2,{c:'#26242a',hat:'fedora',it:'ombrello'}),uomo(6,-1,{c:'#26242a',hat:'fedora',it:'ombrello'}),uomo(-10,-4,{c:'#6d7078',hat:'fedora'}),uomo(10,-5,{c:'#8c3f3f',hat:0})]},
 // 6. Oggi
 {e:5,n:'Il motoscafo',a:'barrett',d:900,h:28,w:0,mare:1,t:'Il motoscafo ormeggiato si dondola sull’onda. Colpisci il motore, la parte nera a poppa, non il pilota.',at:[cosa('barca',0,1.1,4,.42,{tg:1,m:['pend',.9,9]}),uomo(4,-3,{c:'#d8a03c',hat:'casco'})]},
 {e:5,n:'Il drone',a:'barrett',d:1050,h:30,w:4,t:'Il drone con la luce rossa sta filmando il porto. Quello con la luce verde è nostro.',at:[cosa('droneR',0,9,0,.4,{tg:1,m:['giro',1.2,.35,.3]}),cosa('droneV',7,11,-4,.4,{no:1,m:['giro',1,-.4,.3]}),uomo(-4,-4,{c:'#d8a03c',hat:'casco'})]},
 {e:5,n:'Il trafficante',a:'barrett',d:1200,h:34,w:-5,raf:.3,t:'Completo bianco e occhiali scuri, in piedi sui container. Il vicino ha il completo bianco, ma il casco giallo.',at:[uomo(-19,-9,{y:5.2,c:'#ece8df',b:'#ece8df',hat:0,it:'occhiali',tg:1}),uomo(-14.6,-9,{y:5.2,c:'#ece8df',b:'#ece8df',hat:'casco'}),uomo(3,-3,{c:'#d8a03c',hat:'casco'})]},
 {e:5,n:'Il gancio',a:'m200',d:1450,h:38,w:4,t:'Il gancio della gru dondola con il suo carico. Spezza il gancio.',at:[cosa('gancio',3,10,-3,.32,{tg:1,m:['pend',1.4,6]}),uomo(-6,-3,{c:'#d8a03c',hat:'casco'})]},
 {e:5,n:'La valvola',a:'m200',d:1680,h:42,w:-7,raf:.3,t:'Chiudi la perdita: la valvola rossa è tra due valvole blu, in cima ai container di destra.',at:[cosa('valvolaR',17,8.4,-8.2,.27,T),cosa('valvolaB',15.4,8.4,-8.2,.27,{no:1}),cosa('valvolaB',18.6,8.4,-8.2,.27,{no:1}),uomo(4,-3,{c:'#d8a03c',hat:'casco'})]},
 // 7. Metropoli
 {e:6,n:'Occhi rossi',a:'guidato',d:1900,h:46,w:5,t:'Tre bersagli: gli androidi fuori controllo hanno gli occhi rossi. Gli altri li hanno azzurri.',at:[[-9,-2,0],[-5,-3,1],[-1,-1,0],[3,-3,1],[6,-1,0],[10,-3,1]].map(([x,z,c])=>uomo(x,z,{c:'#aeb6c2',and:c?'#ff3322':'#5fd4ff',...(c?T:{})}))},
 {e:6,n:'Lo sciame',a:'guidato',d:2100,h:50,w:-6,t:'Cinque droni in volo. Quello che comanda ha la luce gialla.',at:[cosa('droneG',0,12,0,.42,{tg:1,m:['giro',2.2,.4,.5]}),...[0,1,2,3].map(i=>cosa('droneR',[-6,6,-3,4][i],[10,14,15,9][i],-3,.42,{no:1,m:['giro',1.5,[.25,-.3,-.25,.3][i],.4]}))]},
 {e:6,n:'La fessura',a:'gauss',d:2300,h:20,w:4,t:'Il nodo energetico azzurro è dietro due lastre: si passa solo dalla fessura in mezzo.',at:[cosa('nucleo',0,2.2,-5,.3,T),uomo(6,-4,{c:'#aeb6c2',and:'#5fd4ff'})],b:[[-2.4,0,-3.4,4,4.6,.3,'metallo'],[2.4,0,-3.4,4,4.6,.3,'metallo']]},
 {e:6,n:'Gli ologrammi',a:'gauss',d:2500,h:56,w:-5,t:'Quattro senatori uguali sulla piazza: tre sono ologrammi. Gli ologrammi non fanno ombra.',at:[uomo(-7,1,{c:'#7a2f4f',hat:0,holo:1}),uomo(-2,2,{c:'#7a2f4f',hat:0,holo:1}),uomo(4,1,{c:'#7a2f4f',hat:0,tg:1}),uomo(9,3,{c:'#7a2f4f',hat:0,holo:1})]},
 {e:6,n:'L’ascensore',a:'gauss',d:2750,h:60,w:7,raf:.35,t:'L’ascensore esterno sale e scende, con una sosta in basso e una in alto. Colpisci il contrappeso arancione sotto la cabina.',at:[cosa('ascensore',-9,4,-8,.4,{tg:1,m:['su',16,1.6,4]}),uomo(4,-3,{c:'#aeb6c2',and:'#5fd4ff'})]},
 // 8. Luna
 {e:7,n:'Antenna muta',a:'gauss',d:2600,h:50,w:0,t:'Sulla Luna non c’è vento e si cade sei volte più piano. Distruggi il ricevitore al centro della parabola.',at:[cosa('parabola',11,9.2,-10,.34,T),uomo(-3,-3,{c:'#e4e4e8',hat:'tuta'})]},
 {e:7,n:'Il sabotatore',a:'gauss',d:2900,h:54,w:0,t:'Quattro tute uguali. Il sabotatore ha la fascia arancione e lo zaino nero; un tecnico ha la fascia arancione, ma lo zaino bianco.',at:[uomo(-7,-2,{c:'#e4e4e8',hat:'tuta',fa:'#e8813c',za:'#f4f4f4'}),uomo(0,-1,{c:'#e4e4e8',hat:'tuta',fa:'#e8813c',za:'#1d1d22',tg:1}),uomo(4,-4,{c:'#e4e4e8',hat:'tuta',fa:'#4f8cc9',za:'#1d1d22'}),uomo(9,-3,{c:'#e4e4e8',hat:'tuta',fa:'#4f8cc9',za:'#f4f4f4'})]},
 {e:7,n:'La sonda',a:'laser',d:3200,h:58,w:0,t:'La sonda spia fluttua sopra la base. Il laser è istantaneo, ma va tenuto puntato per 0,8 secondi: seguila.',at:[cosa('sonda',0,15,-2,.42,{tg:1,m:['giro',3,.2,.6]}),uomo(-4,-3,{c:'#e4e4e8',hat:'tuta'})]},
 {e:7,n:'Il cristallo',a:'laser',d:3600,h:62,w:0,t:'Il cristallo viola oscilla nel campo magnetico. Quelli azzurri alimentano la base: non toccarli.',at:[cosa('cristalloV',0,5,-6,.24,{tg:1,m:['pend',.8,5]}),cosa('cristalloA',-2.6,5,-6,.24,{no:1}),cosa('cristalloA',2.6,5,-6,.24,{no:1})]},
 {e:7,n:'L’ultimo colpo',a:'laser',d:4000,h:70,w:0,t:'Il nucleo dell’intelligenza ribelle è dietro uno scudo che scorre avanti e indietro. Aspetta che si apra.',at:[cosa('nucleoR',0,4.6,-10,.3,T),cosa('scudo',0,4.6,-9,1.1,{m:['via',0,-9,3.6,-9,1.6,1.8]}),uomo(-5,-3,{c:'#aeb6c2',and:'#ff3322'}),uomo(6,-3,{c:'#aeb6c2',and:'#ff3322'})]}];
const arma=id=>ARMI.findIndex(a=>a.id===id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ipot=Math.hypot;
// posizione di un attore all'istante t (funzione pura: la simulazione e la grafica usano la stessa)
function posto(a,t){let{x,y,z}=a,dir=0,passo=0;const m=a.m;if(!m)return{x,y,z,dir,passo};
 if(m[0]==='via'){const[,x1,z1,x2,z2,v,s]=m,L=ipot(x2-x1,z2-z1),T_=L/v,c=2*(T_+s);let u=t%c,f;if(u<s)f=0;else if(u<s+T_)f=(u-s)/T_;else if(u<2*s+T_)f=1;else f=1-(u-2*s-T_)/T_;x=x1+(x2-x1)*f;z=z1+(z2-z1)*f;passo=f>0&&f<1?v:0;dir=passo?(u<s+T_?1:-1)*Math.sign(x2-x1||1):0}
 if(m[0]==='giro'){const w=m[2]*t;x+=Math.cos(w)*m[1];z+=Math.sin(w)*m[1]*.6;y+=Math.sin(w*1.7)*m[3];passo=1}
 if(m[0]==='pend'){x+=Math.sin(t*6.2832/m[2])*m[1]}
 if(m[0]==='su'){const T_=m[1]/m[2],c=2*(T_+m[3]);const u=t%c,s=m[3];y+=m[1]*(u<s?0:u<s+T_?(u-s)/T_:u<2*s+T_?1:1-(u-2*s-T_)/T_)}
 return{x,y,z,dir,passo}}
// sfere sensibili di un attore: la prima è il centro da colpire
const sfere=a=>a.k==='uomo'?[[0,1.28,0,.25],[0,1.62,0,.16],[0,.98,0,.23],[0,.62,0,.2],[0,.25,0,.18]]:[[0,0,0,a.r]];
const centro=(a,t)=>{const p=posto(a,t),s=a.mira||(a.testa||a.y<0?[0,1.62,0]:sfere(a)[0]);return[p.x+s[0],p.y+s[1],p.z+s[2]]};
class Tiro{
 constructor(l,w,rnd=Math.random){this.l=l;this.w=w;this.rnd=rnd;this.t=0;this.p=null;this.fine=null;this.at=l.at;this.i=l.at.findIndex(a=>a.tg);this.tg=l.at.map((a,i)=>a.tg?i:-1).filter(i=>i>=0);this.giu=new Set();this.colpi=this.tg.length+(l.e<2?2:1);this.tiri=[];this.allarme=null;this.esito='';this.box=[...MONDI[l.e],...(l.b||[])];this.g=l.e===7?1.62:9.81;this.k=l.e===7?0:w.k;this.fuoco=0;this.eye=[0,l.h,l.d];this.c={}}
 vento(t=this.t){const r=this.l.raf||0;return this.l.e===7?0:this.l.w*(1+r*(.7*Math.sin(t*.9)+.3*Math.sin(t*2.3)))}
 vivi(){return this.tg.filter(i=>!this.giu.has(i))}
 dist(i=this.vivi()[0]??this.i){const c=centro(this.at[i],this.t);return ipot(c[0],c[1]-this.l.h,c[2]-this.l.d)}
 // volo in piano per una distanza: caduta, deriva per 1 m/s di vento, tempo
 volo(d,ang=0,wx=0){if(this.w.laser)return{y:0,x:0,t:0};let x=0,y=0,s=0,vx=0,vy=this.w.v*Math.sin(ang),vs=this.w.v*Math.cos(ang),t=0;const h=1/240;
  while(s<d&&t<30){const f=this.k*ipot(vx-wx,vy,vs),ax=-f*(vx-wx),ay=-f*vy-this.g,as=-f*vs;x+=vx*h+ax*h*h/2;y+=vy*h+ay*h*h/2;s+=vs*h+as*h*h/2;vx+=ax*h;vy+=ay*h;vs+=as*h;t+=h}const e=(s-d)/vs;return{x:x-vx*e,y:y-vy*e,t:t-e}}
 // angolo di alzo per la distanza impostata, e tabella di tiro
 tab(d){if(this.c[d])return this.c[d];let a=0,b=.7;if(!this.w.laser){for(let i=0;i<26;i++){const m=(a+b)/2;this.volo(d,m).y<0?a=m:b=m}}const v=this.volo(d,b,1);return this.c[d]={ang:this.w.laser?0:b,der:v.x/d*1000,t:v.t}}
 dir(yaw,pit){return[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)]}
 // mira = [yaw, pitch] in radianti, 0 verso -z. disp: [angolo, frazione] per i test
 premi(mira,alzo,disp){if(this.p||this.fuoco||this.fine||this.esito||!this.colpi)return false;this.colpi--;this.alzo=alzo;this.disp=disp;this.fuoco=this.w.laser?CARICA:this.w.rit||1e-9;this.mira=mira;return true}
 parti(){const w=this.w,q=this.disp||[this.rnd()*6.2832,Math.sqrt(this.rnd())],r=w.disp/1000*q[1],y=this.mira[0]+Math.cos(q[0])*r,p=this.mira[1]+Math.sin(q[0])*r;this.t0=this.t;this.w0=this.vento();
  if(w.laser){const d=this.dir(y,p);const a=this.eye,b=a.map((v,i)=>v+d[i]*this.l.d*1.6);this.p={pos:a.slice(),v:d,t:0,min:1e9};this.urto(a,b);if(!this.fine)this.chiudi('fuori',b);return}
  const d=this.dir(y,p+(w.guida?0:this.tab(this.alzo).ang));this.p={pos:this.eye.slice(),v:d.map(x=>x*w.v),t:0,min:1e9,tr:[this.eye.slice()]}}
 // dopo ogni colpo: prepara il successivo, o chiude la missione. Dal primo sparo si hanno ALLARME secondi di mira
 avanti(){this.p=null;this.fine=null;if(this.esito)return;if(!this.vivi().length)this.esito='ok';else if(!this.colpi)this.esito='finiti'}
 step(dt){this.t+=dt;if(this.allarme!==null&&!this.p&&!this.fuoco&&!this.esito&&(this.allarme-=dt)<=0){this.allarme=0;this.esito='fuga'}if(this.fuoco){this.fuoco-=dt;if(this.fuoco<=0){this.fuoco=0;this.parti()}return}
  const b=this.p;if(!b||this.fine)return;const w=this.vento(),rel=[b.v[0]-w,b.v[1],b.v[2]],f=this.k*ipot(...rel),a=[-f*rel[0],-f*rel[1]-this.g,-f*rel[2]];
  if(this.w.guida){const d=this.dir(...this.mira),s=(b.pos[2]-this.eye[2])/d[2];const ex=this.eye[0]+d[0]*s-b.pos[0],ey=this.eye[1]+d[1]*s-b.pos[1],vx=d[0]/d[2]*b.v[2],vy=d[1]/d[2]*b.v[2];a[0]+=clamp(ex*60+(vx-b.v[0])*14,-260,260);a[1]+=clamp(ey*60+(vy-b.v[1])*14+this.g,-260,260)}
  const o=b.pos.slice();for(let i=0;i<3;i++){b.pos[i]+=b.v[i]*dt+a[i]*dt*dt/2;b.v[i]+=a[i]*dt}b.t+=dt;this.urto(o,b.pos);if(!this.fine&&(b.pos[2]<-90||b.t>30))this.chiudi('fuori',b.pos)}
 // prima cosa incontrata lungo il tratto a-b
 urto(a,b){const d=b.map((v,i)=>v-a[i]),L2=d[0]**2+d[1]**2+d[2]**2;let best=2,cosa=null;
  this.at.forEach((q,i)=>{if(this.giu.has(i))return;const p=posto(q,this.t);sfere(q).forEach((s,j)=>{const c=[p.x+s[0]-a[0],p.y+s[1]-a[1],p.z+s[2]-a[2]],u=clamp((c[0]*d[0]+c[1]*d[1]+c[2]*d[2])/L2,0,1),e=ipot(c[0]-d[0]*u,c[1]-d[1]*u,c[2]-d[2]*u);if(!q.holo&&e<s[3]&&u<best){best=u;cosa={i,j,e}}})});
  for(const n of this.vivi()){const c=centro(this.at[n],this.t),r=c.map((v,i)=>v-a[i]),u=clamp((r[0]*d[0]+r[1]*d[1]+r[2]*d[2])/L2,0,1),m=[0,1,2].map(i=>a[i]+d[i]*u-c[i]),dm=ipot(...m);if(dm<this.p.min){this.p.min=dm;this.p.err=m;this.p.tm=this.t;this.i=n}}
  for(const q of this.box){let n=0,x=1;const lo=[q[0]-q[3]/2,q[1],q[2]-q[5]/2],hi=[q[0]+q[3]/2,q[1]+q[4],q[2]+q[5]/2];for(let i=0;i<3&&n<=x;i++){if(Math.abs(d[i])<1e-12){if(a[i]<lo[i]||a[i]>hi[i])n=2}else{const s=(lo[i]-a[i])/d[i],e=(hi[i]-a[i])/d[i];n=Math.max(n,Math.min(s,e));x=Math.min(x,Math.max(s,e))}}if(n<=x&&n<best){best=n;cosa={muro:1}}}
  if(d[1]<0){const v=-a[1]/d[1];if(v>=0&&v<=1&&v<best){best=v;cosa={terra:1}}}
  if(cosa){const p=a.map((v,i)=>v+d[i]*best);if(cosa.muro)this.chiudi('muro',p);else if(cosa.terra)this.chiudi('terra',p);else if(this.at[cosa.i].tg){this.colpito=cosa;if(cosa.i!==this.i){this.i=cosa.i;const c=centro(this.at[cosa.i],this.t);this.p.tm=this.t;this.p.err=[p[0]-c[0],p[1]-c[1],0]}this.chiudi('ok',p)}else{this.colpito=cosa;this.chiudi('altro',p)}}}
 chiudi(e,p){const T_=this.at[this.i],c=centro(T_,this.p.tm??this.t);let m=this.p.err;
  // sul bersaglio conta la distanza dal centro nel piano perpendicolare al tiro
  const pr=e==='ok'?ipot(m[0],m[1]):9,r=T_.k==='uomo'?(T_.testa||T_.y<0?.16:.25):T_.r;this.fine={e,p,ok:e==='ok',pr:e==='ok'&&(pr<=r*.5||T_.k==='uomo'&&this.colpito.j===1),dx:m[0],dy:m[1],t:this.p.t};
  if(!this.w.laser&&e!=='ok'){const c0=centro(T_,this.t0);this.fine.moto=c[0]-c0[0];this.fine.vento=this.tab(Math.round(this.dist(this.i))).der*this.w0*this.dist(this.i)/1000;this.fine.dist=this.dist(this.i)}
  this.fine.i=this.i;this.tiri.push(this.fine);if(e==='ok')this.giu.add(this.i);else if(e==='altro'&&(this.at[this.colpito.i].k==='uomo'||this.at[this.colpito.i].no))this.esito='sbagliato';
  if(this.allarme===null)this.allarme=ALLARME}
 stelle(){const ok=this.esito==='ok',b=this.tiri.filter(f=>f.ok);return[ok,ok&&b.every(f=>f.pr),ok&&this.tiri.length===this.tg.length].map(x=>x?1:0)}
}
