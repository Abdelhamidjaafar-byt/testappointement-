import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../constants/theme';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'Pro';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour, {firstName} 👋</Text>
          <Text style={styles.role}>{user?.profession || 'Professionnel'}</Text>
        </View>
        <TouchableOpacity><Text style={styles.bell}>🔔</Text></TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            { label: "Aujourd'hui", value: '3', icon: '📅' },
            { label: 'En attente', value: '1', icon: '⏳' },
            { label: 'Confirmés', value: '2', icon: '✅' },
          ].map((s, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Actions rapides</Text>
        <View style={styles.actGrid}>
          {[
            { icon: '➕', label: 'Nouveau RDV', onPress: () => {} },
            { icon: '📋', label: 'Mes RDV', onPress: () => {} },
            { icon: '👤', label: 'Mon profil', onPress: () => {} },
            { icon: '⚙️', label: 'Paramètres', onPress: () => {} },
          ].map((a, i) => (
            <TouchableOpacity key={i} style={styles.actCard} onPress={a.onPress} activeOpacity={0.8}>
              <Text style={styles.actIcon}>{a.icon}</Text>
              <Text style={styles.actLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Mon espace</Text>
        <View style={styles.profileCard}>
          {[
            { label: "Zone d'intervention", val: user?.interventionZone },
            { label: 'Téléphone', val: user?.phone },
            { label: 'Email', val: user?.email },
          ].map((row, i) => (
            <View key={i} style={[styles.profileRow, i < 2 && styles.profileRowBorder]}>
              <Text style={styles.profileLabel}>{row.label}</Text>
              <Text style={styles.profileVal}>{row.val || '—'}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.pageBg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8,
  },
  greeting: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  role: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  bell: { fontSize: 22 },
  scroll: { padding: 20, paddingBottom: 40 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statCard: {
    flex: 1, backgroundColor: Colors.surfaceWhite, borderRadius: 14, padding: 14,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.borderLight,
  },
  statIcon: { fontSize: 22, marginBottom: 6 },
  statVal: { fontSize: 22, fontWeight: '800', color: Colors.primary, marginBottom: 2 },
  statLabel: { fontSize: 10, color: Colors.textMuted, textAlign: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 10 },
  actGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 },
  actCard: {
    width: '47%', backgroundColor: Colors.surfaceWhite, borderRadius: 14, padding: 18,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.borderLight,
  },
  actIcon: { fontSize: 26, marginBottom: 8 },
  actLabel: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  profileCard: {
    backgroundColor: Colors.surfaceWhite, borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: Colors.borderLight, marginBottom: 24,
  },
  profileRow: { paddingVertical: 11 },
  profileRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  profileLabel: { fontSize: 11, color: Colors.textMuted, marginBottom: 3 },
  profileVal: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  logoutBtn: { alignSelf: 'center', padding: 12 },
  logoutText: { fontSize: 14, color: Colors.error, fontWeight: '600' },
});
