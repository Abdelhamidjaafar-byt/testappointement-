import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Input } from '../components/UI';
import { authApi } from '../services/api';
import { Colors } from '../constants/theme';

// Matches SVG — 4 rules with circle-check icons
const RULES = [
  { label: '10 caractères minimum', test: (p) => p.length >= 10 },
  { label: '1 majuscule',           test: (p) => /[A-Z]/.test(p) },
  { label: '1 chiffre',             test: (p) => /[0-9]/.test(p) },
  { label: '1 caractère spécial',   test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export default function ResetPasswordScreen({ route, navigation }) {
  const { userId, token } = route.params || {};
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const isValid = RULES.every((r) => r.test(password)) && password === confirm && password.length > 0;

  const handleConfirm = async () => {
    if (!isValid) { Alert.alert('Erreur', 'Vérifiez les exigences du mot de passe.'); return; }
    setLoading(true);
    try {
      await authApi.resetPassword({ userId, token, newPassword: password });
      Alert.alert('Succès', 'Mot de passe mis à jour.', [
        { text: 'Se connecter', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Lien invalide ou expiré.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Dark navy header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            <View style={styles.bar1} /><View style={styles.bar2} /><View style={styles.bar3} />
          </View>
        </View>
        <Text style={styles.tagline}>
          choisissez un nouveau mot de passe pour sécuriser votre compte.
        </Text>
      </View>

      {/* White body */}
      <ScrollView style={styles.body} contentContainerStyle={{ padding: 24, paddingBottom: 120 }}>
        <Input label="Nouveau mot de passe" value={password} onChangeText={setPassword}
          placeholder="Entrez votre mot de passe" secureTextEntry style={styles.inputGap} />
        <Input label="Confirmer le mot de passe" value={confirm} onChangeText={setConfirm}
          placeholder="Confirmer votre mot de passe" secureTextEntry />

        {/* Rules box — white card with border, matches SVG */}
        <View style={styles.rulesBox}>
          {RULES.map((r, i) => {
            const met = r.test(password);
            return (
              <View key={i} style={styles.ruleRow}>
                <View style={[styles.ruleCircle, met && styles.ruleCircleMet]}>
                  {met && <Text style={styles.ruleCheck}>✓</Text>}
                </View>
                <Text style={[styles.ruleText, met && styles.ruleTextMet]}>{r.label}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.bottomBtn}>
        <Button title="Confirmer" onPress={handleConfirm} loading={loading} disabled={!isValid} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.primaryMid },
  header: { backgroundColor: Colors.primaryMid, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 36 },
  backBtn: { marginBottom: 16 },
  backIcon: { fontSize: 22, color: '#fff' },
  logoRow: { alignItems: 'center', marginBottom: 16 },
  logoBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 40 },
  bar1: { width: 12, height: 28, backgroundColor: '#fff', borderRadius: 2 },
  bar2: { width: 12, height: 38, backgroundColor: '#fff', borderRadius: 2 },
  bar3: { width: 12, height: 22, backgroundColor: '#fff', borderRadius: 2 },
  tagline: { color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center', lineHeight: 26 },
  body: { flex: 1, backgroundColor: Colors.surfaceWhite, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  inputGap: { marginBottom: 14 },

  // Rules box — matches SVG exactly
  rulesBox: {
    marginTop: 20, padding: 16,
    backgroundColor: Colors.surfaceWhite,
    borderRadius: 14,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  ruleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  ruleCircle: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 1.5, borderColor: Colors.border,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  ruleCircleMet: { borderColor: Colors.primary, backgroundColor: Colors.primary },
  ruleCheck: { color: '#fff', fontSize: 12, fontWeight: '800' },
  ruleText: { fontSize: 14, color: Colors.textSecondary },
  ruleTextMet: { color: Colors.primary, fontWeight: '600' },

  bottomBtn: { position: 'absolute', bottom: 32, left: 24, right: 24 },
});
