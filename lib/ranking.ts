// Logica di classifica (pura, senza dipendenze React).
// Il livello di un gruppo muscolare è il migliore tra i suoi esercizi di riferimento:
// e1RM (Epley, storico completo) ÷ peso corporeo, confrontato con le soglie Strength Level.
// Fonti (uomini, "Entire Community", dati di marzo 2026):
// bench-press, squat, sled-leg-press (leg-press), leg-extension, shoulder-press (overhead-press),
// lat-pulldown, bent-over-row (barbell-row), dumbbell-curl, barbell-curl, lying-tricep-extension,
// tricep-pushdown, seated-leg-curl, romanian-deadlift, hip-thrust, hip-adduction,
// machine-calf-raise (calf-raise), wrist-curl (non usato: manca l'esercizio nel database).
// https://strengthlevel.com/strength-standards/<slug>

export type LiftKey =
  | 'bench'
  | 'squat'
  | 'leg_press'
  | 'leg_extension'
  | 'shoulder_press'
  | 'lat_pulldown'
  | 'bent_row'
  | 'dumbbell_curl'
  | 'barbell_curl'
  | 'lying_tricep'
  | 'tricep_pushdown'
  | 'seated_leg_curl'
  | 'rdl'
  | 'hip_thrust'
  | 'hip_adduction'
  | 'machine_calf'
  | 'cable_crunch'
  | 'incline_bench'
  | 'arm_curl'
  | 'face_pull'
  | 'lateral_raise'
  | 'front_raise'
  | 'bulgarian'
  | 'chest_press'
  | 'incline_chest_press'
  | 'seated_cable_row'
  | 'rear_delt_fly'
  | 'incline_db_curl'
  | 'hammer_curl'
  | 'spider_curl'
  | 'shrug'
  | 'chest_fly'
  | 'croci'
  | 'abdominal_machine'
  | 'hack_squat'
  | 'triceps_extension'
  | 'hyperextension'

// Soglie per Principiante, Novizio, Intermedio, Avanzato, Élite (rapporto 1RM / peso corporeo)
export const LIFT_STANDARDS: Record<LiftKey, { label: string; levels: number[]; basis?: '10RM' }> = {
  bench: { label: 'Panca piana', levels: [0.5, 1.0, 1.25, 1.5, 2.0] },
  squat: { label: 'Squat', levels: [0.75, 1.25, 1.75, 2.25, 2.75] },
  leg_press: { label: 'Pressa', levels: [1.25, 2.0, 2.75, 4.0, 5.25] },
  leg_extension: { label: 'Leg extension', levels: [0.5, 1.0, 1.25, 1.75, 2.5] },
  shoulder_press: { label: 'Military press', levels: [0.35, 0.55, 0.8, 1.05, 1.35] },
  lat_pulldown: { label: 'Lat machine', levels: [0.5, 0.75, 1.0, 1.5, 1.75] },
  bent_row: { label: 'Row', levels: [0.5, 0.75, 1.0, 1.5, 1.75] },
  dumbbell_curl: { label: 'Curl manubri', levels: [0.1, 0.15, 0.3, 0.4, 0.55] },
  barbell_curl: { label: 'Curl bilanciere', levels: [0.25, 0.4, 0.6, 0.8, 1.05] },
  lying_tricep: { label: 'French press', levels: [0.2, 0.35, 0.55, 0.75, 1.0] },
  tricep_pushdown: { label: 'Push down', levels: [0.25, 0.45, 0.7, 1.05, 1.4] },
  seated_leg_curl: { label: 'Leg curl', levels: [0.5, 0.75, 1.0, 1.5, 2.0] },
  rdl: { label: 'RDL', levels: [0.75, 1.0, 1.5, 2.0, 2.75] },
  hip_thrust: { label: 'Hip thrust', levels: [0.5, 1.25, 1.75, 2.75, 3.75] },
  hip_adduction: { label: 'Adduttori', levels: [0.5, 0.75, 1.25, 2.0, 2.5] },
  machine_calf: { label: 'Polpacci (macchina)', levels: [0.5, 1.0, 1.75, 2.75, 3.75] },
  cable_crunch: { label: 'Crunch ai cavi', levels: [0.25, 0.5, 0.75, 1.25, 1.75] },
  // Standard senza fonte pubblica (dati forniti in strength_standards_expanded.csv).
  // basis '10RM': soglie sul carico per 10 ripetizioni, convertite in 1RM equivalente con Epley (x 1 + 10/30).
  // Manubri: soglie per singolo manubrio (il CSV indica il totale dei due per curl panca e hammer, quindi dimezzate).
  incline_bench: { label: 'Panca inclinata', levels: [0.35, 0.65, 0.9, 1.15, 1.5] },
  arm_curl: { label: 'Arm curl', levels: [0.1, 0.18, 0.28, 0.38, 0.5], basis: '10RM' },
  face_pull: { label: 'Face pull', levels: [0.08, 0.14, 0.22, 0.3, 0.4], basis: '10RM' },
  lateral_raise: { label: 'Alzate laterali', levels: [0.05, 0.1, 0.16, 0.23, 0.32], basis: '10RM' },
  front_raise: { label: 'Alzate frontali', levels: [0.05, 0.1, 0.16, 0.23, 0.32], basis: '10RM' },
  bulgarian: { label: 'Affondi bulgari', levels: [0.25, 0.5, 0.75, 1.0, 1.35] },
  chest_press: { label: 'Chest press', levels: [0.35, 0.6, 0.9, 1.2, 1.55], basis: '10RM' },
  incline_chest_press: { label: 'Chest press inclinato', levels: [0.3, 0.55, 0.85, 1.15, 1.5], basis: '10RM' },
  seated_cable_row: { label: 'Pulley', levels: [0.25, 0.45, 0.7, 0.95, 1.25], basis: '10RM' },
  rear_delt_fly: { label: 'Reverse fly', levels: [0.05, 0.1, 0.18, 0.28, 0.4], basis: '10RM' },
  incline_db_curl: { label: 'Curl panca inclinata', levels: [0.03, 0.06, 0.1, 0.14, 0.19], basis: '10RM' },
  hammer_curl: { label: 'Hammer curl', levels: [0.04, 0.075, 0.12, 0.17, 0.225], basis: '10RM' },
  spider_curl: { label: 'Spider curl', levels: [0.06, 0.12, 0.2, 0.28, 0.38], basis: '10RM' },
  shrug: { label: 'Scrollate', levels: [0.5, 0.9, 1.4, 2.0, 2.75], basis: '10RM' },
  chest_fly: { label: 'Chest fly', levels: [0.15, 0.3, 0.5, 0.7, 0.95], basis: '10RM' },
  croci: { label: 'Croci', levels: [0.1, 0.2, 0.35, 0.5, 0.7], basis: '10RM' },
  abdominal_machine: { label: 'Abdominal machine', levels: [0.15, 0.3, 0.5, 0.7, 0.95], basis: '10RM' },
  hack_squat: { label: 'Hack squat', levels: [0.75, 1.25, 1.75, 2.5, 3.5], basis: '10RM' },
  triceps_extension: { label: 'Triceps extension', levels: [0.1, 0.2, 0.32, 0.45, 0.62], basis: '10RM' },
  hyperextension: { label: 'Hyperextension', levels: [0.1, 0.25, 0.5, 0.8, 1.2], basis: '10RM' },
}

