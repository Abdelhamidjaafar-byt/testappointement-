import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/UI';
import { Colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

// Confetti pieces matching SVG — orange ribbons + dark navy paper
const CONFETTI = [
  { top: 20, left: 10, color: Colors.accent, w: 8, h: 30, rotate: '20deg' },
  { top: 10, right: 20, color: Colors.accent, w: 6, h: 24, rotate: '-15deg' },
  { top: 50, left: 30, color: Colors.primary, w: 10, h: 10, rotate: '45deg' },
  { top: 30, right: 60, color: Colors.primary, w: 8, h: 8, rotate: '-30deg' },
  { top: 70, left: 15, color: Colors.primary, w: 9, h: 9, rotate: '10deg' },
  { top: 40, right: 10, color: Colors.accent, w: 7, h: 28, rotate: '30deg' },
  { top: 80, right: 40, color: Colors.primary, w: 10, h: 10, rotate: '-20deg' },
  { top: 15, left: width / 2 - 10, color: Colors.primary, w: 8, h: 8, rotate: '60deg' },
];

export default function WelcomeScreen({ navigation }) {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'Thomas';

  return (
    <SafeAreaView style={styles.safe}>
      {/* Confetti layer */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        {CONFETTI.map((c, i) => (
          <View key={i} style={[styles.confetti, {
            top: c.top, left: c.left, right: c.right,
            width: c.w, height: c.h,
            backgroundColor: c.color,
            transform: [{ rotate: c.rotate }],
            borderRadius: 2,
          }]} />
        ))}
      </View>

      {/* Logo */}
      <View style={styles.logoRow}>
        <View style={styles.logoBox}>
          <View style={styles.bar1} /><View style={styles.bar2} /><View style={styles.bar3} />
        </View>
      </View>

      {/* Greeting */}
      <Text style={styles.welcome}>Bienvenue, {firstName} !</Text>
      <Text style={styles.subtitle}>
        Votre espace de travail est prêt. Transformez chaque appel en opportunité dès aujourd'hui.
      </Text>

      {/* Card — white, rounded, border */}
      <View style={styles.card}>
        <View style={styles.badgeRow}>
          <View style={styles.badge}><Text style={styles.badgeText}>CONFIGURATION</Text></View>
        </View>
        <Text style={styles.cardTitle}>Guide de démarrage rapide</Text>

        {[
          { icon: '💬', title: 'Configuration SMS', sub: 'Activez les réponses automatiques' },
          { icon: '👤', title: 'Profil Professionnel', sub: 'Personnalisez votre carte de visite' },
          { icon: '📋', title: 'Formulaire', sub: 'Personnalisez votre formulaire' },
        ].map((item, i) => (
          <TouchableOpacity key={i} style={styles.menuItem} activeOpacity={0.7}>
            {/* Icon box — matches SVG light gray square with icon */}
            <View style={styles.menuIconBox}>
              <Text style={styles.menuEmoji}>{item.icon}</Text>
            </View>
            <View style={styles.menuText}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSub}>{item.sub}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}

        <Button
          title="Accéder au tableau de bord"
          onPress={() => navigation.replace('Main')}
          style={styles.dashBtn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.pageBg },
  confetti: { position: 'absolute' },
  logoRow: { alignItems: 'center', marginTop: 60, marginBottom: 12 },
  logoBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 40 },
  bar1: { width: 11, height: 26, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar2: { width: 11, height: 36, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar3: { width: 11, height: 20, backgroundColor: Colors.accent, borderRadius: 2 },
  welcome: { fontSize: 22, fontWeight: '800', color: Colors.primary, textAlign: 'center' },
  subtitle: {
    fontSize: 13, color: Colors.textSecondary,
    textAlign: 'center', lineHeight: 19,
    paddingHorizontal: 32, marginTop: 6, marginBottom: 20,
  },
  card: {
    marginHorizontal: 16, backgroundColor: Colors.surfaceWhite,
    borderRadius: 18, padding: 20,
    borderWidth: 1, borderColor: Colors.borderLight,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, elevation: 2,
  },
  badgeRow: { marginBottom: 10 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.pageBg, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  badgeText: { fontSize: 10, fontWeight: '700', color: Colors.textSecondary, letterSpacing: 1 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: Colors.primary, marginBottom: 16 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.pageBg, borderRadius: 14,
    padding: 12, marginBottom: 10,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  menuIconBox: {
    width: 42, height: 42, borderRadius: 11,
    backgroundColor: Colors.surfaceWhite,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  menuEmoji: { fontSize: 18 },
  menuText: { flex: 1 },
  menuTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 2 },
  menuSub: { fontSize: 12, color: Colors.textMuted },
  chevron: { fontSize: 20, color: Colors.textMuted, marginLeft: 4 },
  dashBtn: { marginTop: 16 },
});
