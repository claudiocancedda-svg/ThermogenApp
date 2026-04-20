const c_v = 718; // J/(kg K)
const c_p = 1005; // J/(kg K)
const R = 287; // J/(kg K)
const gamma = 1.4;

function rand(min: number, max: number, decimals: number = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export type CycleType = 'carnot' | 'otto' | 'diesel' | 'brayton' | 'sabathe';

export interface ExerciseOptions {
  calculateWnet: boolean;
  calculateQ: boolean;
  calculateEta: boolean;
  calculateDU: boolean;
  calculateDS: boolean;
}

export interface SolutionStep {
  title: string;
  explanation: string;
  formula: string;
  calculation: string;
}

export interface ExerciseData {
  cycleType: CycleType;
  text: string;
  graphPoints?: { p: number, v: number, label: string }[];
  solution: SolutionStep[];
}

export function generateExercise(cycleType: CycleType, options: ExerciseOptions): ExerciseData {
  switch (cycleType) {
    case 'carnot': return generateCarnot(options);
    case 'otto': return generateOtto(options);
    case 'diesel': return generateDiesel(options);
    case 'brayton': return generateBrayton(options);
    case 'sabathe': return generateSabathe(options);
  }
}

function generateSabathe(options: ExerciseOptions): ExerciseData {
  const cycleType = 'sabathe';
  const variant = randInt(1, 4);
  const T1 = randInt(295, 310);
  let r: number;
  let rp: number;
  let rc: number;
  let T2: number, T3: number, T4: number;
  let text = "";

  r = randInt(12, 18);
  T2 = T1 * Math.pow(r, gamma - 1);

  if (variant === 1) {
    rp = rand(1.2, 1.8, 2);
    rc = rand(1.2, 1.6, 2);
    T3 = T2 * rp;
    T4 = T3 * rc;
    text = `Un motore termico ad accensione spontanea operante secondo il ciclo misto Sabathé comprime l'aria da $T_1 = ${T1} \\text{ K}$ con un rapporto $r = ${r}$. L'apporto del carburante è scisso: una detonazione isocora alza la pressione geometrica interna ($r_p = ${rp}$), a cui segue una spinta utile isobara fino ad una distensione cubica pari a $r_c = ${rc}$.`;
  } else if (variant === 2) {
    rp = rand(1.2, 1.8, 2);
    T3 = T2 * rp;
    T4 = randInt(Math.ceil(T3) + 300, Math.ceil(T3) + 800);
    rc = T4 / T3;
    text = `In un ciclo Sabathé aria standard ($T_1 = ${T1} \\text{ K}$, $r = ${r}$), la prima aliquota di calore fornita a volume costante innalza la pressione di un fattore $r_p = ${rp}$. L'iniezione secondaria, necessaria per colmare la mancata pre-esplosione, prosegue a pressione livellata fino all'apice termico di $T_4 = ${T4} \\text{ K}$.`;
  } else if (variant === 3) {
    T3 = randInt(Math.ceil(T2) + 200, Math.ceil(T2) + 800);
    T4 = randInt(Math.ceil(T3) + 300, Math.ceil(T3) + 1200);
    rp = T3 / T2;
    rc = T4 / T3;
    text = `La strumentazione telemetrica di un ciclo composito Sabathé ($r = ${r}$, temperatura aspirata aria atmosferica $T_1 = ${T1} \\text{ K}$) rileva due temperature fondamentali all'interno della canna: a fine iniezione rapida si toccano i $T_3 = ${T3} \\text{ K}$, mentre al termine della vaporizzazione graduale isobarica si rileva il massimo termico di $T_4 = ${T4} \\text{ K}$.`;
  } else {
    rc = rand(1.2, 1.7, 2);
    const Qin_tot_kJ = randInt(1000, 2000);
    const Qin_tot = Qin_tot_kJ * 1000;
    T3 = (Qin_tot + c_v * T2) / (c_v + c_p * (rc - 1));
    rp = T3 / T2;
    T4 = T3 * rc;
    text = `Durante un ciclo in laboratorio, un motore Sabathé ($r = ${r}$, aspirante a $T_1 = ${T1} \\text{ K}$) inietta globalmente per ogni sparo $Q_{\\text{in,totale}} = ${Qin_tot_kJ} \\text{ kJ/kg}$. Sapendo che l'iniettore mantiene la nuvola infiammata in discesa espansiva (isobara) fino ad un rapporto $r_c = ${rc}$, ricostruire le pressioni limite e le termiche.`;
  }

  text += "\n\nSi richiede di determinare: ";
  const requests = [];
  if (variant === 3) requests.push("i coefficienti di incremento pressione $r_p$ e cutoff $r_c$");
  if (variant === 4) requests.push("temperature intermedie e di picco della combustione ($T_3, T_4$)");
  if (options.calculateEta) requests.push("efficienza Termica ($\\eta$)");

  let wPhase = randInt(1, 3);
  if (options.calculateWnet) {
    if (wPhase === 1) requests.push("spesa meccanica al compressore ($W_{12}$)");
    else if (wPhase === 2) requests.push("energia in uscita dai colletti ($W_{45}$)");
    else requests.push("lavoro netto prodotto ($W_{\\text{net}}$)");
  }

  let qPhase = randInt(1, 3);
  if (options.calculateQ && variant !== 4) {
    if (qPhase === 1) requests.push("frazione termica della pre-accensione ($Q_{V}$ o $Q_{23}$)");
    else if (qPhase === 2) requests.push("sostentamento fiamma isobaro ($Q_{P}$ o $Q_{34}$)");
    else requests.push("calore Globale Immesso al ciclo ($Q_{\\text{in}}$)");
  }

  let duPhase = randInt(1, 4);
  if (options.calculateDU) {
    if (duPhase === 1) requests.push("gradiente di energia interna alla scintilla/iniezione ($\\Delta U_{23}$)");
    else if (duPhase === 2) requests.push("salto di calore parziale nell'energia interna spinta ($\\Delta U_{34}$)");
    else if (duPhase === 3) requests.push("energia interna al rilascio per espansione adiabatica ($\\Delta U_{45}$)");
    else requests.push("energia interna totale chiusa a zero in un giro ($\\Delta U_{\\text{ciclo}}$)");
  }

  let dsPhase = randInt(1, 3);
  if (options.calculateDS) {
    if (dsPhase === 1) requests.push("entropia della pre-iniezione in cilindro isocoro ($\\Delta S_{23}$)");
    else if (dsPhase === 2) requests.push("disordine introdotto in camera isobara allungata ($\\Delta S_{34}$)");
    else requests.push("scarico dell'entropia nell'apertura valvola ($\\Delta S_{51}$)");
  }

  text += requests.join(", ") + ".";

  const Qin_v = c_v * (T3 - T2);
  const Qin_p = c_p * (T4 - T3);
  const Qin = Qin_v + Qin_p;
  const T5 = T4 * Math.pow(rc / r, gamma - 1);
  const Qout = c_v * (T5 - T1);
  const Wnet = Qin - Qout;
  const eta = Wnet / Qin;

  const solution: SolutionStep[] = [];

  solution.push({
    title: "Compressione Preliminare Adiabatica",
    explanation: "Tracciamento dell'ordinata dopo la chiusura delle valvole prima dello scintillio/auto-combustione.",
    formula: `T_2 = T_1 r^{\\gamma-1}`,
    calculation: `T_2 = ${T1} \\cdot ${r}^{0.4} = ${T2.toFixed(1)} \\text{ K}`
  });

  if (variant === 1) {
    solution.push({ title: "Vertici Termici per Combustione Sequenziale", formula: `T_3 = T_2 r_p, \\quad T_4 = T_3 r_c`, calculation: `T_3 = ${T2.toFixed(1)} \\cdot ${rp.toFixed(2)} = ${T3.toFixed(1)} \\text{ K}\\\\T_4 = ${T3.toFixed(1)} \\cdot ${rc.toFixed(2)} = ${T4.toFixed(1)} \\text{ K}`, explanation: "Si susseguono i ricalcoli in base agli indici rp isocoro ed rc isobaro." });
  } else if (variant === 2) {
    solution.push({ title: "Isocora di Sabathè / Ritardo cutoff", formula: `T_3 = T_2 r_p, \\quad r_c = T_4 / T_3`, calculation: `T_3 = ${T2.toFixed(1)} \\cdot ${rp.toFixed(2)} = ${T3.toFixed(1)} \\text{ K}\\\\r_c = ${T4} / ${T3.toFixed(1)} = ${rc.toFixed(3)}`, explanation: "Pressione di picco fissa, ma rc determinato termicamente dal sensore T4." });
  } else if (variant === 3) {
    solution.push({ title: "Inversione dai Termometri ai Rapporti Motore", formula: `r_p = T_3 / T_2, \\quad r_c = T_4 / T_3`, calculation: `r_p = ${T3} / ${T2.toFixed(1)} = ${rp.toFixed(3)}\\\\r_c = ${T4} / ${T3} = ${rc.toFixed(3)}`, explanation: "I segnali telemetrici convertono la termodinamica in geometria fissa per i collaudatori." });
  } else if (variant === 4) {
    solution.push({
      title: "Decostruzione del Calore Totale",
      explanation: "L'energia di detonazione globale si ramifica in componenti a volume e a bar prefissati, ricavando una singola equazione esplicita per il nodo ponte (T3).",
      formula: `Q_{\\text{tot}} = c_v(T_3-T_2) + c_p(T_4-T_3) \\implies T_3 = \\dfrac{Q_{\\text{tot}} + c_v T_2}{c_v + c_p(r_c - 1)}`,
      calculation: `T_3 = \\dfrac{${parseInt(Qin.toString())} + ${c_v}\\cdot ${T2.toFixed(1)}}{${c_v} + ${c_p}(${rc.toFixed(2)} - 1)} = ${T3.toFixed(1)} \\text{ K}\\\\T_4 = ${T3.toFixed(1)} \\cdot ${rc.toFixed(2)} = ${T4.toFixed(1)} \\text{ K}`
    });
  }

  solution.push({ title: "Post-Espansione (Fase Lavoro Adiabatica)", formula: `T_5 = T_4 (r_c/r)^{\\gamma-1}`, calculation: `T_5 = ${T4.toFixed(1)} \\cdot (${rc.toFixed(2)}/${r})^{0.4} = ${T5.toFixed(1)} \\text{ K}`, explanation: "Rimbalzo ultimo verso le luci di scarico finali." });

  if (options.calculateQ && variant !== 4) {
    if (qPhase === 1) solution.push({ title: "Calore in Isocora Pre-Accensione", formula: `Q_{V} = c_v(T_3-T_2)`, calculation: `Q_{V} = \\dfrac{${c_v}(${T3.toFixed(1)} - ${T2.toFixed(1)})}{1000} = ${(Qin_v/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Partecipazione veloce a percussione." });
    else if (qPhase === 2) solution.push({ title: "Calore Isobara Lunga Corsa", formula: `Q_{P} = c_p(T_4-T_3)`, calculation: `Q_{P} = \\dfrac{${c_p}(${T4.toFixed(1)} - ${T3.toFixed(1)})}{1000} = ${(Qin_p/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Seconda rampa d'immissione gradualistica." });
    else solution.push({ title: "Integrazione dei flussi Combustibili", formula: `Q_{\\text{in}} = c_v(T_3-T_2) + c_p(T_4-T_3)`, calculation: `Q_{\\text{in}} = \\dfrac{${c_v}(${T3.toFixed(1)} - ${T2.toFixed(1)}) + ${c_p}(${T4.toFixed(1)} - ${T3.toFixed(1)})}{1000} = ${(Qin/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Calcolo riassuntivo del duplice potenziale imposto nel ciclo composto." });
  }

  if (options.calculateWnet) {
    if (wPhase === 1) solution.push({ title: "Sforzo Negativo di Volano compressore", formula: `W_{12} = - c_v(T_2-T_1)`, calculation: `W_{12} = ${(-c_v*(T2-T1)/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Richiesta d'avvio per ricaricare i cilindri." });
    else if (wPhase === 2) solution.push({ title: "Generazione Pura d'Apertura Biella", formula: `W_{45} = c_v(T_4-T_5)`, calculation: `W_{45} = ${(c_v*(T4-T5)/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Frazione propulsiva pre-rilascio." });
    else solution.push({ title: "Valutazione Energetica Formale Netta", formula: `W_{\\text{net}} = Q_{\\text{in}} - Q_{\\text{out}}`, calculation: `Q_{\\text{out}} = \\dfrac{${c_v}(${T5.toFixed(1)} - ${T1})}{1000} = ${(Qout/1000).toFixed(2)} \\text{ kJ/kg}\\\\W_{\\text{net}} = ${(Qin/1000).toFixed(2)} - ${(Qout/1000).toFixed(2)} = ${(Wnet/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "La frazione trattenuta di potenza è l'energia ceduta al sistema meccanico." });
  }

  if (options.calculateDU) {
    if (duPhase === 1) solution.push({ title: "Variazione E.Interna Rapida 2-3", formula: `\\Delta U_{23} = c_v (T_3 - T_2)`, calculation: `\\Delta U_{23} = ${(c_v * (T3 - T2) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Equivale geometricamente in valore netto al calore Qv in quanto il lavoro isocoro è banale (zero)." });
    else if (duPhase === 2) solution.push({ title: "Accumulo di E.Interna d'Espansione Isobara 3-4", formula: `\\Delta U_{34} = c_v (T_4 - T_3)`, calculation: `\\Delta U_{34} = ${(c_v * (T4 - T3) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Da non confondere col Qp: qui si isola l'agite termico (cp-R) sgravato dal lavoro barometrico isobaro." });
    else if (duPhase === 3) solution.push({ title: "Crollo Interno d'Espansione Finale 4-5", formula: `\\Delta U_{45} = c_v (T_5 - T_4)`, calculation: `\\Delta U_{45} = ${(c_v * (T5 - T4) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Segno negativo, potenza che genera per simmetria W adiabatica positiva asse." });
    else solution.push({ title: "Loop in Variabili Esatte Universali", formula: `\\Delta U_{tot} = 0`, calculation: "0", explanation: "Come ogni equazione di stato che viene chiusa geometricamente sul punto singolare 1."});
  }

  if (options.calculateDS) {
    if (dsPhase === 1) solution.push({ title: "Spettro Entropico isocoro (2-3)", formula: `\\Delta S_{23} = c_v \\ln(T_3/T_2)`, calculation: `${(c_v * Math.log(T3/T2)).toFixed(2)} \\text{ J/(kg K)}`, explanation: "Punto logaritmico della siringa a volume rigoroso." });
    else if (dsPhase === 2) solution.push({ title: "Deriva Entropica d'accompagnamento isobara (3-4)", formula: `\\Delta S_{34} = c_p \\ln(T_4/T_3)`, calculation: `${(c_p * Math.log(T4/T3)).toFixed(2)} \\text{ J/(kg K)}`, explanation: "Punto logaritmico d'espansione e combustione a gradiente fisso di pressione P=cost." });
    else solution.push({ title: "Ricongiunzione e disinfestazione Fumi (5-1)", formula: `\\Delta S_{51} = c_v \\ln(T_1/T_5)`, calculation: `${(c_v * Math.log(T1/T5)).toFixed(2)} \\text{ J/(kg K)}`, explanation: "Assai negativo, rigetta disordine sul serbatoio aria esterna bilanciando isentropicamente i salti pre-dati." });
  }

  if (options.calculateEta) solution.push({ title: "Rendimento Costruttivo (Misto)", formula: `\\eta = W_{\\text{net}} / Q_{\\text{in}}`, calculation: `\\eta = \\dfrac{${(Wnet/1000).toFixed(2)}}{${(Qin/1000).toFixed(2)}} = ${(eta).toFixed(4)}`, explanation: "Indicatore universale per valutare il ciclo aria standard rispetto al teorico Carnot." });

  return { cycleType, text, solution };
}

function generateCarnot(options: ExerciseOptions): ExerciseData {
  const cycleType = 'carnot';
  const variant = randInt(1, 4);
  
  let Tc: number;
  let Th: number;
  let Qin_kJ: number;
  let Qout_kJ: number;
  let Wnet_kJ: number;
  let eta: number;
  let text = "";

  if (variant === 1) {
    Tc = randInt(280, 320); 
    Th = randInt(500, 1000); 
    Qin_kJ = randInt(100, 600);
    eta = 1 - (Tc / Th);
    Wnet_kJ = eta * Qin_kJ;
    Qout_kJ = Qin_kJ - Wnet_kJ;
    text = `Un ciclo di Carnot opera idealmente tra una sorgente fredda a $T_C = ${Tc} \\text{ K}$ e una calda a $T_H = ${Th} \\text{ K}$. Il fluido di lavoro, espandendosi isotermicamente a contatto con il termostato caldo, converte in lavoro una parte del calore assorbito pari a $Q_{\\text{in}} = ${Qin_kJ} \\text{ kJ/kg}$.`;
  } else if (variant === 2) {
    Tc = randInt(280, 320); 
    Th = randInt(500, 1000); 
    eta = 1 - (Tc / Th);
    Wnet_kJ = randInt(50, 300);
    Qin_kJ = parseFloat((Wnet_kJ / eta).toFixed(2));
    Qout_kJ = Qin_kJ - Wnet_kJ;
    text = `Un motore reversibile configurato secondo il ciclo teorico di Carnot deve erogare un lavoro netto di $W_{\\text{net}} = ${Wnet_kJ} \\text{ kJ/kg}$. Il progetto prevede che il ciclo sia compreso tra le temperature limite $T_H = ${Th} \\text{ K}$ e $T_C = ${Tc} \\text{ K}$.`;
  } else if (variant === 3) {
    Tc = randInt(280, 310);
    eta = rand(0.30, 0.65, 2);
    Th = Math.round(Tc / (1 - eta));
    Wnet_kJ = randInt(100, 400);
    Qin_kJ = Wnet_kJ / eta;
    Qout_kJ = Qin_kJ - Wnet_kJ;
    text = `Nel corso del collaudo teorico, un impianto di cogenerazione ideale di Carnot dimostra di avere un rendimento $\\eta = ${(eta*100).toFixed(0)}\\%$ rilasciando il proprio calore di scarto a radiatori posti all'esterno con temperatura $T_C = ${Tc} \\text{ K}$. Il lavoro estratto per ciclo e per unità di massa è $W_{\\text{net}} = ${Wnet_kJ} \\text{ kJ/kg}$.`;
  } else {
    Th = randInt(600, 1200);
    Qin_kJ = randInt(500, 1000);
    Qout_kJ = randInt(200, Qin_kJ - 100);
    Wnet_kJ = Qin_kJ - Qout_kJ;
    eta = Wnet_kJ / Qin_kJ;
    Tc = Math.round(Th * (1 - eta));
    text = `Un propulsore isotermico reversibile preleva dalla sorgente primaria (a $T_H = ${Th} \\text{ K}$) una potenza termica che corrisponde a $Q_{\\text{in}} = ${Qin_kJ} \\text{ kJ/kg}$. Dopo i processi di compressione ed espansione, lo scambiatore termico scarica nell'ambiente freddo un calore $Q_{\\text{out}} = ${Qout_kJ} \\text{ kJ/kg}$.`;
  }
  
  text += "\n\nSi richiede di determinare: ";
  const requests = [];
  if (options.calculateEta) requests.push("il rendimento termico ($\\eta$)");
  
  let wPhase = randInt(1, 3);
  if (options.calculateWnet && (variant === 1 || variant === 4)) {
    if (wPhase === 1) requests.push("lavoro generato nella fase di espansione isoterma ($W_{12}$)");
    else if (wPhase === 2) requests.push("lavoro assorbito nella compressione adiabatica ($W_{41}$)");
    else requests.push("lavoro netto scambiato ($W_{\\text{net}}$)");
  }

  let qPhase = randInt(1, 3);
  if (options.calculateQ && variant !== 4) {
    if (qPhase === 1) requests.push("il calore impiegato per la macchina ($Q_{\\text{in}}$)");
    else if (qPhase === 2) requests.push("il calore limitato di scarto verso il basso convogliato ($Q_{\\text{out}}$)");
    else requests.push("il calore fornito e ceduto alle varie sorgenti logiche ($Q_{\\text{in}}, Q_{\\text{out}}$)");
  }

  let duPhase = randInt(1, 4);
  if (options.calculateDU) {
    if (duPhase === 1) requests.push("variazione di energia interna nell'isoterma alta ($\\Delta U_{12}$)");
    else if (duPhase === 2) requests.push("variazione di energia interna lungo l'adiabatica in discesa ($\\Delta U_{23}$)");
    else if (duPhase === 3) requests.push("variazione di energia interna per il ritorno dell'adiabatica verso l'acceso caldaia ($\\Delta U_{41}$)");
    else requests.push("la variazione netta globale di energia inerziale ($\\Delta U_{\\text{ciclo}}$)");
  }

  let dsPhase = randInt(1, 4);
  if (options.calculateDS) {
    if (dsPhase === 1) requests.push("dispersione di entropia isoterma calda ($\\Delta S_{12}$)");
    else if (dsPhase === 2) requests.push("variazione entropica nell'espansione per discesa all'estrazione al rotore ($\\Delta S_{23}$)");
    else if (dsPhase === 3) requests.push("estrazione di entropia isoterma fredda al pozzo termico ($\\Delta S_{34}$)");
    else requests.push("bilancio entropico in chiusura isentropico ($\\Delta S_{41}$)");
  }

  // To avoid asking for trivial Given variables, add some missing core variables:
  if (variant === 3) requests.push("la temperatura della sorgente calda ($T_H$)");
  if (variant === 4) requests.push("la temperatura della sorgente fredda ($T_C$)");
  text += requests.join(", ") + ".";

  const Qin = Qin_kJ * 1000;
  const Qout = Qout_kJ * 1000;
  const solution: SolutionStep[] = [];
  
  if (variant === 1 || variant === 2) {
    if (options.calculateEta) {
      solution.push({
        title: "Calcolo del Rendimento da Temperature",
        explanation: "Essendo note entrambe le temperature assolute dei termostati, calcoliamo in primis il limite fisico imposto da Carnot.",
        formula: `\\eta = 1 - T_C / T_H`,
        calculation: `\\eta = 1 - \\dfrac{${Tc}}{${Th}} = ${(eta).toFixed(4)}`
      });
    }
  } else if (variant === 4) {
    solution.push({
      title: "Rendimento dal Lavoro e Calore",
      explanation: "Conoscendo sia il calore in ingresso che quello reietto, passiamo prima dal teorema di conservazione per calcolare il lavoro e successivamente il rendimento.",
      formula: `W_{\\text{net}} = Q_{\\text{in}} - Q_{\\text{out}}, \\quad \\eta = \\dfrac{W_{\\text{net}}}{Q_{\\text{in}}}`,
      calculation: `W_{\\text{net}} = ${Qin_kJ} - ${Qout_kJ} = ${(Wnet_kJ).toFixed(2)} \\text{ kJ/kg}\\\\\\eta = \\dfrac{${(Wnet_kJ).toFixed(2)}}{${Qin_kJ}} = ${(eta).toFixed(4)}`
    });
    solution.push({
      title: "Ricerca di Tc per operatore inverso",
      explanation: "Noto il rendimento del ciclo di Carnot e la temperatura della sorgente calda, deduciamo logicamente la temperatura algida dell'ambiente.",
      formula: `\\eta = 1 - \\dfrac{T_C}{T_H} \\implies T_C = T_H (1 - \\eta)`,
      calculation: `T_C = ${Th} \\cdot (1 - ${(eta).toFixed(4)}) = ${Tc.toFixed(1)} \\text{ K}`
    });
  } else if (variant === 3) {
    solution.push({
      title: "Determinazione di Th da limite Elastico Carnot",
      explanation: "Sfruttando il rendimento dichiarato e la temperatura fredda, tramite procedimento inverso, desumiamo la temperatura necessaria nel bruciatore.",
      formula: `\\eta = 1 - \\dfrac{T_C}{T_H} \\implies T_H = \\dfrac{T_C}{1 - \\eta}`,
      calculation: `T_H = \\dfrac{${Tc}}{1 - ${(eta).toFixed(4)}} = ${Th.toFixed(1)} \\text{ K}`
    });
  }

  if (variant === 1) {
    solution.push({ title: "Calcolo Diretto del Lavoro Termico Netto", explanation: "Frazione convertita reciprocamente.", formula: `W_{\\text{net}} = \\eta Q_{\\text{in}}`, calculation: `W_{\\text{net}} = ${(eta).toFixed(4)} \\cdot ${Qin_kJ} = ${(Wnet_kJ).toFixed(2)} \\text{ kJ/kg}` });
    if (options.calculateQ) solution.push({ title: "Calore Reietto", explanation: "Quota di sfiato obbligatorio dispersa nella vasca.", formula: `|Q_{\\text{out}}| = Q_{\\text{in}} - W_{\\text{net}}`, calculation: `|Q_{\\text{out}}| = ${Qin_kJ} - ${(Wnet_kJ).toFixed(2)} = ${(Qout_kJ).toFixed(2)} \\text{ kJ/kg}` });
  } else if (variant === 2 || variant === 3) {
    solution.push({ title: "Flussi Termici Impliciti", explanation: "Dai coefficienti limitatori calcoliamo l'effetto termico scambiato.", formula: `Q_{\\text{in}} = \\dfrac{W_{\\text{net}}}{\\eta}, \\quad |Q_{\\text{out}}| = Q_{\\text{in}} - W_{\\text{net}}`, calculation: `Q_{\\text{in}} = \\dfrac{${Wnet_kJ}}{${(eta).toFixed(4)}} = ${(Qin_kJ).toFixed(2)} \\text{ kJ/kg}\\\\|Q_{\\text{out}}| = ${(Qin_kJ).toFixed(2)} - ${Wnet_kJ} = ${(Qout_kJ).toFixed(2)} \\text{ kJ/kg}` });
  }

  if (options.calculateWnet && (variant === 1 || variant === 4)) {
    if (wPhase === 1) solution.push({ title: "Lavoro di Apporto Isoterma Calda", formula: `W_{12} = Q_{\\text{in}}`, calculation: `W_{12} = ${(Qin_kJ).toFixed(2)} \\text{ kJ/kg}`, explanation: "Uguale al calore incassato a T neutra fisata." });
    else if (wPhase === 2) solution.push({ title: "Inerzia Lavorativa in Compressione Adiabatica Centrale", formula: `W_{41} = c_v(T_H - T_C)`, calculation: `W_{41} \\text{ (In modulo)}= ${(c_v*(Th-Tc)/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Equivale a meno l'energia interna convertita nel gas ideale." });
    else solution.push({ title: "Lavoro (Firma della Macchina)", formula: `W_{\\text{net}} = Q_{\\text{in}} - Q_{\\text{out}}`, calculation: `W_{\\text{net}} = ${(Wnet_kJ).toFixed(2)} \\text{ kJ/kg}`, explanation: "Saldo differenziale scambiatori per le macchine perfette." });
  }

  if (options.calculateDU) {
    if (duPhase === 1) solution.push({ title: "Stato della Materia Isoterma (1-2)", formula: `\\Delta U = 0`, calculation: "0 \\text{ J/kg}", explanation: "Non essendoci salto di temperatura la risposta cinetica degli urti gassosi non sale." });
    else if (duPhase === 2) solution.push({ title: "Variazione E.I. Adiabatica Crollante", formula: `\\Delta U_{23} = c_v (T_C - T_H)`, calculation: `\\Delta U_{23} = ${(c_v * (Tc - Th) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Scende di temperatura in rapporto diretto al salto termico." });
    else if (duPhase === 3) solution.push({ title: "Variaz. Interna in Adiabatica di Riempimento", formula: `\\Delta U_{41} = c_v (T_H - T_C)`, calculation: `\\Delta U_{41} = ${(c_v * (Th - Tc) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Guadagno bilanciante di fine ciclo spinto all'estremo termico." });
    else solution.push({ title: "Chiusura Ciclo Reversibile Intatto", formula: `\\oint dU = 0`, calculation: `0 \\text{ J/kg}`, explanation: "Delta complessivo vuoto per cicli chiusi di moto circolare termodinamico." });
  }

  if (options.calculateDS) {
    if (dsPhase === 1) solution.push({ title: "Dispersione Entropica alla Caldaia Isoterma", formula: `\\Delta S_{12} = \\dfrac{Q_{\\text{in}}}{T_H}`, calculation: `\\Delta S_{12} = \\dfrac{${Qin}}{${Th}} = ${(Qin/Th).toFixed(2)} \\text{ J/(kg K)}`, explanation: "Punto di scambio proporzionale fra temperatura assoluta di vasca e calore di flusso." });
    else if (dsPhase === 2) solution.push({ title: "Entropia Espansiva Vuota (Adiabatica)", formula: `\\Delta S_{23} = 0`, calculation: "0 \\text{ J/(kg K)}", explanation: "Tratto ideale che interseca due isoterme senza attrito e dissipato." });
    else if (dsPhase === 3) solution.push({ title: "Cessione di Molecole a Disordine (Isoterma Fredda)", formula: `\\Delta S_{34} = -\\dfrac{Q_{\\text{out}}}{T_C}`, calculation: `\\Delta S_{34} = -\\dfrac{${Qout}}{${Tc}} = ${(-Qout/Tc).toFixed(2)} \\text{ J/(kg K)}`, explanation: "Negativo in conformità alle frecce entropiche uscenti in convenzioni tecniche generiche." });
    else solution.push({ title: "Chiusura in Isentropica Rigenerativa", formula: `\\Delta S_{41} = 0`, calculation: `0 \\text{ J/(kg K)}`, explanation: "Tratto di riscatto verso la temperatura massima." });
  }

  return { cycleType, text, solution };
}

function generateOtto(options: ExerciseOptions): ExerciseData {
  const cycleType = 'otto';
  const variant = randInt(1, 4);
  const T1 = randInt(290, 310);
  const p1 = 1;
  let r: number;
  let T2: number;
  let Qin_kJ: number;
  let T3: number;
  let text = "";

  if (variant === 1) {
    r = randInt(7, 10);
    T2 = T1 * Math.pow(r, gamma - 1);
    Qin_kJ = randInt(600, 1000);
    T3 = T2 + (Qin_kJ * 1000 / c_v);
    text = `Un ciclo Otto ad aria standard aspira a $T_1 = ${T1} \\text{ K}$ e $P_1 = ${p1} \\text{ bar}$. Viene compresso con rapporto volumetrico $r = ${r}$, e riceve un apporto di calore isocoro di $Q_{\\text{in}} = ${Qin_kJ} \\text{ kJ/kg}$.`;
  } else if (variant === 2) {
    r = randInt(7, 10);
    T2 = T1 * Math.pow(r, gamma - 1);
    T3 = randInt(Math.ceil(T2) + 500, Math.ceil(T2) + 1500);
    Qin_kJ = parseFloat((c_v * (T3 - T2) / 1000).toFixed(2));
    text = `Nel cilindro di un motore a ciclo Otto ($r = ${r}$), l'aria a fine aspirazione è a $T_1 = ${T1} \\text{ K}$, $P_1 = ${p1} \\text{ bar}$. A seguito dello scoppio (isocora), la temperatura di picco del ciclo raggiunge $T_3 = ${T3} \\text{ K}$.`;
  } else if (variant === 3) {
    // Given T1, P1, T3 and P3 (max pressure). Find r.
    r = randInt(7, 11);
    T2 = T1 * Math.pow(r, gamma - 1);
    T3 = randInt(Math.ceil(T2) + 600, Math.ceil(T2) + 1200);
    // P3 / P1 = r * (T3 / T1)
    const p3 = parseFloat((r * (T3 / T1) * p1).toFixed(1)); 
    // Recalculate r exactly for consistency in calculation logic
    r = parseFloat((p3 * T1 / (p1 * T3)).toFixed(2));
    T2 = T1 * Math.pow(r, gamma - 1);
    Qin_kJ = parseFloat((c_v * (T3 - T2) / 1000).toFixed(2));
    text = `Un propulsore a volume costante della famiglia Otto opera inizialmente a $T_1 = ${T1} \\text{ K}$ e $P_1 = ${p1} \\text{ bar}$. Tramite appositi sensori, nel punto di massima compressione ed accensione, si registrano una pressione di picco $P_3 = ${p3} \\text{ bar}$ ed una temperatura massima di scoppio $T_3 = ${T3} \\text{ K}$.`;
  } else {
    // Given T1, r, Wnet
    r = randInt(8, 12);
    T2 = T1 * Math.pow(r, gamma - 1);
    const eta = 1 - (1 / Math.pow(r, gamma - 1));
    const Wnet_kJ = randInt(300, 700);
    Qin_kJ = parseFloat((Wnet_kJ / eta).toFixed(2));
    T3 = T2 + (Qin_kJ * 1000 / c_v);
    text = `Durante un test al banco di un monoblocco Otto con rapporto di compressione $r = ${r}$, si rileva un lavoro utile erogato di $W_{\\text{net}} = ${Wnet_kJ} \\text{ kJ/kg}$. L'aria in aspirazione è alle classiche condizioni di $T_1 = ${T1} \\text{ K}$ e $P_1 = ${p1} \\text{ bar}$.`;
  }

  text += "\n\nSi richiede di determinare: ";
  const requests = [];
  if (variant === 3) requests.push("il rapporto volumetrico di compressione ($r$)");
  if (options.calculateEta) requests.push("rendimento ($\\eta$)");
  
  let wPhase = randInt(1, 3);
  if (options.calculateWnet && variant !== 4) {
    if (wPhase === 1) requests.push("lavoro di compressione ($W_{12}$)");
    else if (wPhase === 2) requests.push("lavoro di espansione ($W_{34}$)");
    else requests.push("lavoro netto del ciclo ($W_{\\text{net}}$)");
  }

  let duPhase = randInt(1, 4);
  if (options.calculateDU) {
    if (duPhase === 1) requests.push("variazione di energia interna in compressione ($\\Delta U_{12}$)");
    else if (duPhase === 2) requests.push("variazione di energia interna in combustione ($\\Delta U_{23}$)");
    else if (duPhase === 3) requests.push("variazione di energia interna in espansione ($\\Delta U_{34}$)");
    else requests.push("variazione di energia interna allo scarico ($\\Delta U_{41}$)");
  }

  let qPhase = randInt(1, 3);
  if (options.calculateQ) {
    if (qPhase === 1) requests.push("calore ceduto all'ambiente ($Q_{\\text{out}}$)");
    else if (qPhase === 2) requests.push("calore primario in ingresso ($Q_{\\text{in}}$)");
    else requests.push("flussi termici totali scambiati ($Q_{\\text{in}}$ e $Q_{\\text{out}}$)");
  }
  
  let dsPhase = randInt(1, 4);
  if (options.calculateDS) {
    if (dsPhase === 1) requests.push("entropia di compressione ($\\Delta S_{12}$)");
    else if (dsPhase === 2) requests.push("entropia di combustione isocora ($\\Delta S_{23}$)");
    else if (dsPhase === 3) requests.push("entropia di espansione ($\\Delta S_{34}$)");
    else requests.push("entropia reietta allo scarico ($\\Delta S_{41}$)");
  }

  if (variant === 4) requests.push("la temperatura di picco del ciclo ($T_3$)");
  text += requests.join(", ") + ".";

  const Qin = Qin_kJ * 1000;
  const T4 = T3 * Math.pow(1/r, gamma - 1);
  const eta = 1 - (1 / Math.pow(r, gamma - 1));
  const Wnet = eta * Qin;
  const Qout = Qin - Wnet; 

  const solution: SolutionStep[] = [];

  if (variant === 3) {
    solution.push({
      title: "Ricerca Rapporto di Compressione",
      explanation: "Per i gas perfetti, le isocore godono della relazione per cui V2=V3. Impostando l'equazione di stato si desume la r geometrica.",
      formula: `r = \\dfrac{v_1}{v_2} = \\dfrac{v_1}{v_3} = \\dfrac{\\frac{R T_1}{P_1}}{\\frac{R T_3}{P_3}} = \\dfrac{P_3 \\cdot T_1}{P_1 \\cdot T_3}`,
      calculation: `r = \\dfrac{${(r * (T3 / T1) * p1).toFixed(1)} \\cdot ${T1}}{${p1} \\cdot ${T3}} = ${(r).toFixed(2)}\\\\T_2 = ${T1} \\cdot ${(r).toFixed(2)}^{0.4} = ${T2.toFixed(1)} \\text{ K}`
    });
  } else if (variant === 4) {
    solution.push({
      title: "Calcolo Termico da Lavoro",
      explanation: "Essendo noto unicamente il lavoro netto, si risale per via inversa partendo dal calcolo del rendimento deducibile dalla geometria.",
      formula: `\\eta = 1 - \\dfrac{1}{r^{\\gamma - 1}}, \\quad Q_{\\text{in}} = \\dfrac{W_{\\text{net}}}{\\eta}`,
      calculation: `\\eta = 1 - \\dfrac{1}{${r}^{0.4}} = ${(eta).toFixed(4)}\\\\Q_{\\text{in}} = \\dfrac{${parseInt((Wnet/1000).toString())}}{${(eta).toFixed(4)}} = ${Qin_kJ} \\text{ kJ/kg}`
    });
  }

  if (variant === 1) {
    solution.push({
      title: "Temperature Ciclo Integrale",
      explanation: "Sviluppo nodi termodinamici. Risalita prima lungo l'adiabatica, poi apporto isocoro e successiva espansione verso il basso.",
      formula: `T_2 = T_1 r^{\\gamma - 1}, \\quad T_3 = T_2 + \\frac{Q_{\\text{in}}}{c_v}, \\quad T_4 = T_3 (1/r)^{\\gamma - 1}`,
      calculation: `T_2 = ${T2.toFixed(1)} \\text{ K}\\\\T_3 = ${T3.toFixed(1)} \\text{ K}\\\\T_4 = ${T4.toFixed(1)} \\text{ K}`
    });
  } else if (variant === 2 || variant === 3) {
    solution.push({
      title: "Calcolo Nodi Termici e Calore",
      explanation: "Computo temperature rimanenti del ciclo chiuso partendo dal picco termico.",
      formula: `T_2 = T_1 r^{\\gamma - 1}, \\quad Q_{\\text{in}} = c_v (T_3 - T_2), \\quad T_4 = T_3 (1/r)^{\\gamma - 1}`,
      calculation: `T_2 = ${T2.toFixed(1)} \\text{ K}\\\\Q_{\\text{in}} = ${Qin} \\text{ J/kg}\\\\T_4 = ${T4.toFixed(1)} \\text{ K}`
    });
  } else if (variant === 4) {
     solution.push({
        title: "Espansione Adiabatica e Scarico",
        explanation: "Ottenuto il picco termico in inverso, si calcolano i terminali del ciclo allo scarico per future analisi.",
        formula: `T_2 = T_1 r^{\\gamma - 1}, \\quad T_3 = T_2 + \\frac{Q_{\\text{in}}}{c_v}, \\quad T_4 = T_3 (1/r)^{\\gamma - 1}`,
        calculation: `T_2 = ${T2.toFixed(1)} \\text{ K}\\\\T_3 = ${T3.toFixed(1)} \\text{ K}\\\\T_4 = ${T4.toFixed(1)} \\text{ K}`
      }); 
  }

  if (options.calculateDU) {
    if (duPhase === 1) solution.push({ title: "Variazione E.Interna 1-2 (Compressione)", formula: `\\Delta U_{12} = c_v (T_2 - T_1)`, calculation: `\\Delta U_{12} = ${(c_v * (T2 - T1) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Uguale e opposta al lavoro compiuto dal fluido." });
    else if (duPhase === 2) solution.push({ title: "Variazione E.Interna 2-3 (Combustione)", formula: `\\Delta U_{23} = c_v (T_3 - T_2)`, calculation: `\\Delta U_{23} = ${(c_v * (T3 - T2) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Coincide integralmente col calore immesso isocoro." });
    else if (duPhase === 3) solution.push({ title: "Variazione E.Interna 3-4 (Espansione)", formula: `\\Delta U_{34} = c_v (T_4 - T_3)`, calculation: `\\Delta U_{34} = ${(c_v * (T4 - T3) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Traduzione dell'energia spesa per spingere il fendente del pistone all'albero." });
    else solution.push({ title: "Variazione E.Interna 4-1 (Scarico)", formula: `\\Delta U_{41} = c_v (T_1 - T_4)`, calculation: `\\Delta U_{41} = ${(c_v * (T1 - T4) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Raffreddamento rapido verso lo stato ambiente in isocora fittizia." });
  }

  if (options.calculateEta && variant !== 4) solution.push({ title: "Rendimento Geometrico", formula: `\\eta = 1 - 1/r^{\\gamma - 1}`, calculation: `${(eta).toFixed(4)}`, explanation: "Puro apporto geometrico." });
  
  if (options.calculateWnet && variant !== 4) {
    if (wPhase === 1) solution.push({ title: "Lavoro Negativo di Compressione", formula: `W_{12} = -\\Delta U_{12} = - c_v(T_2-T_1)`, calculation: `W_{12} = ${(-c_v*(T2-T1)/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Lavoro richiesto al sistema per alzare la pressione." });
    else if (wPhase === 2) solution.push({ title: "Lavoro Positivo di Espansione", formula: `W_{34} = -\\Delta U_{34} = c_v(T_3-T_4)`, calculation: `W_{34} = ${(c_v*(T3-T4)/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Spinta propulsiva generata dalla massa di gas esplosa." });
    else solution.push({ title: "Lavoro Utile", formula: `W_{\\text{net}} = \\eta Q_{\\text{in}}`, calculation: `W_{\\text{net}} = ${(Wnet/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Potenza utile asse" });
  }

  if (options.calculateQ) {
    if (qPhase === 1) solution.push({ title: "Calore Espulso Finale", formula: `|Q_{\\text{out}}| = c_v(T_4 - T_1)`, calculation: `|Q_{\\text{out}}| = ${(Qout/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Flusso entalpico residuo ceduto al radiatore." });
    else if (qPhase === 2) solution.push({ title: "Calore Infiammato", formula: `Q_{\\text{in}} = c_v(T_3 - T_2)`, calculation: `Q_{\\text{in}} = ${(Qin/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Frazione termica principale per la produzione di spinta." });
    else solution.push({ title: "Flussi Entalpici", formula: `Q_{\\text{in}} = c_v(T_3 - T_2),\\quad |Q_{\\text{out}}| = c_v(T_4 - T_1)`, calculation: `Q_{\\text{in}} = ${(Qin/1000).toFixed(2)},\\quad Q_{\\text{out}} = ${(Qout/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Sorgenti limite del ciclo." });
  }
  
  if (options.calculateDS) {
    if (dsPhase === 1) solution.push({ title: "Entropia in Compressione", formula: `\\Delta S_{12} = 0`, calculation: `0 \\text{ J/(kg K)}`, explanation: "Fase assunta Isentropica/Adiabatica reversibile." });
    else if (dsPhase === 2) solution.push({ title: "Entropia d'Innesco (Combustione)", formula: `\\Delta S_{23} = c_v \\ln(T_3/T_2)`, calculation: `${(c_v * Math.log(T3/T2)).toFixed(2)} \\text{ J/kgK}`, explanation: "Generazione del disordine causata dall'iniezione di particelle calde." });
    else if (dsPhase === 3) solution.push({ title: "Entropia in Espansione", formula: `\\Delta S_{34} = 0`, calculation: `0 \\text{ J/(kg K)}`, explanation: "Gas spinto isentropicamente lungo le pareti." });
    else solution.push({ title: "Entropia in Chiusura Scarico", formula: `\\Delta S_{41} = c_v \\ln(T_1/T_4)`, calculation: `${(c_v * Math.log(T1/T4)).toFixed(2)} \\text{ J/kgK}`, explanation: "Compensazione negativa per ritonare all'origine del ciclo." });
  }

  return { cycleType, text, solution };
}

function generateDiesel(options: ExerciseOptions): ExerciseData {
  const cycleType = 'diesel';
  const variant = randInt(1, 4);
  const T1 = randInt(290, 310);
  const p1 = 1;
  let r: number;
  let rc: number;
  let Qin_kJ: number;
  let text = "";

  r = randInt(14, 20);
  let T2 = T1 * Math.pow(r, gamma - 1);
  let T3: number;
  let T4: number;

  if (variant === 1) {
    rc = rand(1.5, 2.5, 2);
    T3 = T2 * rc;
    Qin_kJ = parseFloat((c_p * (T3 - T2) / 1000).toFixed(2));
    T4 = T3 * Math.pow(rc / r, gamma - 1); 
    text = `Un motore Diesel navale, con aria in aspirazione a $T_1 = ${T1} \\text{ K}$ e pressione atmosferica, possiede un rapporto volumetrico di compressione $r = ${r}$. L'iniezione del combustibile viene regolata per garantire un'espansione isobara (combustione allungata) fino a raggiungere un rapporto volumetrico di cutoff di $r_c = ${rc}$.`;
  } else if (variant === 2) {
    Qin_kJ = randInt(800, 1500);
    T3 = T2 + (Qin_kJ * 1000 / c_p);
    rc = T3 / T2;
    T4 = T3 * Math.pow(rc / r, gamma - 1); 
    text = `Consideriamo un ciclo termodinamico ideale per motori ad accensione spontanea (Diesel). Le condizioni ambientali indicano un'immissione d'aria a $T_1 = ${T1} \\text{ K}$. Dopo una compressione rigorosa data dal rapporto $r = ${r}$, la combustione conferisce al gas un potenziale termico isobaro calcolabile in $Q_{\\text{in}} = ${Qin_kJ} \\text{ kJ/kg}$.`;
  } else if (variant === 3) {
    // Given T1, r, and Max Temperature T3
    T3 = randInt(Math.ceil(T2) + 800, Math.ceil(T2) + 1600);
    rc = T3 / T2;
    Qin_kJ = parseFloat((c_p * (T3 - T2) / 1000).toFixed(2));
    T4 = T3 * Math.pow(rc / r, gamma - 1); 
    text = `In un collaudo di ricerca su un cilindro Diesel ($r = ${r}$, $T_1 = ${T1} \\text{ K}$), i sensori ad alta frequenza registrano un picco di temperatura a fine combustione pari a $T_3 = ${T3} \\text{ K}$. Si assuma il fluido confinato come aria a comportamento ideale.`;
  } else {
    // Given T1, r, and Q_out.
    // Q_out = cv * (T4 - T1)  => T4 = Qout/cv + T1
    const Qout_kJ = randInt(250, 600);
    T4 = T1 + (Qout_kJ * 1000 / c_v);
    // T4 = T3 * (rc/r)^(g-1) = (T2 * rc) * (rc/r)^(g-1) = T2 * rc^g / r^(g-1)
    // rc^g = T4 * r^(g-1) / T2 = T4 / T1 (since T2/r^(g-1) = T1) ! Wait
    // T4/T1 = rc^g  ==> rc = (T4/T1)^(1/g). Awesome!
    rc = Math.pow(T4 / T1, 1 / gamma);
    T3 = T2 * rc;
    Qin_kJ = parseFloat((c_p * (T3 - T2) / 1000).toFixed(2));
    text = `Analizzando i gas di scarico di un impianto Diesel stazionario ($r = ${r}$, temperatura di carico $T_1 = ${T1} \\text{ K}$), si rileva che la frazione termica dissipata inutilizzata in fase di finta isocora ammonta ad esattamente $Q_{\\text{out}} = ${Qout_kJ} \\text{ kJ/kg}$.`;
  }

  text += "\n\nSi richiede di determinare: ";
  const requests = [];
  if (variant === 3 || variant === 4) requests.push("il rapporto di cutoff o introduzione ($r_c$)");
  if (options.calculateEta) requests.push("il rendimento globale ($\\eta$)");

  let wPhase = randInt(1, 3);
  if (options.calculateWnet) {
    if (wPhase === 1) requests.push("lavoro di compressione ($W_{12}$)");
    else if (wPhase === 2) requests.push("lavoro di espansione ($W_{34}$)");
    else requests.push("il lavoro utile all'albero ($W_{\\text{net}}$)");
  }

  let qPhase = randInt(1, 3);
  if (options.calculateQ) {
    if (qPhase === 1) requests.push("il calore ceduto all'ambiente ($Q_{\\text{out}}$)");
    else if (qPhase === 2) requests.push("il calore assorbito primario ($Q_{\\text{in}}$)");
    else requests.push("tutti i flussi termici ($Q_{\\text{in}}, Q_{\\text{out}}$)");
  }
  
  let duPhase = randInt(1, 4);
  if (options.calculateDU) {
    if (duPhase === 1) requests.push("variazione di energia interna in compressione ($\\Delta U_{12}$)");
    else if (duPhase === 2) requests.push("variazione di energia interna nel tratto combustibile isobaro ($\\Delta U_{23}$)");
    else if (duPhase === 3) requests.push("variazione di energia interna in espansione ($\\Delta U_{34}$)");
    else requests.push("variazione di energia interna lungo tutto il ciclo ($\\Delta U_{\\text{ciclo}}$)");
  }
  
  let dsPhase = randInt(1, 4);
  if (options.calculateDS) {
    if (dsPhase === 1) requests.push("dispersione entropica in compressione ($\\Delta S_{12}$)");
    else if (dsPhase === 2) requests.push("generazione entropica in fiamma isobara ($\\Delta S_{23}$)");
    else if (dsPhase === 3) requests.push("entropia durante la corsa terminale di espansione ($\\Delta S_{34}$)");
    else requests.push("variazione di entropia nella fase finale fittizia d'espulsione ($\\Delta S_{41}$)");
  }

  text += requests.join(", ") + ".";

  const Qin = Qin_kJ * 1000;
  const Qout = c_v * (T4 - T1);
  const Wnet = Qin - Qout;
  const eta = Wnet / Qin;

  const solution: SolutionStep[] = [];

  if (variant === 4) {
     solution.push({
      title: "Rilievo Temperature da Flusso Fumi",
      explanation: "Utilizzando la definizione del calore asportato, si risale all'anello termico a fine espansione, e poi, usando l'identità gas perfetta isobara, all'rc.",
      formula: `T_4 = T_1 + \\dfrac{Q_{\\text{out}}}{c_v}, \\quad r_c = \\left( \\dfrac{T_4}{T_1} \\right)^{1/\\gamma}`,
      calculation: `T_4 = ${T1} + \\dfrac{${Math.round(Qout)}}{${c_v}} = ${T4.toFixed(1)} \\text{ K}\\\\r_c = \\left( \\dfrac{${T4.toFixed(1)}}{${T1}} \\right)^{0.714} = ${rc.toFixed(3)}`
    });
  }

  if (variant === 1 || variant === 4) {
    solution.push({
      title: "Valutazione Temperature Limiti",
      explanation: "Noto $r_c$, si proietta la temperatura adiabatica $T_3$ sull'isobara 2-3.",
      formula: `T_2 = T_1 r^{\\gamma-1}, \\quad T_3 = T_2 r_c`,
      calculation: `T_2 = ${T1} \\cdot ${r}^{0.4} = ${T2.toFixed(1)} \\text{ K}\\\\T_3 = ${T2.toFixed(1)} \\cdot ${rc.toFixed(2)} = ${T3.toFixed(1)} \\text{ K}`
    });
  } else if (variant === 2) {
    solution.push({
      title: "Ricerca Parametrica dal Calore",
      explanation: "Mediante il calore integrabile dall'utente o dal testo e conoscendo il $c_p$ aria, deduciamo i termini d'iniezione.",
      formula: `T_2 = T_1 r^{\\gamma-1}, \\quad T_3 = T_2 + \\dfrac{Q_{\\text{in}}}{c_p}, \\quad r_c = \\dfrac{T_3}{T_2}`,
      calculation: `T_2 = ${T1} \\cdot ${r}^{0.4} = ${T2.toFixed(1)} \\text{ K}\\\\T_3 = ${T2.toFixed(1)} + \\dfrac{${Qin}}{${c_p}} = ${T3.toFixed(1)} \\text{ K}\\\\r_c = \\dfrac{${T3.toFixed(1)}}{${T2.toFixed(1)}} = ${rc.toFixed(3)}`
    });
  } else if (variant === 3) {
    solution.push({
      title: "Identificazione Cinematica Termica",
      explanation: "Avendo imposto il culmine termico del motore come elemento noto, la variabile estranea di iniezione ($r_c$) diventa banalmente il vincolo delle temperature isobare.",
      formula: `T_2 = T_1 r^{\\gamma-1}, \\quad r_c = \\dfrac{T_3}{T_2}`,
      calculation: `T_2 = ${T1} \\cdot ${r}^{0.4} = ${T2.toFixed(1)} \\text{ K}\\\\r_c = \\dfrac{${T3}}{${T2.toFixed(1)}} = ${rc.toFixed(3)}`
    });
  }

  solution.push({ title: "Temperatura Terminale (Scarico)", explanation: "Transizione in calo isotropico prima della riapertura luce di scarico.", formula: `T_4 = T_3 (r_c/r)^{\\gamma-1}`, calculation: `T_4 = ${T3.toFixed(1)} \\cdot (${rc.toFixed(2)}/${r})^{0.4} = ${T4.toFixed(1)} \\text{ K}` });

  if (options.calculateWnet) {
    if (wPhase === 1) solution.push({ title: "Lavoro Negativo di Compressione", formula: `W_{12} = -\\Delta U_{12} = - c_v(T_2-T_1)`, calculation: `W_{12} = ${(-c_v*(T2-T1)/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Sforzo in input sul volano." });
    else if (wPhase === 2) solution.push({ title: "Lavoro di Pura Espansione Adiabatica", formula: `W_{34} = -\\Delta U_{34} = c_v(T_3-T_4)`, calculation: `W_{34} = ${(c_v*(T3-T4)/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Propulsione a fiamma esaurita sulla biella." });
    else solution.push({ title: "Lavoro (Firma del Motore)", formula: `W_{\\text{net}} = Q_{\\text{in}} - Q_{\\text{out}}`, calculation: `W_{\\text{net}} = ${(Qin/1000).toFixed(2)} - ${(Qout/1000).toFixed(2)} = ${(Wnet/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Saldo netto energia asse motore." });
  }

  if (options.calculateQ) {
    if (qPhase === 1) solution.push({ title: "Calore asportato dal ciclo", formula: `|Q_{\\text{out}}| = c_v(T_4-T_1)`, calculation: `|Q_{\\text{out}}| = \\dfrac{${c_v}(${T4.toFixed(1)} - ${T1})}{1000} = ${(Qout/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Tracciato in finta isocora di riavvio." });
    else if (qPhase === 2) solution.push({ title: "Potenziale Combustibile Immerso", formula: `Q_{\\text{in}} = c_p(T_3 - T_2)`, calculation: `Q_{\\text{in}} = ${(Qin/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Dato dal rateo d'iniezione per il cp aria espansa." });
    else solution.push({ title: "Spettro dei Flussi Termici", formula: `Q_{\\text{in}} = c_p(T_3 - T_2),\\quad |Q_{\\text{out}}| = c_v(T_4-T_1)`, calculation: `Q_{\\text{in}} = ${(Qin/1000).toFixed(2)},\\quad Q_{\\text{out}} = ${(Qout/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Oneri completi del circuito Diesel." });
  }

  if (options.calculateEta) solution.push({ title: "Rendimento", formula: `\\eta = \\dfrac{W_{\\text{net}}}{Q_{\\text{in}}}`, calculation: `\\eta = \\dfrac{${(Wnet/1000).toFixed(2)}}{${(Qin/1000).toFixed(2)}} = ${(eta).toFixed(4)}`, explanation: "Parametro d'efficienza di scala Diesel." });
  
  if (options.calculateDU) {
    if (duPhase === 1) solution.push({ title: "Interazione Termica 1-2", formula: `\\Delta U_{12} = c_v (T_2 - T_1)`, calculation: `\\Delta U_{12} = ${(c_v * (T2 - T1) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Coincidente all'energia immessa per lo schiacciamento gas." });
    else if (duPhase === 2) solution.push({ title: "Energia Interna d'Iniezione (2-3)", formula: `\\Delta U_{23} = c_v (T_3 - T_2)`, calculation: `\\Delta U_{23} = ${(c_v * (T3 - T2) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Diversa dal calore totale perché in Diesel la 2-3 eroga pure lavoro isobaro." });
    else if (duPhase === 3) solution.push({ title: "Decadenza Espulsiva (3-4)", formula: `\\Delta U_{34} = c_v (T_4 - T_3)`, calculation: `\\Delta U_{34} = ${(c_v * (T4 - T3) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Delta convertito totalmente in lavoro rotante." });
    else solution.push({ title: "Equilibrio a ciclo chiuso", formula: `\\Delta U_{tot} = 0`, calculation: "0 \\text{ J/kg}", explanation: "Ripetitivo e costante su una rotazione piena." });
  }

  if (options.calculateDS) {
    if (dsPhase === 1) solution.push({ title: "Entropia 1-2 in Motore", formula: `\\Delta S_{12} = 0`, calculation: "0 \\text{ J/(kg K)}", explanation: "Tratto modellato come idealmente reversibile e non dissipativo termicamente." });
    else if (dsPhase === 2) solution.push({ title: "Entropia Isobara d'Espansione (2-3)", formula: `\\Delta S_{23} = c_p \\ln(T_3/T_2)`, calculation: `\\Delta S = ${c_p} \\ln \\left(\\dfrac{${T3.toFixed(1)}}{${T2.toFixed(1)}}\\right) = ${(c_p * Math.log(T3/T2)).toFixed(2)} \\text{ J/kgK}`, explanation: "Diffusione espansiva della materia generata a canna accesa." });
    else if (dsPhase === 3) solution.push({ title: "Variazione adiabatica discendente", formula: `\\Delta S_{34} = 0`, calculation: "0 \\text{ J/(kg K)}", explanation: "I modelli scolari prevedono perdite nulle sui raccordi verticali/isentropici." });
    else solution.push({ title: "Rientrata Fumi e Abbattimento Entropia", formula: `\\Delta S_{41} = c_v \\ln(T_1/T_4)`, calculation: `${(c_v * Math.log(T1/T4)).toFixed(2)} \\text{ J/kgK}`, explanation: "Decremento d'entropia obbligatorio per sfiatare le particelle roventi fuoriuscendo." });
  }

  return { cycleType, text, solution };
}

function generateBrayton(options: ExerciseOptions): ExerciseData {
  const cycleType = 'brayton';
  const variant = randInt(1, 4);
  const T1 = randInt(288, 305);
  let rp: number; 
  let T2: number;
  let T3: number;
  let Qin_kJ: number;
  let eta: number;
  let text = "";

  if (variant === 1 || variant === 2 || variant === 4) {
    rp = randInt(8, 16); 
    T2 = T1 * Math.pow(rp, (gamma - 1) / gamma);
    eta = 1 - Math.pow(1 / rp, (gamma - 1) / gamma);
  } else {
    // variant 3 -> known eta, find rp
    eta = parseFloat(rand(0.35, 0.55, 2).toFixed(2));
    // eta = 1 - (1/rp)^((g-1)/g) => rp = (1/(1-eta))^(g/(g-1))
    rp = parseFloat(Math.pow(1 / (1 - eta), gamma / (gamma - 1)).toFixed(1));
    T2 = T1 * Math.pow(rp, (gamma - 1) / gamma);
  }

  if (variant === 1) {
    T3 = randInt(1100, 1500);
    Qin_kJ = parseFloat((c_p * (T3 - T2) / 1000).toFixed(2));
    text = `Un impianto turbogas stazionario a ciclo Brayton pompa aria fresca dall'ambiente ($T_1 = ${T1} \\text{ K}$). Alza la pressione manometrica di un fattore $r_p = ${rp}$ passandola ai combustori costantemente aperti. La stazza d'acciaio palettata resiste fino al picco focale di $T_3 = ${T3} \\text{ K}$.`;
  } else if (variant === 2) {
    Qin_kJ = randInt(600, 1200);
    T3 = T2 + (Qin_kJ * 1000 / c_p);
    text = `L'aria ($T_1 = ${T1} \\text{ K}$) subisce un salto compressivo radicale ($r_p = ${rp}$) entrando nella camera primaria di un ciclo Brayton. Costanti chimiche indicano che vi si liberano $Q_{\\text{in}} = ${Qin_kJ} \\text{ kJ/kg}$ nel passaggio isobaro. Si modella come gas perfetto.`;
  } else if (variant === 3) {
    T3 = randInt(Math.ceil(T2) + 600, 1500);
    Qin_kJ = parseFloat((c_p * (T3 - T2) / 1000).toFixed(2));
    text = `Un costruttore collauda una microturbina aerea ad aria ($T_1 = ${T1} \\text{ K}$). Le specifiche dei materiali indicano come tetto strutturale di lavoro la temperatura massima di fiamma a $T_3 = ${T3} \\text{ K}$. L'efficienza teorica dell'impianto si aggira storicamente intorno a $\\eta = ${(eta*100).toFixed(0)}\\%$.`;
  } else {
    // variant 4 -> known Wnet
    const Wnet_kJ = randInt(250, 600);
    Qin_kJ = parseFloat((Wnet_kJ / eta).toFixed(2));
    T3 = T2 + (Qin_kJ * 1000 / c_p);
    text = `Si calibra un rotore aeronautico (Ciclo Brayton asse singolo) che aspira quota aria a $T_1 = ${T1} \\text{ K}$. Con rapporto di compressione barica $r_p = ${rp}$, la centralina elettronica certifica all'albero dinamometrico una potenza meccanica asse generata pari a $W_{\\text{net}} = ${Wnet_kJ} \\text{ kJ/kg}$.`;
  }
  
  text += "\n\nSi richiede di determinare: ";
  const requests = [];
  if (variant === 3) requests.push("il rapporto manometrico di compressione ($r_p$)");
  if (options.calculateEta && variant !== 3) requests.push("rendimento termodinamico ($\\eta$)");

  let wPhase = randInt(1, 3);
  if (options.calculateWnet && variant !== 4) {
    if (wPhase === 1) requests.push("lavoro assorbito dal compressore ($W_{\\text{C}}$)");
    else if (wPhase === 2) requests.push("lavoro generato in turbina ($W_{\\text{T}}$)");
    else requests.push("lavoro utile netto ($W_{\\text{net}}$)");
  }

  let qPhase = randInt(1, 3);
  if (options.calculateQ) {
    if (qPhase === 1) requests.push("calore ceduto allo scarico radiante ($Q_{\\text{out}}$)");
    else if (qPhase === 2) requests.push("calore addotto dalla fiamma ($Q_{\\text{in}}$)");
    else requests.push("entrambi i flussi termici, assorbiti ed espulsi ($Q_{\\text{in}}, Q_{\\text{out}}$)");
  }
  
  let duPhase = randInt(1, 4);
  if (options.calculateDU) {
    if (duPhase === 1) requests.push("variazione di energia interna nel compressore ($\\Delta U_{12}$)");
    else if (duPhase === 2) requests.push("variazione di energia interna nel combustore ($\\Delta U_{23}$)");
    else if (duPhase === 3) requests.push("variazione di energia interna lungo la palettatura di turbina ($\\Delta U_{34}$)");
    else requests.push("variazione di energia interna allo scarico aperto ($\\Delta U_{41}$)");
  }

  let dsPhase = randInt(1, 4);
  if (options.calculateDS) {
    if (dsPhase === 1) requests.push("entropia durante la compressione ($\\Delta S_{12}$)");
    else if (dsPhase === 2) requests.push("gradiente entropico del bruciatore ($\\Delta S_{23}$)");
    else if (dsPhase === 3) requests.push("entropia durante l'espansione tecnica in turbina ($\\Delta S_{34}$)");
    else requests.push("entropia rigettata per dissipazione ($\\Delta S_{41}$)");
  }

  text += requests.join(", ") + ".";

  const Qin = Qin_kJ * 1000;
  const T4 = T3 * Math.pow(1 / rp, (gamma - 1) / gamma);
  const Qout = c_p * (T4 - T1);
  const Wcompressore = c_p * (T2 - T1);
  const Wturbina = c_p * (T3 - T4);
  const Wnet = Wturbina - Wcompressore; 

  const solution: SolutionStep[] = [];

  if (variant === 3) {
    solution.push({
      title: "Risalita al Rapporto di Pressione da Eta",
      explanation: "Essendo nota l'efficienza generale termodinamica del ciclo, si può ritroso risalire invertendo l'equazione del rendimento per turbogas perfetti.",
      formula: `\\eta = 1 - \\dfrac{1}{r_p^{\\frac{\\gamma-1}{\\gamma}}} \\implies r_p = \\left( \\dfrac{1}{1 - \\eta} \\right)^{\\frac{\\gamma}{\\gamma-1}}`,
      calculation: `r_p = \\left( \\dfrac{1}{1 - ${eta}} \\right)^{3.5} = ${rp.toFixed(1)}`
    });
  }

  solution.push({
    title: "Post-Compressione Adiabatica",
    explanation: "Si individua la variabile termica inziale prima di immettersi nei vari reattori di bruciatura e accensione.",
    formula: `T_2 = T_1 r_p^{\\frac{\\gamma-1}{\\gamma}}`,
    calculation: `T_2 = ${T1} \\cdot ${rp.toFixed(1)}^{0.286} = ${T2.toFixed(1)} \\text{ K}`
  });

  if (variant === 4) {
    solution.push({
      title: "Rilievo Calore da Efficienza e Albero",
      explanation: "Avendo i megawatt o joule al rotore e supponendo i calcoli dell'efficienza nota data la costruzione, il calore in transito totale speso per il fluido è determinabile.",
      formula: `\\eta = 1 - \\dfrac{1}{r_p^{0.286}}, \\quad Q_{\\text{in}} = \\dfrac{W_{\\text{net}}}{\\eta}, \\quad T_3 = T_2 + \\frac{Q_{\\text{in}}}{c_p}`,
      calculation: `\\eta = 1 - \\dfrac{1}{${rp}^{0.286}} = ${eta.toFixed(4)}\\\\Q_{\\text{in}} = \\dfrac{${(Wnet/1000).toFixed(2)}}{${eta.toFixed(3)}} = ${Qin_kJ} \\text{ kJ/kg}\\\\T_3 = ${T2.toFixed(1)} + \\dfrac{${Qin}}{${c_p}} = ${T3.toFixed(1)} \\text{ K}`
    });
  } else if (variant === 1 || variant === 3) {
    solution.push({ title: "Calore Iniettato (Vasca Fiamme)", formula: `Q_{\\text{in}} = c_p(T_3-T_2)`, calculation: `Q_{\\text{in}} = \\dfrac{${c_p}(${T3} - ${T2.toFixed(1)})}{1000} = ${Qin_kJ.toFixed(2)} \\text{ kJ/kg}`, explanation: "Quantità necessaria per coprire la differenza tra temperatura precompressa e bruciatore aperto isobaro." });
  } else if (variant === 2) {
    solution.push({ title: "Picco Termico Bruciatore", formula: `T_3 = T_2 + \\frac{Q_{\\text{in}}}{c_p}`, calculation: `T_3 = ${T2.toFixed(1)} + \\dfrac{${Qin}}{${c_p}} = ${T3.toFixed(1)} \\text{ K}`, explanation: "Si converte il potenziale in fiamma espansiva all'inizio della turbina." });
  }

  solution.push({ title: "Spinta all'ugello di scarico (T4)", formula: `T_4 = T_3 \\left(\\dfrac{1}{r_p}\\right)^{\\frac{\\gamma-1}{\\gamma}}`, calculation: `T_4 = ${T3.toFixed(1)} \\cdot \\left(\\dfrac{1}{${rp.toFixed(1)}}\\right)^{0.286} = ${T4.toFixed(1)} \\text{ K}`, explanation: "Condizione termica dei fumi espulsi post turbina di bassa pressione all'uscita." });
  
  if (options.calculateEta && variant !== 3 && variant !== 4) solution.push({ title: "Rendimento Analitico Termodinamico", formula: `\\eta = 1 - 1/r_p^{\\frac{\\gamma-1}{\\gamma}}`, calculation: `${(eta).toFixed(4)}`, explanation: "Parametro di forma del diagramma Brayton." });
  
  if (options.calculateWnet && variant !== 4) {
    if (wPhase === 1) solution.push({ title: "Assorbimento Compressore", formula: `W_C = c_p(T_2-T_1)`, calculation: `W_C = ${(Wcompressore/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Lavoro parassita per incrementare la densità dell'aria prelevata." });
    else if (wPhase === 2) solution.push({ title: "Spinta Pura della Turbina", formula: `W_T = c_p(T_3-T_4)`, calculation: `W_T = ${(Wturbina/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Lavoro meccanico grezzo estratto dai gas infiammati in forte rotazione espansiva." });
    else solution.push({ title: "Potenza Netta Asse Macchina", formula: `W_{\\text{net}} = W_T - W_C`, calculation: `W_{\\text{net}} = ${(Wnet/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Firma fluida attiva residua a valle dei compressori per l'output elettrico o propulsivo." });
  }

  if (options.calculateQ) {
    if (qPhase === 1) solution.push({ title: "Radiazione Scarico Termico", formula: `|Q_{\\text{out}}| = c_p(T_4-T_1)`, calculation: `|Q_{\\text{out}}| = ${(Qout/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Calore fittiziamente espulso in scia nell'atmosfera." });
    else if (qPhase === 2) solution.push({ title: "Regime Iniezione Combustibile", formula: `Q_{\\text{in}} = c_p(T_3-T_2)`, calculation: `Q_{\\text{in}} = ${(Qin/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Integrazione isobara del calore speso per compensare i flussi volumetrici." });
    else solution.push({ title: "Oneri Termici Globali", formula: `Q_{\\text{in}} = c_p(T_3-T_2),\\quad |Q_{\\text{out}}| = c_p(T_4-T_1)`, calculation: `Q_{\\text{in}} = ${(Qin/1000).toFixed(2)},\\quad Q_{\\text{out}} = ${(Qout/1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Tutti gli scambi per radiazione e conduzione isobari." });
  }
  
  if (options.calculateDU) {
    if (duPhase === 1) solution.push({ title: "Energia Interna Compressione (1-2)", formula: `\\Delta U_{12} = c_v (T_2 - T_1)`, calculation: `\\Delta U_{12} = ${(c_v * (T2 - T1) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Risposta statica all'accelerazione al rotore (valutata con cv, non cp!)." });
    else if (duPhase === 2) solution.push({ title: "Energia Interna Combustione (2-3)", formula: `\\Delta U_{23} = c_v (T_3 - T_2)`, calculation: `\\Delta U_{23} = ${(c_v * (T3 - T2) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Accumulo calorico che non include il volume espanso spinto dai gas isobari, a differenza del delta H." });
    else if (duPhase === 3) solution.push({ title: "Energia Interna Turbina (3-4)", formula: `\\Delta U_{34} = c_v (T_4 - T_3)`, calculation: `\\Delta U_{34} = ${(c_v * (T4 - T3) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Contrazione pura di atomi dovata allo sfogo dei condotti." });
    else solution.push({ title: "Energia Interna Scarico (4-1)", formula: `\\Delta U_{41} = c_v (T_1 - T_4)`, calculation: `\\Delta U_{41} = ${(c_v * (T1 - T4) / 1000).toFixed(2)} \\text{ kJ/kg}`, explanation: "Simulazione in calata fittizia a ritroso." });
  }

  if (options.calculateDS) {
    if (dsPhase === 1) solution.push({ title: "Condotta Isentropica Compressione", formula: `\\Delta S_{12} = 0`, calculation: "0 \\text{ J/(kg K)}", explanation: "Simulata senza alcun attrito d'ingranaggi (Reversibile)." });
    else if (dsPhase === 2) solution.push({ title: "Entropia Isobara Bruciatore", formula: `\\Delta S_{23} = c_p \\ln(T_3/T_2)`, calculation: `${(c_p * Math.log(T3/T2)).toFixed(2)} \\text{ J/kgK}`, explanation: "Costruzione volumetrica incrementale dell'entalpia a fiamma viva." });
    else if (dsPhase === 3) solution.push({ title: "Entropia Scarico Turbina Centrale", formula: `\\Delta S_{34} = 0`, calculation: "0 \\text{ J/(kg K)}", explanation: "Tracciato rettilineo verticale in espulsione fluida." });
    else solution.push({ title: "Entropia Espulsa e Rinchiusa all'aria", formula: `\\Delta S_{41} = c_p \\ln(T_1/T_4)`, calculation: `${(c_p * Math.log(T1/T4)).toFixed(2)} \\text{ J/kgK}`, explanation: "Decadenza fittizia a ritroso termodinamica atmosferica." });
  }

  return { cycleType, text, solution };
}
