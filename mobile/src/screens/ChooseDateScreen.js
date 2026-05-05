import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/UI';
import { Colors, MONTHS_FR, DAYS_FR, MONTHS_SHORT_FR } from '../constants/theme';

export default function ChooseDateScreen({ navigation }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selected, setSelected] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = firstDay === 0 ? 6 : firstDay - 1; // Monday first

  // Mock: days with appointments
  const availableDays = new Set([22, 23, 24, 28, 29]);
  const today = new Date();

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  // Pad to complete grid
  while (cells.length % 7 !== 0) cells.push(null);

  const isToday = (d) =>
    d && today.getDate() === d && today.getMonth() === month && today.getFullYear() === year;

  const handleNext = () => {
    if (!selected) { Alert.alert('', 'Sélectionnez une date.'); return; }
    const date = new Date(year, month, selected);
    navigation.navigate('ChooseSlot', { date: date.toISOString() });
  };

  const prevMonth = () => setCurrentDate((d) => { const n = new Date(d); n.setMonth(n.getMonth() - 1); return n; });
  const nextMonth = () => setCurrentDate((d) => { const n = new Date(d); n.setMonth(n.getMonth() + 1); return n; });

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Choisissez une date</Text>
      <Text style={styles.subtitle}>Sélectionnez une date parmi les disponibilités.</Text>

      {/* Month nav — white card with border, matches SVG */}
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
          <Text style={styles.navText}>‹ {MONTHS_SHORT_FR[(month - 1 + 12) % 12]}</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>{MONTHS_FR[month]} {year}</Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
          <Text style={styles.navText}>{MONTHS_SHORT_FR[(month + 1) % 12]} ›</Text>
        </TouchableOpacity>
      </View>

      {/* Calendar grid */}
      <View style={styles.calBox}>
        {/* Day headers */}
        <View style={styles.weekRow}>
          {DAYS_FR.map((d) => (
            <Text key={d} style={styles.dayHeader}>{d}</Text>
          ))}
        </View>
        {/* Day cells */}
        <View style={styles.grid}>
          {cells.map((day, i) => {
            if (!day) return <View key={i} style={styles.cell} />;
            const avail = availableDays.has(day);
            const sel = selected === day;
            const tod = isToday(day);
            return (
              <TouchableOpacity
                key={i}
                style={styles.cell}
                onPress={() => avail && setSelected(day)}
                disabled={!avail}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.dayNum,
                  sel && styles.daySelected,
                  avail && !sel && styles.dayAvail,
                  tod && !sel && styles.dayToday,
                ]}>
                  <Text style={[
                    styles.dayNumText,
                    sel && styles.daySelectedText,
                    avail && !sel && styles.dayAvailText,
                    !avail && styles.dayDisabled,
                  ]}>
                    {day}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Legend — matches SVG black/grey dots */}
      <View style={styles.legendBox}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
          <Text style={styles.legendText}>DISPONIBLE</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.border }]} />
          <Text style={styles.legendText}>COMPLET</Text>
        </View>
      </View>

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
  subtitle: { fontSize: 13, color: Colors.textMuted, textAlign: 'center', marginBottom: 16 },

  // Month nav — white card rx=18
  monthNav: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 16, backgroundColor: Colors.surfaceWhite,
    borderRadius: 18, padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  navBtn: { padding: 4 },
  navText: { fontSize: 13, color: Colors.textMuted, fontWeight: '600' },
  monthTitle: { fontSize: 15, fontWeight: '700', color: Colors.primary },

  // Calendar — white card rx=18
  calBox: {
    marginHorizontal: 16, backgroundColor: Colors.surfaceWhite,
    borderRadius: 18, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  weekRow: { flexDirection: 'row', marginBottom: 8 },
  dayHeader: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700', color: Colors.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', marginBottom: 6 },
  dayNum: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  // Selected: filled dark navy
  daySelected: { backgroundColor: Colors.primary },
  daySelectedText: { color: '#fff', fontWeight: '800' },
  // Available: bordered circle (open circle with border)
  dayAvail: { borderWidth: 1.5, borderColor: Colors.primary },
  dayAvailText: { color: Colors.primary, fontWeight: '700' },
  // Today
  dayToday: { borderWidth: 1.5, borderColor: Colors.primary },
  dayNumText: { fontSize: 14, color: Colors.textSecondary },
  dayDisabled: { color: Colors.textLight },

  // Legend
  legendBox: {
    flexDirection: 'row', justifyContent: 'center', gap: 28,
    marginHorizontal: 16, backgroundColor: Colors.surfaceWhite,
    borderRadius: 14, padding: 14, marginBottom: 80,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendText: { fontSize: 11, fontWeight: '700', color: Colors.primary, letterSpacing: 0.5 },

  bottomBtn: { position: 'absolute', bottom: 32, left: 24, right: 24 },
});