// Esercizi di riferimento per gruppo muscolare del database.
// Core e Avambracci non hanno uno standard disponibile: restano "non valutati".
export const MUSCLE_REFERENCES: Partial<Record<string, LiftKey[]>> = {
  Petto: ['bench', 'incline_bench', 'chest_press', 'incline_chest_press', 'chest_fly', 'croci'],
  Spalle: ['shoulder_press', 'lateral_raise', 'front_raise', 'face_pull', 'rear_delt_fly'],
  Dorso: ['lat_pulldown', 'bent_row', 'seated_cable_row', 'shrug'],
  Bicipiti: ['dumbbell_curl', 'barbell_curl', 'arm_curl', 'incline_db_curl', 'hammer_curl', 'spider_curl'],
  Tricipiti: ['lying_tricep', 'tricep_pushdown', 'triceps_extension'],
  Quadricipiti: ['squat', 'leg_press', 'leg_extension', 'bulgarian', 'hack_squat'],
  Femorali: ['seated_leg_curl', 'rdl'],
  Glutei: ['hip_thrust'],
  Adduttori: ['hip_adduction'],
  Polpacci: ['machine_calf'],
  Core: ['cable_crunch', 'abdominal_machine'],
  Lombari: ['hyperextension'],
}

export const TIER_NAMES = ['Sotto soglia', 'Principiante', 'Novizio', 'Intermedio', 'Avanzato', 'Élite'] as const
export const TIER_COLORS = ['#b9b3ab', '#8a8178', '#3f8f6b', '#2f72c9', '#8a4fd6', '#e96742'] as const

export interface MuscleStat {
  volume: number
  sessions: number
}

export interface RankedSnapshotRow {
  user_id: string
  display_name: string
  body_weight: number
  muscles: Record<string, MuscleStat>
  lifts: Partial<Record<LiftKey, number>>
}

export interface MuscleRank {
  muscle: string
  tier: number // 0..5, -1 = non valutato
  tierName: string
  color: string
  ratio: number | null
  reference: string | null // esercizio che determina il livello
  relativeVolume: number
  sessions: number
}

