import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  RefreshControl, Linking, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { appointmentApi } from '../services/api';
import { Colors, STATUS_COLORS, STATUS_LABELS, MONTHS_FR, DAYS_FR, MONTHS_SHORT_FR } from '../constants/theme';

// ─── Appointment Card (list view) ─────────────────────────────────────────────
// Matches Rendez-vous.svg: white card, left colored border, date badge, status badge
const AppCard = ({ item, onConfirm, onCall, onDetails }) => {
  const d = new Date(item.date);
  const month = MONTHS_SHORT_FR[d.getMonth()];
  const day = d.getDate();
  const sc = STATUS_COLORS[item.status] || STATUS_COLORS.pending;
  const isConfirmed = item.status === 'confirmed';
  const borderColor = isConfirmed ? Colors.primary : Colors.accent;
  const durH = Math.floor(item.duration / 60);
  const durM = item.duration % 60;
  const durStr = `${durH}h${durM > 0 ? String(durM).padStart(2, '0') : ''}`;

  return (
    <View style={[styles.card, { borderLeftColor: borderColor }]}>
      {/* Header row */}
      <View style={styles.cardHead}>
        {/* Date badge */}
        <View style={styles.dateBadge}>
          <Text style={styles.dateMon}>{month}</Text>
          <Text style={[styles.dateDay, { color: isConfirmed ? Colors.primary : Colors.accent }]}>{day}</Text>
        </View>

        <View style={styles.clientInfo}>
          <Text style={styles.clientName}>{item.client.fullName}</Text>
          <View style={styles.timeRow}>
            <Text style={styles.timeClock}>🕐 </Text>
            <Text style={styles.timeText}>{item.timeSlot} • {durStr}</Text>
          </View>
        </View>

        {/* Status badge — matches SVG green/orange pill */}
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.statusText, { color: sc.text }]}>{STATUS_LABELS[item.status]}</Text>
        </View>
      </View>

      {/* Body */}
      <View style={styles.cardBody}>
        <Text style={styles.reason}>{item.reason}</Text>
        {item.client.address && (
          <Text style={styles.address}>{item.client.address}, {item.client.city}</Text>
        )}
      </View>

      {/* Actions — matches SVG: "Détails" grey + "Appeler"/"Confirmer" buttons */}
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.detailsBtn} onPress={() => onDetails(item)}>
          <Text style={styles.detailsText}>Détails</Text>
        </TouchableOpacity>
        {isConfirmed ? (
          <TouchableOpacity
            style={[styles.callBtn, { backgroundColor: Colors.primary }]}
            onPress={() => onCall(item.client.phone)}
          >
            <Text style={styles.callText}>📞 Appeler</Text>
          </TouchableOpacity>
        ) : item.status === 'pending' ? (
          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={() => onConfirm(item._id)}
          >
            <Text style={styles.confirmText}>Confirmer</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.callBtn, { backgroundColor: Colors.accent }]} onPress={() => onCall(item.client.phone)}>
            <Text style={styles.callText}>📞 Appeler</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

