import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Input } from '../components/UI';
import { authApi } from '../services/api';
import { Colors } from '../constants/theme';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!/\S+@\S+\.\S+/.test(email)) { Alert.alert('Erreur', 'Email invalide.'); return; }
    setLoading(true);
    try {
      await authApi.forgotPassword({ email: email.trim() });
      Alert.alert('Email envoyé', 'Si ce compte existe, vous recevrez un lien de réinitialisation.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Dark navy header — matches SVG */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        {/* Logo white */}
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            <View style={styles.bar1} /><View style={styles.bar2} /><View style={styles.bar3} />
          </View>
        </View>

        <Text style={styles.tagline}>
          Entrez votre email professionnel. Vous recevrez un lien valable 1 heure.
        </Text>
      </View>

      {/* White card body */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.body}>
          <Input
            label="Adresse e-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="Entrez votre e-mail"
            keyboardType="email-address"
          />
        </View>
      </KeyboardAvoidingView>

      {/* Bottom button — fixed */}
      <View style={styles.bottomBtn}>
        <Button title="Envoyer le lien de réinitialisation" onPress={handleSend} loading={loading} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.primaryMid },
  header: {
    backgroundColor: Colors.primaryMid,
    paddingHorizontal: 24, paddingTop: 8, paddingBottom: 36,
  },
  backBtn: { marginBottom: 16 },
  backIcon: { fontSize: 22, color: '#fff' },
  logoRow: { alignItems: 'center', marginBottom: 16 },
  logoBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 40 },
  bar1: { width: 12, height: 28, backgroundColor: '#fff', borderRadius: 2 },
  bar2: { width: 12, height: 38, backgroundColor: '#fff', borderRadius: 2 },
  bar3: { width: 12, height: 22, backgroundColor: '#fff', borderRadius: 2 },
  tagline: {
    color: '#fff', fontSize: 18, fontWeight: '700',
    textAlign: 'center', lineHeight: 26,
  },
  body: {
    flex: 1, backgroundColor: Colors.surfaceWhite,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingTop: 28,
  },
  bottomBtn: {
    position: 'absolute', bottom: 32, left: 24, right: 24,
    backgroundColor: 'transparent',
  },
});
