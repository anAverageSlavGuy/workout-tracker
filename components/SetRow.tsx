import { useEffect, useRef, useState } from 'react'
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { SessionSet } from '../lib/types'
import { colors } from '../constants/colors'

interface Props {
  set: SessionSet
  onDelete: () => void
  onUpdate: (weight: number, reps: number | null, rpe?: number | null, setType?: SessionSet['set_type']) => void
}

export function SetRow({ set, onDelete, onUpdate }: Props) {
  const [weight, setWeight] = useState(set.weight.toString())
  const [reps, setReps] = useState(set.reps?.toString() ?? '')
  const [editing, setEditing] = useState(false)
  const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const repsRef = useRef<TextInput>(null)
  const [rpePickerVisible, setRpePickerVisible] = useState(false)

  useEffect(() => {
    if (!editing) {
      setWeight(set.weight.toString())
      setReps(set.reps?.toString() ?? '')
    }
  }, [editing, set.reps, set.weight])

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current)
    }
  }, [])

  function save() {
    const w = parseFloat(weight.replace(',', '.'))
    const r = reps.trim() === '' ? null : parseInt(reps, 10)
    if (!isNaN(w) && (r === null || (!isNaN(r) && r > 0))) onUpdate(w, r, set.rpe, set.set_type)
  }

  function handleFocus() {
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current)
  }

  function handleBlur() {
    save()
    blurTimeoutRef.current = setTimeout(() => setEditing(false), 80)
  }

  function closeEdit() {
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current)
    save()
    setEditing(false)
  }

  function toggleSetType(type: 'topset' | 'backoff') {
    onUpdate(set.weight, set.reps, set.rpe, set.set_type === type ? null : type)
  }

  function updateRpe(rpe: number | null) {
    setRpePickerVisible(false)
    onUpdate(set.weight, set.reps, rpe, set.set_type)
  }

  return (
    <View style={styles.row}>
      <Text style={styles.setNum}>{set.set_number}</Text>
      <View style={styles.sep} />

      {editing ? (
        <View style={styles.editRow}>
          <TextInput
            style={styles.input}
            value={weight}
            onChangeText={(value) => setWeight(value.replace(',', '.'))}
            keyboardType="decimal-pad"
            autoFocus
            returnKeyType="next"
            onFocus={handleFocus}
            onBlur={handleBlur}
            onSubmitEditing={() => repsRef.current?.focus()}
          />
          <Text style={styles.unit}>kg</Text>
          <Text style={styles.cross}>×</Text>
          <TextInput
            ref={repsRef}
            style={styles.input}
            value={reps}
            onChangeText={setReps}
            keyboardType="number-pad"
            returnKeyType="done"
            onFocus={handleFocus}
            onBlur={handleBlur}
            onSubmitEditing={closeEdit}
          />
          <Text style={styles.unit}>rep</Text>
        </View>
      ) : (
        <View style={styles.viewMode}>
          <TouchableOpacity style={styles.values} onPress={() => setEditing(true)}>
            <Text style={styles.value}>{set.weight}</Text>
            <Text style={styles.unit}> kg</Text>
            <Text style={styles.cross}>×</Text>
            <Text style={styles.value}>{set.reps ?? 'MAX'}</Text>
            <Text style={styles.unit}> rep</Text>
          </TouchableOpacity>
          <View style={styles.controls}>
            <View style={styles.typeButtons}>
              {(['topset', 'backoff'] as const).map(type => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeBtn, set.set_type === type && styles.typeBtnActive]}
                  onPress={() => toggleSetType(type)}
                >
                  <Text style={[styles.typeBtnText, set.set_type === type && styles.typeBtnTextActive]}>
                    {type === 'topset' ? 'T' : 'B'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.rpeBtn, set.rpe != null && styles.typeBtnActive]}
              onPress={() => setRpePickerVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Seleziona RPE"
            >
              <Text style={[styles.typeBtnText, set.rpe != null && styles.typeBtnTextActive]}>
                {set.rpe != null ? `RPE ${set.rpe}` : 'RPE'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <Modal
        visible={rpePickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRpePickerVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setRpePickerVisible(false)}
        >
          <View style={styles.rpePicker}>
            <Text style={styles.rpePickerTitle}>RPE</Text>
            <View style={styles.rpeOptions}>
              {[null, ...Array.from({ length: 10 }, (_, index) => index + 1)].map(value => (
                <TouchableOpacity
                  key={value ?? 'none'}
                  style={[styles.rpeOption, set.rpe === value && styles.typeBtnActive]}
                  onPress={() => updateRpe(value)}
                >
                  <Text style={[styles.rpeOptionText, set.rpe === value && styles.typeBtnTextActive]}>
                    {value ?? '—'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
        <Text style={styles.deleteChar}>✕</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: colors.border, gap: 8,
  },
  setNum: { width: 20, fontSize: 11, fontWeight: '900', color: colors.accent, textAlign: 'center', letterSpacing: 1 },
  sep: { width: 1, height: 24, backgroundColor: colors.border },
  viewMode: { flex: 1, flexDirection: 'row', gap: 8 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto', marginRight: 12 },
  values: { flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 0 },
  typeButtons: { flexDirection: 'row', gap: 4 },
  typeBtn: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: colors.bg, borderRadius: 8 },
  typeBtnActive: { backgroundColor: colors.accentDim },
  typeBtnText: { fontSize: 9, fontWeight: '700', color: colors.textMuted },
  typeBtnTextActive: { color: colors.accent },
  rpeBtn: { paddingHorizontal: 7, paddingVertical: 4, backgroundColor: colors.bg, borderRadius: 8 },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.28)' },
  rpePicker: { width: 250, padding: 16, backgroundColor: colors.surface, borderRadius: 16 },
  rpePickerTitle: { marginBottom: 12, fontSize: 16, fontWeight: '800', color: colors.text, textAlign: 'center' },
  rpeOptions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  rpeOption: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, borderRadius: 8 },
  rpeOptionText: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  editRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  value: { fontSize: 16, fontWeight: '700', color: colors.text },
  cross: { fontSize: 12, color: colors.textMuted, marginHorizontal: 8 },
  unit: { fontSize: 11, color: colors.textMuted },
  input: {
    backgroundColor: colors.bg, color: colors.accent, paddingHorizontal: 8, paddingVertical: 8,
    fontSize: 16, width: 62, borderRadius: 12,
    fontWeight: '700', textAlign: 'center',
  },
  deleteBtn: { padding: 8 },
  deleteChar: { color: colors.danger, fontSize: 12 },
})
