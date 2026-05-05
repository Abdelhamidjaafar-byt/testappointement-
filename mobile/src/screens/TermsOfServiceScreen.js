import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, StepIndicator } from '../components/UI';
import { authApi } from '../services/api';
import { Colors } from '../constants/theme';

export default function TermsOfServiceScreen({ navigation }) {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!accepted) { Alert.alert('Requis', "Veuillez accepter les conditions d'utilisation."); return; }
    setLoading(true);
    try {
      await authApi.acceptTerms();
      navigation.navigate('Welcome');
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      <View style={styles.logoRow}>
        <View style={styles.logoBox}>
          <View style={styles.bar1} /><View style={styles.bar2} /><View style={styles.bar3} />
        </View>
      </View>
      <Text style={styles.subtitle}>
        créez votre espace professionnel et commencez à utiliser la plateforme.
      </Text>

      <StepIndicator steps={['Identité', 'Accès', 'CGU']} currentStep={3} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Main card */}
        <View style={styles.card}>
          {/* Lock icon — orange bg, rx from SVG */}
          <View style={styles.iconWrap}>
            <Text style={styles.icon}>🔒</Text>
          </View>
          <Text style={styles.cardTitle}>Conditions d'utilisation</Text>
          <Text style={styles.cardSub}>merci de consulter nos engagements avant l'inscription.</Text>

          <View style={styles.divider} />

          {[
            {
              n: 1, title: 'Objet du Service',
              body: "Le présent document définit les conditions dans lesquelles l'entreprise Atelier fournit ses services aux artisans. En utilisant notre plateforme, vous acceptez de respecter ces termes sans réserve. se réserve le droit de modifier ces termes à tout moment pour s'adapter aux évolutions législatives.",
            },
            {
              n: 2, title: 'Données personnelles',
              body: 'Vos données sont traitées conformément au RGPD. Nous ne partageons jamais vos informations avec des tiers sans votre consentement explicite.',
            },
            {
              n: 3, title: 'Responsabilités',
              body: "L'utilisateur est responsable de l'exactitude des informations fournies. Atelier décline toute responsabilité en cas d'utilisation abusive.",
            },
          ].map((section) => (
            <View key={section.n}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionNum}><Text style={styles.sectionNumText}>{section.n}</Text></View>
                <Text style={styles.sectionTitle}>{section.title}</Text>
              </View>
              <Text style={styles.sectionBody}>{section.body}</Text>
            </View>
          ))}
        </View>

        {/* Checkbox row */}
        <TouchableOpacity
          onPress={() => setAccepted(!accepted)}
          style={styles.checkRow}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
            {accepted && <Text style={styles.checkMark}>✓</Text>}
          </View>
          <Text style={styles.checkLabel}>
            J'accepte les Conditions Générales et la politique de Confidentialité .
          </Text>
        </TouchableOpacity>

        <Button
          title="Continuer"
          onPress={handleContinue}
          loading={loading}
          disabled={!accepted}
          style={styles.continueBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.pageBg },
  backBtn: { padding: 16, paddingBottom: 0 },
  backIcon: { fontSize: 22, color: Colors.primary },
  logoRow: { alignItems: 'center', marginTop: 4, marginBottom: 12 },
  logoBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 36 },
  bar1: { width: 10, height: 24, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar2: { width: 10, height: 32, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar3: { width: 10, height: 18, backgroundColor: Colors.accent, borderRadius: 2 },
  subtitle: { textAlign: 'center', color: Colors.textMuted, fontSize: 13, paddingHorizontal: 32, marginBottom: 4 },
  scroll: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: Colors.surfaceWhite, borderRadius: 18, padding: 22,
    borderWidth: 1, borderColor: Colors.borderLight, marginBottom: 16,
  },
  iconWrap: {
    width: 64, height: 64, borderRadius: 16, backgroundColor: '#FFF3E0',
    justifyContent: 'center', alignItems: 'center', marginBottom: 14, alignSelf: 'center',
  },
  icon: { fontSize: 28 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: Colors.primary, textAlign: 'center', marginBottom: 6 },
  cardSub: { fontSize: 13, color: Colors.textMuted, textAlign: 'center', marginBottom: 16 },
  divider: { height: 1, backgroundColor: Colors.borderLight, marginBottom: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  sectionNum: {
    width: 26, height: 26, borderRadius: 6,
    backgroundColor: Colors.pageBg,
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  sectionNumText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  sectionBody: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20, marginBottom: 18 },

  checkRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20, gap: 12 },
  checkbox: {
    width: 22, height: 22, borderRadius: 5, borderWidth: 1.5, borderColor: Colors.border,
    justifyContent: 'center', alignItems: 'center', marginTop: 1,
  },
  checkboxChecked: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  checkMark: { color: '#fff', fontSize: 13, fontWeight: '800' },
  checkLabel: { flex: 1, fontSize: 13, color: Colors.textBody, lineHeight: 19 },
  continueBtn: { marginBottom: 16 },
});
