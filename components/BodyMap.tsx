import { View, StyleSheet, Text } from 'react-native'
import Svg, { G, Path, Text as SvgText } from 'react-native-svg'
import { colors } from '../constants/colors'
import { FRONT_PARTS, BACK_PARTS, HEAD_FRONT, HEAD_BACK, type BodyPart } from './bodyMapData'

// Mappa anatomica da corpo-muscoli.svg. Ogni distretto è colorabile singolarmente:
// colorOf riceve il nome del gruppo muscolare del database.

const SILHOUETTE = '#4a4a4a'
const MUSCLE_DEFAULT = '#d9d9d9'
const NEUTRAL = '#c4c4c4'

// classe del distretto nell'SVG -> gruppo muscolare nel database (null = non colorabile)
const GROUP_TO_MUSCLE: Record<string, string | null> = {
  pettorali: 'Petto',
  deltoidi: 'Spalle',
  bicipiti: 'Bicipiti',
  tricipiti: 'Tricipiti',
  avambracci: 'Avambracci',
  addominali: 'Core',
  obliqui: 'Core',
  quadricipiti: 'Quadricipiti',
  adduttori: 'Adduttori',
  femorali: 'Femorali',
  glutei: 'Glutei',
  polpacci: 'Polpacci',
  dorsali: 'Dorso',
  trapezio: 'Dorso',
  infraspinati: 'Dorso',
  lombari: 'Dorso',
  collo: null,
  tibiali: null,
  neutro: null,
}

const ALL_PARTS: BodyPart[] = [...FRONT_PARTS, ...BACK_PARTS]

// size: larghezza fissa opzionale; senza size occupa la colonna in cui è inserita.
export function BodyMap({ colorOf, title, size }: {
  colorOf: (muscle: string) => string
  title?: string
  size?: number
}) {
  const fillFor = (part: BodyPart) => {
    if (part.g === 'neutro') return NEUTRAL
    const muscle = GROUP_TO_MUSCLE[part.g]
    return muscle ? colorOf(muscle) : MUSCLE_DEFAULT
  }

  return (
    <View style={[styles.wrap, size ? { width: size } : { width: '100%' }]}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <View style={styles.box}>
        <Svg width="100%" height="100%" viewBox="0 0 880 990" preserveAspectRatio="xMidYMid meet">
          {/* sagoma scura sotto ai distretti */}
          <G fill={SILHOUETTE} stroke={SILHOUETTE} strokeWidth={14} strokeLinejoin="round">
            <Path d={HEAD_FRONT} />
            <Path d={HEAD_BACK} />
            {ALL_PARTS.map((p, i) => <Path key={`s-${i}`} d={p.d} />)}
          </G>
          {/* distretti colorati */}
          <G stroke={SILHOUETTE} strokeWidth={2} strokeLinejoin="round">
            {ALL_PARTS.map((p, i) => <Path key={`m-${i}`} d={p.d} fill={fillFor(p)} />)}
          </G>
          <SvgText x={220} y={965} fontSize={34} fontWeight="bold" fill="#111" textAnchor="middle">FRONTE</SvgText>
          <SvgText x={660} y={965} fontSize={34} fontWeight="bold" fill="#111" textAnchor="middle">RETRO</SvgText>
        </Svg>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 6 },
  box: { width: '100%', aspectRatio: 880 / 990 },
  title: { fontSize: 9, color: colors.textMuted, fontWeight: '900', letterSpacing: 2 },
})