// ─── Calendar View ─────────────────────────────────────────────────────────────
// Matches Rendez-vous-1.svg: orange filled dots for days with appointments
const CalendarView = ({ appointments, currentDate, onMonthChange }) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = firstDay === 0 ? 6 : firstDay - 1;

  const apptDays = new Set(appointments.map((a) => new Date(a.date).getDate()));
  const today = new Date();
  const todayDay = today.getDate();
  const isThisMonth = today.getMonth() === month && today.getFullYear() === year;

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <View style={styles.calBox}>
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={() => onMonthChange(-1)}>
          <Text style={styles.navText}>‹ {MONTHS_SHORT_FR[(month - 1 + 12) % 12]}</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>{MONTHS_FR[month]} {year}</Text>
        <TouchableOpacity onPress={() => onMonthChange(1)}>
          <Text style={styles.navText}>{MONTHS_SHORT_FR[(month + 1) % 12]} ›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekRow}>
        {DAYS_FR.map((d) => <Text key={d} style={styles.dayH}>{d}</Text>)}
      </View>

      <View style={styles.calGrid}>
        {cells.map((day, i) => {
          if (!day) return <View key={i} style={styles.calCell} />;
          const hasAppt = apptDays.has(day);
          const tod = isThisMonth && day === todayDay;
          return (
            <View key={i} style={styles.calCell}>
              <View style={[
                styles.calDay,
                hasAppt && styles.calDayAppt,
                tod && !hasAppt && styles.calDayToday,
              ]}>
                <Text style={[
                  styles.calDayText,
                  hasAppt && styles.calDayApptText,
                  tod && !hasAppt && styles.calDayTodayText,
                ]}>
                  {day}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

// ─── Modal Detail (calendar tap) ──────────────────────────────────────────────
// Matches Rendez-vous-2.svg — white floating card with blurred overlay
const ApptModal = ({ item, onClose, onCall, onDetails }) => {
  if (!item) return null;
  const d = new Date(item.date);
  const month = MONTHS_SHORT_FR[d.getMonth()];
  const day = d.getDate();
  const sc = STATUS_COLORS[item.status] || STATUS_COLORS.pending;
  const durH = Math.floor(item.duration / 60);
  const durM = item.duration % 60;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.modal}>
          <View style={styles.modalHead}>
            <View style={styles.dateBadge}>
              <Text style={styles.dateMon}>{month}</Text>
              <Text style={[styles.dateDay, { color: Colors.accent }]}>{day}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.clientName}>{item.client.fullName}</Text>
              <Text style={styles.timeText}>🕐 {item.timeSlot} • {durH}h{durM > 0 ? durM : ''}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
              <Text style={[styles.statusText, { color: sc.text }]}>{STATUS_LABELS[item.status]}</Text>
            </View>
          </View>

          <View style={styles.modalBody}>
            <Text style={styles.reason}>{item.reason}</Text>
            {item.client.address && (
              <Text style={styles.address}>{item.client.address}, {item.client.city}</Text>
            )}
          </View>

          <View style={styles.cardActions}>
            <TouchableOpacity style={styles.detailsBtn} onPress={() => { onClose(); onDetails(item); }}>
              <Text style={styles.detailsText}>Détails</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.callBtn, { backgroundColor: Colors.accent }]}
              onPress={() => { onClose(); onCall(item.client.phone); }}
            >
              <Text style={styles.callText}>📞 Appeler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function AppointmentsScreen({ navigation }) {
  const [view, setView] = useState('list');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalItem, setModalItem] = useState(null);

  const fetchAppts = useCallback(async () => {
    try {
      const res = await appointmentApi.getAll({
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
      });
      setAppointments(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, [currentDate]);

  useEffect(() => { fetchAppts(); }, [fetchAppts]);

  const handleConfirm = async (id) => {
    try { await appointmentApi.confirm(id); fetchAppts(); }
    catch { Alert.alert('Erreur', 'Impossible de confirmer.'); }
  };

  const handleCall = (phone) => Linking.openURL(`tel:${phone}`);

  const handleMonthChange = (dir) => {
    setCurrentDate((d) => { const n = new Date(d); n.setMonth(n.getMonth() + dir); return n; });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top bar — matches SVG */}
      <View style={styles.topBar}>
        <View style={styles.logoBox}>
          <View style={styles.bar1} /><View style={styles.bar2} /><View style={styles.bar3} />
        </View>
        <TouchableOpacity><Text style={styles.bell}>🔔</Text></TouchableOpacity>
      </View>

      <Text style={styles.pageTitle}>Mes rendez-vous</Text>

      {/* View toggle — matches SVG tab switcher */}
      <View style={styles.toggleWrap}>
        <TouchableOpacity
          style={[styles.toggleBtn, view === 'list' && styles.toggleActive]}
          onPress={() => setView('list')}
        >
          <Text style={[styles.toggleText, view === 'list' && styles.toggleTextActive]}>≡ Vue liste</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, view === 'calendar' && styles.toggleActive]}
          onPress={() => setView('calendar')}
        >
          <Text style={[styles.toggleText, view === 'calendar' && styles.toggleTextActive]}>📅 Vue calendrier</Text>
        </TouchableOpacity>
      </View>

      {view === 'calendar' ? (
        <>
          <CalendarView
            appointments={appointments}
            currentDate={currentDate}
            onMonthChange={handleMonthChange}
          />
          <FlatList
            data={appointments}
            keyExtractor={(a) => a._id}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            renderItem={({ item }) => (
              <AppCard item={item} onConfirm={handleConfirm} onCall={handleCall}
                onDetails={(a) => setModalItem(a)} />
            )}
          />
        </>
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={(a) => a._id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAppts(); }} />
          }
          renderItem={({ item }) => (
            <AppCard item={item} onConfirm={handleConfirm} onCall={handleCall}
              onDetails={(a) => navigation.navigate('AppointmentDetail', { appointment: a })} />
          )}
          ListEmptyComponent={
            !loading && (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Aucun rendez-vous ce mois-ci</Text>
              </View>
            )
          }
        />
      )}

      {/* FAB + */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('NewAppointment')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Calendar detail modal */}
      <ApptModal
        item={modalItem}
        onClose={() => setModalItem(null)}
        onCall={handleCall}
        onDetails={(a) => { setModalItem(null); navigation.navigate('AppointmentDetail', { appointment: a }); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.pageBg },

  // Top bar
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8 },
  logoBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 30 },
  bar1: { width: 9, height: 20, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar2: { width: 9, height: 28, backgroundColor: Colors.accent, borderRadius: 2 },
  bar3: { width: 9, height: 15, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bell: { fontSize: 22 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: Colors.primary, paddingHorizontal: 20, marginTop: 10, marginBottom: 12 },

  // Toggle — matches SVG white card with active pill
  toggleWrap: {
    flexDirection: 'row', marginHorizontal: 16, marginBottom: 12,
    backgroundColor: Colors.surfaceWhite, borderRadius: 14, padding: 4,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  toggleBtn: { flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: 'center' },
  toggleActive: {
    backgroundColor: Colors.surfaceWhite,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, elevation: 2,
    borderRadius: 11,
  },
  toggleText: { fontSize: 12, color: Colors.textMuted, fontWeight: '600' },
  toggleTextActive: { color: Colors.primary, fontWeight: '700' },

  // Card — matches SVG: white, left border 4px, shadow
  card: {
    backgroundColor: Colors.surfaceWhite, borderRadius: 16, marginBottom: 12,
    borderLeftWidth: 4, padding: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 2,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  dateBadge: { alignItems: 'center', minWidth: 36, marginRight: 10 },
  dateMon: { fontSize: 10, fontWeight: '800', color: Colors.accent, textTransform: 'uppercase', letterSpacing: 0.5 },
  dateDay: { fontSize: 20, fontWeight: '900', lineHeight: 24 },
  clientInfo: { flex: 1 },
  clientName: { fontSize: 15, fontWeight: '800', color: Colors.primary, marginBottom: 3 },
  timeRow: { flexDirection: 'row', alignItems: 'center' },
  timeClock: { fontSize: 12 },
  timeText: { fontSize: 12, color: Colors.textSecondary },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, alignSelf: 'flex-start' },
  statusText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },
  cardBody: {
    backgroundColor: Colors.pageBg, borderRadius: 10, padding: 10, marginBottom: 10,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  reason: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginBottom: 2 },
  address: { fontSize: 12, color: Colors.accent },
  cardActions: { flexDirection: 'row', gap: 10 },
  detailsBtn: {
    flex: 1, height: 42, borderRadius: 21,
    backgroundColor: Colors.pageBg, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  detailsText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  callBtn: {
    flex: 1, height: 42, borderRadius: 21,
    justifyContent: 'center', alignItems: 'center',
  },
  callText: { fontSize: 13, color: '#FAFAFA', fontWeight: '700' },
  confirmBtn: {
    flex: 1, height: 42, borderRadius: 21,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.accent,
  },
  confirmText: { fontSize: 13, color: Colors.accent, fontWeight: '700' },

  // Calendar
  calBox: {
    marginHorizontal: 16, marginBottom: 12,
    backgroundColor: Colors.surfaceWhite, borderRadius: 18, padding: 14,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  navText: { fontSize: 12, color: Colors.textMuted, fontWeight: '600' },
  monthTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  dayH: { flex: 1, textAlign: 'center', fontSize: 10, fontWeight: '700', color: Colors.textMuted },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calCell: { width: `${100 / 7}%`, alignItems: 'center', marginBottom: 4 },
  calDay: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  calDayAppt: { backgroundColor: Colors.accent },
  calDayToday: { borderWidth: 1.5, borderColor: Colors.primary },
  calDayText: { fontSize: 12, color: Colors.textSecondary },
  calDayApptText: { color: '#fff', fontWeight: '700' },
  calDayTodayText: { color: Colors.primary, fontWeight: '700' },

  // FAB
  fab: {
    position: 'absolute', bottom: 82, right: 20,
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: Colors.accent,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: Colors.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, elevation: 8,
  },
  fabText: { fontSize: 26, color: '#fff', fontWeight: '700', lineHeight: 30 },

  // Modal
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  modal: {
    backgroundColor: Colors.surfaceWhite, borderRadius: 20, padding: 20,
    marginHorizontal: 24, width: '90%',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, elevation: 12,
  },
  modalHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  modalBody: {
    backgroundColor: Colors.pageBg, borderRadius: 10, padding: 12, marginBottom: 14,
    borderWidth: 1, borderColor: Colors.borderLight,
  },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 15, color: Colors.textMuted },
});
