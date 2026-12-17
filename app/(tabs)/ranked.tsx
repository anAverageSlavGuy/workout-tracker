import { useMemo, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Platform, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../lib/auth'
import { colors } from '../../constants/colors'
import { BodyMap } from '../../components/BodyMap'
import { useRankedSnapshot, useAllUserProfiles, useMyUserProfile, useSaveDisplayName } from '../../hooks/useRanked'
import { useNutritionProfile } from '../../hooks/useNutrition'
import {
  compareMuscles,
  challengeScore,
  computeMuscleRanks,
  TIER_COLORS,
  TIER_NAMES,
  MUSCLE_REFERENCES,
  type RankedSnapshotRow,
  type MuscleRank,
} from '../../lib/ranking'

const NEUTRAL = '#dcd6cf'

function notify(message: string) {
  if (Platform.OS === 'web') window.alert(message)
  else Alert.alert('Ranked', message)
}

export default function RankedScreen() {
  const { user } = useAuth()
  const router = useRouter()
  const { data: snapshot = [], isLoading: snapshotLoading, error: snapshotError, refetch: refetchSnapshot, isRefetching } = useRankedSnapshot(30)
  const { data: profiles = [] } = useAllUserProfiles()
  const { data: myProfile, isLoading: myProfileLoading } = useMyUserProfile()
  const saveName = useSaveDisplayName()
  const { data: nutritionProfile } = useNutritionProfile()
  const [nameDraft, setNameDraft] = useState('')
  const [opponentId, setOpponentId] = useState<string | null>(null)

  const me = useMemo(() => snapshot.find(r => r.user_id === user?.id) ?? null, [snapshot, user?.id])
  const opponent = useMemo(() => snapshot.find(r => r.user_id === opponentId) ?? null, [snapshot, opponentId])
  const myRanks = useMemo(() => (me ? new Map(computeMuscleRanks(me).map(r => [r.muscle, r])) : new Map<string, MuscleRank>()), [me])
  const comparisons = useMemo(() => (me && opponent ? compareMuscles(me, opponent) : []), [me, opponent])
  const score = useMemo(() => challengeScore(comparisons), [comparisons])

  async function handleSaveName() {
    const name = nameDraft.trim()
    if (name.length < 2 || name.length > 30) {
      notify('Il nome deve avere tra 2 e 30 caratteri')
      return
    }
    try {
      await saveName.mutateAsync(name)
      setNameDraft('')
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Errore durante il salvataggio')
    }
  }

  const colorFor = (rankMap: Map<string, MuscleRank>) => (muscle: string) => {
    const rank = rankMap.get(muscle)
    return rank && rank.tier >= 0 ? rank.color : NEUTRAL
  }

  if (snapshotLoading || myProfileLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}><ActivityIndicator color={colors.accent} /></View>
      </SafeAreaView>
    )
  }

  // Sfida: dettaglio con un gym bro
  if (opponentId && opponent && me) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <TouchableOpacity style={styles.back} onPress={() => setOpponentId(null)}>
            <Ionicons name="chevron-back" size={18} color={colors.accent} />
            <Text style={styles.backText}>TUTTI I GYM BROS</Text>
          </TouchableOpacity>

          <Text style={styles.title}>SFIDA</Text>
          <View style={styles.versus}>
            <Text style={styles.versusName} numberOfLines={1}>{myProfile?.display_name ?? 'Tu'}</Text>
            <Text style={styles.versusVs}>VS</Text>
            <Text style={styles.versusName} numberOfLines={1}>{opponent.display_name}</Text>
          </View>
          <Text style={styles.score}>{score.me} - {score.opponent}</Text>
          <Text style={styles.note}>Gruppi vinti. Punteggio per gruppo: livello 70% + volume relativo al peso corporeo 30% (ultimi 30 giorni). Un gruppo conta solo se allenato da entrambi.</Text>

          <View style={styles.bodies}>
            <View style={styles.bodyCol}>
              <BodyMap title="TU" colorOf={colorFor(myRanks)} />
            </View>
            <View style={styles.bodyCol}>
              <BodyMap title={opponent.display_name.toUpperCase()} colorOf={colorFor(new Map(computeMuscleRanks(opponent).map(r => [r.muscle, r])))} />
            </View>
          </View>

          <View style={styles.section}>
            {comparisons.length === 0 ? (
              <Text style={styles.note}>Nessun allenamento registrato negli ultimi 30 giorni.</Text>
            ) : comparisons.map(c => (
              <View key={c.muscle} style={styles.compRow}>
                <View style={styles.compHead}>
                  <Text style={[styles.compSide, c.winner === 'me' && styles.winner]}>
                    {c.me ? c.me.tierName : '—'}
                  </Text>
                  <Text style={styles.compMuscle}>{c.muscle}</Text>
                  <Text style={[styles.compSide, styles.compRight, c.winner === 'opponent' && styles.winner]}>
                    {c.opponent ? c.opponent.tierName : '—'}
                  </Text>
                </View>
                <View style={styles.compBars}>
                  <Bar value={c.me?.relativeVolume ?? 0} max={maxVolume(comparisons)} color={c.me?.color ?? NEUTRAL} align="left" />
                  <Bar value={c.opponent?.relativeVolume ?? 0} max={maxVolume(comparisons)} color={c.opponent?.color ?? NEUTRAL} align="right" />
                </View>
                <Text style={styles.compDetail}>
                  {c.meScore !== null && c.opponentScore !== null
                    ? `punteggio ${Math.round(c.meScore * 100)} - ${Math.round(c.opponentScore * 100)}  ·  ${c.me?.sessions ?? 0} vs ${c.opponent?.sessions ?? 0} sessioni`
                    : `${c.me ? `${c.me.sessions} sessioni` : '—'}  ·  ${c.opponent ? `${c.opponent.sessions} sessioni` : '—'}`}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    )
  }

  // Schermata principale
  const snapshotById = new Map(snapshot.map(r => [r.user_id, r]))
  const others = profiles.filter(p => p.user_id !== user?.id)

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>RANKED</Text>

        {snapshotError ? (
          <View style={styles.section}>
            <Text style={styles.note}>
              Classifica non disponibile. Esegui sql/ranked.sql nel SQL Editor di Supabase.
            </Text>
          </View>
        ) : null}

        {!myProfile ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>NOME IN CLASSIFICA</Text>
            <TextInput
              style={styles.input}
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Es. Luca"
              placeholderTextColor={colors.textDim}
              maxLength={30}
            />
            <TouchableOpacity style={styles.btn} onPress={handleSaveName} disabled={saveName.isPending}>
              {saveName.isPending
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>SALVA NOME</Text>}
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>IL TUO CORPO</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
              <Text style={styles.link}>{me ? 'MODIFICA PESO' : 'IMPOSTA PESO'}</Text>
            </TouchableOpacity>
          </View>

          {!me ? (
            <View style={styles.checklist}>
              <Text style={styles.note}>{myProfile ? '✓' : '✗'} Nome in classifica {myProfile ? `(${myProfile.display_name})` : ''}</Text>
              <Text style={styles.note}>
                {nutritionProfile?.body_weight ? '✓' : '✗'} Peso corporeo {nutritionProfile?.body_weight ? `(${nutritionProfile.body_weight} kg)` : ''}
              </Text>
              {nutritionProfile?.body_weight && myProfile ? (
                <>
                <Text style={styles.note}>Dati salvati ma non ancora in classifica.</Text>
                <TouchableOpacity style={styles.btn} onPress={() => void refetchSnapshot()} disabled={isRefetching}>
                  {isRefetching ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>AGGIORNA CLASSIFICA</Text>}
                </TouchableOpacity>
                </>
              ) : (
                <Text style={styles.note}>
                  Inserisci il peso in Profilo › Nutrition e premi SALVA NUTRITION. Il nome si imposta sopra.
                </Text>
              )}
            </View>
          ) : (
            <>
              <View style={styles.bodyCenter}>
                <BodyMap colorOf={colorFor(myRanks)} size={220} />
              </View>
              <View style={styles.legend}>
                {TIER_NAMES.slice(1).map((name, i) => (
                  <View key={name} style={styles.legendItem}>
                    <View style={[styles.dot, { backgroundColor: TIER_COLORS[i + 1] }]} />
                    <Text style={styles.legendText}>{name}</Text>
                  </View>
                ))}
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: NEUTRAL }]} />
                  <Text style={styles.legendText}>Non valutato</Text>
                </View>
              </View>
            </>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>GYM BROS</Text>
          {others.length === 0 ? (
            <Text style={styles.note}>Nessun altro utente ancora registrato.</Text>
          ) : others.map(p => {
            const row = snapshotById.get(p.user_id)
            return (
              <TouchableOpacity
                key={p.user_id}
                style={[styles.opponent, !row && styles.opponentDisabled]}
                disabled={!row || !me}
                onPress={() => setOpponentId(p.user_id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.opponentName}>{p.display_name}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
              </TouchableOpacity>
            )
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

function maxVolume(comparisons: ReturnType<typeof compareMuscles>) {
  return Math.max(1, ...comparisons.flatMap(c => [c.me?.relativeVolume ?? 0, c.opponent?.relativeVolume ?? 0]))
}

function Bar({ value, max, color, align }: { value: number; max: number; color: string; align: 'left' | 'right' }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <View style={[styles.barTrack, { justifyContent: align === 'left' ? 'flex-end' : 'flex-start' }]}>
      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, paddingBottom: 110, gap: 18 },
  title: { fontSize: 28, fontWeight: '900', color: colors.text, letterSpacing: 1 },
  section: { borderRadius: 22, backgroundColor: colors.surface, padding: 18, gap: 12, shadowColor: '#6b625c', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
  sectionTitle: { fontSize: 12, color: colors.text, fontWeight: '900', letterSpacing: 2 },
  note: { fontSize: 12, color: colors.textMuted, lineHeight: 17 },
  checklist: { gap: 6 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  link: { fontSize: 10, color: colors.accent, fontWeight: '900', letterSpacing: 2 },
  input: { borderRadius: 14, color: colors.text, backgroundColor: colors.bg, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  btn: { backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 13, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 3 },
  bodyCenter: { alignItems: 'center' },
  bodies: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  bodyCol: { flex: 1, minWidth: 0 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 10, color: colors.textMuted, fontWeight: '700' },
  opponent: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.bg },
  opponentDisabled: { opacity: 0.5 },
  opponentName: { fontSize: 15, color: colors.text, fontWeight: '800' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backText: { fontSize: 10, color: colors.accent, fontWeight: '900', letterSpacing: 2 },
  versus: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  versusName: { flex: 1, fontSize: 15, fontWeight: '900', color: colors.text, textAlign: 'center' },
  versusVs: { fontSize: 12, fontWeight: '900', color: colors.textDim, marginHorizontal: 8 },
  score: { fontSize: 36, fontWeight: '900', color: colors.accent, textAlign: 'center' },
  compRow: { gap: 6, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.bg },
  compHead: { flexDirection: 'row', alignItems: 'center' },
  compSide: { flex: 1, fontSize: 12, color: colors.textMuted, fontWeight: '700' },
  compRight: { textAlign: 'right' },
  compMuscle: { fontSize: 12, color: colors.text, fontWeight: '900', letterSpacing: 1, textAlign: 'center' },
  winner: { color: colors.accent, fontWeight: '900' },
  compBars: { flexDirection: 'row', gap: 6 },
  barTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.bg, overflow: 'hidden', flexDirection: 'row' },
  barFill: { height: 8, borderRadius: 4 },
  compDetail: { fontSize: 10, color: colors.textDim, textAlign: 'center' },
})
