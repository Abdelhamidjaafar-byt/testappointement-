import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Linking, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/UI';
import { appointmentApi } from '../services/api';
import { Colors, STATUS_COLORS, STATUS_LABELS, MONTHS_SHORT_FR } from '../constants/theme';

export default function AppointmentDetailScreen({ route, navigation }) {
  const { appointment: initial } = route.params;
  const [appointment, setAppointment] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const date = new Date(appointment.date);
  const month = MONTHS_SHORT_FR[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  const statusStyle = STATUS_COLORS[appointment.status] || STATUS_COLORS.pending;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const res = await appointmentApi.confirm(appointment._id);
      setAppointment(res.data);
    } catch {
      Alert.alert('Erreur', 'Impossible de confirmer le rendez-vous.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setShowCancelModal(false);
    setLoading(true);
    try {
      const res = await appointmentApi.cancel(appointment._id);
      setAppointment(res.data);
    } catch {
      Alert.alert('Erreur', 'Impossible d\'annuler le rendez-vous.');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    Linking.openURL(`tel:${appointment.client.phone}`);
  };

  const InfoRow = ({ label, value, onPress }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      {onPress ? (
        <TouchableOpacity onPress={onPress}>
          <Text style={[styles.infoValue, styles.infoLink]}>{value}</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.infoValue}>{value}</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Détails du rendez-vous</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Date + Status card */}
        <View style={styles.topCard}>
          <View style={styles.dateBlock}>
            <Text style={styles.dateMonth}>{month}</Text>
            <Text style={styles.dateDay}>{day}</Text>
            <Text style={styles.dateYear}>{year}</Text>
          </View>
          <View style={styles.topCardInfo}>
            <Text style={styles.clientName}>{appointment.client.fullName}</Text>
            <Text style={styles.timeSlot}>🕐 {appointment.timeSlot} • {Math.floor(appointment.duration / 60)}h{appointment.duration % 60 > 0 ? appointment.duration % 60 : ''}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <Text style={[styles.statusText, { color: statusStyle.text }]}>
                {STATUS_LABELS[appointment.status]}
              </Text>
            </View>
          </View>
        </View>

        {/* Reason */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Motif</Text>
          <View style={styles.sectionCard}>
            <Text style={styles.reason}>{appointment.reason}</Text>
          </View>
        </View>

        {/* Client info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations client</Text>
          <View style={styles.sectionCard}>
            <InfoRow label="Nom" value={appointment.client.fullName} />
            <InfoRow
              label="Téléphone"
              value={appointment.client.phone}
              onPress={handleCall}
            />
            <InfoRow label="Email" value={appointment.client.email} />
            {appointment.client.address && (
              <InfoRow
                label="Adresse"
                value={`${appointment.client.address}, ${appointment.client.postalCode} ${appointment.client.city}`}
              />
            )}
          </View>
        </View>

        {/* Notes */}
        {appointment.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <View style={styles.sectionCard}>
              <Text style={styles.notes}>{appointment.notes}</Text>
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="📞 Appeler le client"
            onPress={handleCall}
            style={styles.callBtn}
          />
          {appointment.status === 'pending' && (
            <Button
              title="Confirmer le rendez-vous"
              onPress={handleConfirm}
              loading={loading}
              style={styles.confirmBtn}
            />
          )}
          {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
            <TouchableOpacity
              onPress={() => setShowCancelModal(true)}
              style={styles.cancelBtn}
              disabled={loading}
            >
              <Text style={styles.cancelBtnText}>Annuler le rendez-vous</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Cancel confirmation modal */}
      <Modal visible={showCancelModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Annuler le rendez-vous ?</Text>
            <Text style={styles.modalBody}>
              Êtes-vous sûr de vouloir annuler ce rendez-vous avec {appointment.client.fullName} ?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setShowCancelModal(false)}
                style={styles.modalBtnCancel}
              >
                <Text style={styles.modalBtnCancelText}>Non, garder</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCancel} style={styles.modalBtnConfirm}>
                <Text style={styles.modalBtnConfirmText}>Oui, annuler</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 22, color: Colors.text },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  scroll: { padding: 16, paddingBottom: 40 },

  topCard: {
    backgroundColor: Colors.surface, borderRadius: 18, padding: 20,
    flexDirection: 'row', alignItems: 'center', marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, elevation: 2,
  },
  dateBlock: {
    alignItems: 'center', marginRight: 20, minWidth: 52,
    backgroundColor: Colors.inputBg, borderRadius: 14, padding: 12,
  },
  dateMonth: { fontSize: 11, fontWeight: '800', color: Colors.accent, textTransform: 'uppercase' },
  dateDay: { fontSize: 28, fontWeight: '900', color: Colors.accent, lineHeight: 34 },
  dateYear: { fontSize: 11, color: Colors.textSecondary },
  topCardInfo: { flex: 1 },
  clientName: { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 6 },
  timeSlot: { fontSize: 14, color: Colors.textSecondary, marginBottom: 10 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: '700' },

  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionCard: {
    backgroundColor: Colors.surface, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, elevation: 1,
  },
  reason: { fontSize: 15, color: Colors.text, lineHeight: 22 },
  notes: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },

  infoRow: {
    paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: Colors.border,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  infoLabel: { fontSize: 13, color: Colors.textSecondary, flex: 1 },
  infoValue: { fontSize: 14, fontWeight: '600', color: Colors.text, flex: 2, textAlign: 'right' },
  infoLink: { color: Colors.accent },

  actions: { marginTop: 8, gap: 12 },
  callBtn: { backgroundColor: Colors.primary },
  confirmBtn: {},
  cancelBtn: {
    height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.error,
  },
  cancelBtnText: { fontSize: 15, color: Colors.error, fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: Colors.surface, borderRadius: 20, padding: 24, marginHorizontal: 32 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 10 },
  modalBody: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20, marginBottom: 24 },
  modalActions: { flexDirection: 'row', gap: 12 },
  modalBtnCancel: {
    flex: 1, height: 48, borderRadius: 24,
    backgroundColor: Colors.inputBg, justifyContent: 'center', alignItems: 'center',
  },
  modalBtnCancelText: { fontSize: 14, fontWeight: '600', color: Colors.text },
  modalBtnConfirm: {
    flex: 1, height: 48, borderRadius: 24,
    backgroundColor: Colors.error, justifyContent: 'center', alignItems: 'center',
  },
  modalBtnConfirmText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
