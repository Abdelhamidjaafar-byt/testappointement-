import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Input, StepIndicator } from '../components/UI';
import { authApi } from '../services/api';
import { Colors } from '../constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

export default function VerifyOTPScreen({ route, navigation }) {
  const { userId, email } = route.params;
  const { updateUser } = useAuth();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async () => {
    if (otp.length < 4) { Alert.alert('Erreur', 'Entrez le code reçu par email.'); return; }
    setLoading(true);
    try {
      const res = await authApi.verifyOTP({ userId, otp });
      await AsyncStorage.setItem('token', res.data.token);
      updateUser(res.data.user);
      navigation.navigate('TermsOfService', { userId });
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Code invalide.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authApi.resendOTP({ userId });
      Alert.alert('Succès', 'Code renvoyé à votre email.');
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de renvoyer le code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      {/* Logo */}
      <View style={styles.logoRow}>
        <View style={styles.logoBox}>
          <View style={styles.bar1} /><View style={styles.bar2} /><View style={styles.bar3} />
        </View>
      </View>

      <Text style={styles.subtitle}>
        créez votre espace professionnel et commencez à utiliser la plateforme.
      </Text>

      <StepIndicator steps={['Identité', 'Accès', 'CGU']} currentStep={2} />

      {/* Card matching SVG — white, rx=18, border */}
      <View style={styles.card}>
        {/* Email icon — orange bg, envelope */}
        <View style={styles.iconWrap}>
          <Text style={styles.iconEmoji}>✉️</Text>
        </View>

        <Text style={styles.cardTitle}>Vérifiez votre email</Text>
        <Text style={styles.cardSub}>Un code de confirmation a été envoyé à</Text>
        <Text style={styles.emailText}>{email}</Text>

        <Input
          value={otp}
          onChangeText={setOtp}
          placeholder="Entrer le code ici"
          keyboardType="numeric"
          style={styles.otpInput}
          inputStyle={styles.otpText}
        />

        <Button title="Confirmer" onPress={handleVerify} loading={loading} />

        <View style={styles.resendRow}>
          <Text style={styles.resendHint}>vous n'avez pas reçu l'email ? </Text>
          <TouchableOpacity onPress={handleResend} disabled={resending}>
            <Text style={styles.resendLink}>{resending ? '...' : 'Renvoyer'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.spamHint}>
          <Text style={styles.spamText}>
            ⓘ Pensez à vérifier votre dossier de courriers indésirables (spams).
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.pageBg },
  backBtn: { padding: 16, paddingBottom: 0 },
  backIcon: { fontSize: 22, color: Colors.primary },
  logoRow: { alignItems: 'center', marginTop: 8, marginBottom: 12 },
  logoBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 36 },
  bar1: { width: 10, height: 24, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar2: { width: 10, height: 32, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar3: { width: 10, height: 18, backgroundColor: Colors.accent, borderRadius: 2 },
  subtitle: { textAlign: 'center', color: Colors.textMuted, fontSize: 13, lineHeight: 19, paddingHorizontal: 32, marginBottom: 4 },
  card: {
    margin: 20, backgroundColor: Colors.surfaceWhite,
    borderRadius: 18, padding: 24,
    borderWidth: 1, borderColor: Colors.borderLight,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, elevation: 2,
  },
  // Email icon — orange background square, rx from SVG
  iconWrap: {
    width: 68, height: 68, borderRadius: 16,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center', alignItems: 'center', marginBottom: 18,
  },
  iconEmoji: { fontSize: 32 },
  cardTitle: { fontSize: 20, fontWeight: '800', color: Colors.primary, marginBottom: 8 },
  cardSub: { fontSize: 13, color: Colors.textMuted, textAlign: 'center' },
  emailText: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 20 },
  otpInput: { alignSelf: 'stretch', marginBottom: 14 },
  otpText: { textAlign: 'center', fontSize: 18, letterSpacing: 6 },
  resendRow: { flexDirection: 'row', marginTop: 16 },
  resendHint: { color: Colors.textMuted, fontSize: 14 },
  resendLink: { color: Colors.primary, fontWeight: '700', fontSize: 14 },
  spamHint: {
    marginTop: 16, width: '100%',
    borderTopWidth: 1, borderTopColor: Colors.borderLight,
    paddingTop: 14,
  },
  spamText: { fontSize: 12, color: Colors.textMuted, textAlign: 'center' },
});
