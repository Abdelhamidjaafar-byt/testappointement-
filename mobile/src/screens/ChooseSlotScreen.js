import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/UI';
import { appointmentApi } from '../services/api';
import { Colors, TIME_SLOTS } from '../constants/theme';

export default function ChooseSlotScreen({ route, navigation }) {
  const { date } = route.params;
  const [selected, setSelected] = useState(null);
  const [slots, setSlots] = useState(TIME_SLOTS.map((s) => ({ slot: s, available: true })));

  useEffect(() => {
    const fetch = async () => {
      try {
        const d = new Date(date);
        const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const res = await appointmentApi.getAvailableSlots(str);
        setSlots(res.data);
      } catch { /* keep defaults */ }
    };
    fetch();
  }, [date]);

  const handleNext = () => {
    if (!selected) { Alert.alert('', 'Sélectionnez un créneau.'); return; }
    navigation.navigate('ClientInfo', { date, timeSlot: selected });
  };

  // Render 2 columns matching SVG
  const pairs = [];
  for (let i = 0; i < slots.length; i += 2) {
    pairs.push([slots[i], slots[i + 1] || null]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Choisissez un créneau</Text>
      <Text style={styles.subtitle}>Créneaux affichés en heure locale (Paris)</Text>

      <FlatList
        data={pairs}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={styles.grid}
        renderItem={({ item: [left, right] }) => (
          <View style={styles.slotRow}>
            {[left, right].map((s, idx) => {
              if (!s) return <View key={idx} style={styles.slotPlaceholder} />;
              const sel = selected === s.slot;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.slotBtn,
                    sel && styles.slotSelected,
                    !s.available && styles.slotUnavail,
                  ]}
                  onPress={() => s.available && setSelected(s.slot)}
                  disabled={!s.available}
                  activeOpacity={0.75}
                >
                  <Text style={[
                    styles.slotText,
                    sel && styles.slotSelectedText,
                    !s.available && styles.slotUnavailText,
                  ]}>
                    {s.slot}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.bottomBtn}>
        <Button
          title="Suivant"
          onPress={handleNext}
          disabled={!selected}
          variant={selected ? 'primary' : 'secondary'}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.pageBg },
  backBtn: { padding: 16 },
  backIcon: { fontSize: 22, color: Colors.primary },
  title: { fontSize: 20, fontWeight: '800', color: Colors.primary, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 13, color: Colors.textMuted, textAlign: 'center', marginBottom: 20 },
  grid: { paddingHorizontal: 16, paddingBottom: 100 },
  slotRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  // Slot buttons — white, rx≈27 (large radius), matches SVG pill shape
  slotBtn: {
    flex: 1, height: 56, borderRadius: 28,
    backgroundColor: Colors.surfaceWhite,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, elevation: 1,
  },
  slotPlaceholder: { flex: 1, height: 56 },
  slotSelected: {
    backgroundColor: Colors.primary, borderColor: Colors.primary,
  },
  slotUnavail: { opacity: 0.35 },
  slotText: { fontSize: 16, fontWeight: '600', color: Colors.primary },
  slotSelectedText: { color: '#FAFAFA', fontWeight: '700' },
  slotUnavailText: { color: Colors.textLight },
  bottomBtn: { position: 'absolute', bottom: 32, left: 24, right: 24 },
});