/** Numero di soglie raggiunte (0 = sotto Principiante, 5 = Élite). */
export function tierFromRatio(ratio: number, lift: LiftKey): number {
  const { levels, basis } = LIFT_STANDARDS[lift]
  // Soglie su 10RM -> 1RM equivalente con la formula di Epley usata nell'app: 1 + reps/30
  const factor = basis === '10RM' ? 1 + 10 / 30 : 1
  let tier = 0
  for (const threshold of levels) {
    if (ratio >= threshold * factor) tier += 1
  }
  return tier
}

export function liftRatio(e1rm: number, bodyWeight: number): number | null {
  if (!(bodyWeight > 0) || !(e1rm > 0)) return null
  return e1rm / bodyWeight
}

/**
 * Rank per gruppo muscolare.
 * - Mai allenato negli ultimi 30 giorni: non valutato.
 * - Allenato almeno una volta: livello migliore tra gli esercizi di riferimento, con minimo Principiante
 *   (anche senza esercizio di riferimento o con carichi sotto la prima soglia).
 */
export function computeMuscleRanks(row: RankedSnapshotRow): MuscleRank[] {
  // row.muscles contiene solo i gruppi allenati nella finestra (30 giorni)
  const muscles = Object.keys(row.muscles).sort()

  return muscles.map(muscle => {
    const stat = row.muscles[muscle]
    const relativeVolume = row.body_weight > 0 ? stat.volume / row.body_weight : 0
    const trained = stat.sessions > 0

    let best: { tier: number; ratio: number; lift: LiftKey } | null = null
    for (const lift of MUSCLE_REFERENCES[muscle] ?? []) {
      const e1rm = row.lifts[lift]
      if (e1rm === undefined) continue
      const ratio = liftRatio(e1rm, row.body_weight)
      if (ratio === null) continue
      const tier = tierFromRatio(ratio, lift)
      if (!best || tier > best.tier || (tier === best.tier && ratio > best.ratio)) {
        best = { tier, ratio, lift }
      }
    }

    if (!trained) {
      return { muscle, tier: -1, tierName: 'Non valutato', color: '#c9c3bc', ratio: null, reference: null, relativeVolume, sessions: 0 }
    }
    const tier = Math.max(1, best?.tier ?? 1)
    return {
      muscle,
      tier,
      tierName: TIER_NAMES[tier],
      color: TIER_COLORS[tier],
      ratio: best?.ratio ?? null,
      reference: best ? LIFT_STANDARDS[best.lift].label : null,
      relativeVolume,
      sessions: stat.sessions,
    }
  })
}

export const LEVEL_WEIGHT = 0.7 // peso del livello (carico relativo al peso corporeo)
export const VOLUME_WEIGHT = 0.3 // peso del volume relativo: volutamente sotto il 50%

export interface MuscleComparison {
  muscle: string
  me: MuscleRank | null
  opponent: MuscleRank | null
  meScore: number | null // punteggio composito 0..1
  opponentScore: number | null
  winner: 'me' | 'opponent' | 'tie' | null
}

/**
 * Punteggio di un gruppo = LEVEL_WEIGHT x (livello / 5) + VOLUME_WEIGHT x quota di volume nella coppia.
 * Vince chi ha il punteggio più alto; se manca uno dei due (gruppo non allenato) non c'è vincitore.
 */
export function compareMuscles(me: RankedSnapshotRow, opponent: RankedSnapshotRow): MuscleComparison[] {
  const myRanks = new Map(computeMuscleRanks(me).map(r => [r.muscle, r]))
  const theirRanks = new Map(computeMuscleRanks(opponent).map(r => [r.muscle, r]))
  const muscles = [...new Set([...myRanks.keys(), ...theirRanks.keys()])].sort()

  return muscles.map(muscle => {
    const a = myRanks.get(muscle) ?? null
    const b = theirRanks.get(muscle) ?? null
    if (!a || !b || a.tier < 0 || b.tier < 0) {
      return { muscle, me: a, opponent: b, meScore: null, opponentScore: null, winner: null }
    }
    const pairVolume = a.relativeVolume + b.relativeVolume
    const shareA = pairVolume > 0 ? a.relativeVolume / pairVolume : 0.5
    const shareB = 1 - shareA
    const scoreA = LEVEL_WEIGHT * (a.tier / 5) + VOLUME_WEIGHT * shareA
    const scoreB = LEVEL_WEIGHT * (b.tier / 5) + VOLUME_WEIGHT * shareB
    const diff = scoreA - scoreB
    const winner: MuscleComparison['winner'] = Math.abs(diff) < 1e-9 ? 'tie' : diff > 0 ? 'me' : 'opponent'
    return { muscle, me: a, opponent: b, meScore: scoreA, opponentScore: scoreB, winner }
  })
}

/** Punteggio di sfida: numero di gruppi vinti da ciascuno. */
export function challengeScore(comparisons: MuscleComparison[]) {
  return comparisons.reduce(
    (acc, c) => {
      if (c.winner === 'me') acc.me += 1
      else if (c.winner === 'opponent') acc.opponent += 1
      return acc
    },
    { me: 0, opponent: 0 },
  )
}
