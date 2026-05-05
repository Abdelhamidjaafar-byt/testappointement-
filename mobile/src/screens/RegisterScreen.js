import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { Button, Input, StepIndicator, PasswordStrength } from '../components/UI';
import { Colors } from '../constants/theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    fullName: '', profession: '', phone: '', interventionZone: '',
    address: '', postalCode: '', city: '', email: '', password: '',
  });

  const set = (field) => (val) => setForm((f) => ({ ...f, [field]: val }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Requis';
    if (!form.profession.trim()) e.profession = 'Requis';
    if (!form.phone.trim()) e.phone = 'Requis';
    if (!form.interventionZone.trim()) e.interventionZone = 'Requis';
    if (!form.address.trim()) e.address = 'Requis';
    if (!form.postalCode.trim()) e.postalCode = 'Requis';
    if (!form.city.trim()) e.city = 'Requis';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email invalide';
    if (!form.password || form.password.length < 10) e.password = '10 caractères minimum';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await register(form);
      navigation.navigate('VerifyOTP', { userId: res.userId, email: form.email });
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Back */}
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

          <StepIndicator steps={['Identité', 'Accès', 'CGU']} currentStep={1} />

          <Input label="Nom complet" value={form.fullName} onChangeText={set('fullName')}
            placeholder="Thomas Ribeiro" required error={errors.fullName} autoCapitalize="words" />
          <Input label="Métier / Spécialité" value={form.profession} onChangeText={set('profession')}
            placeholder="Électricien" required error={errors.profession} autoCapitalize="sentences" />
          <Input label="Numéro de téléphone" value={form.phone} onChangeText={set('phone')}
            placeholder="06 23 45 67 89" keyboardType="phone-pad" required error={errors.phone} />
          <Input label="Zone d'intervention" value={form.interventionZone} onChangeText={set('interventionZone')}
            placeholder="Bordeaux et Gironde" required error={errors.interventionZone} autoCapitalize="words" />
          <Input label="Adresse postal" value={form.address} onChangeText={set('address')}
            placeholder="12 rue de la République" required error={errors.address} autoCapitalize="words" />

          {/* Code postal + Ville side by side */}
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Input label="Code postale" value={form.postalCode} onChangeText={set('postalCode')}
                placeholder="75008" keyboardType="numeric" required error={errors.postalCode} />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Input label="Ville" value={form.city} onChangeText={set('city')}
                placeholder="Paris" required error={errors.city} autoCapitalize="words" />
            </View>
          </View>

          <Input label="Adresse email" value={form.email} onChangeText={set('email')}
            placeholder="thomas.ribeiro.elec@gmail.com" keyboardType="email-address" error={errors.email} />
          <Input label="Mot de passe" value={form.password} onChangeText={set('password')}
            placeholder="••••••••••••" secureTextEntry required error={errors.password} />
          {form.password.length > 0 && <PasswordStrength password={form.password} />}

          <Button title="Créer mon compte" onPress={handleSubmit} loading={loading} style={styles.submitBtn} />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>j'ai déjà un compte — </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Me connecter</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.pageBg },
  container: { padding: 24, paddingTop: 16, paddingBottom: 40 },
  backBtn: { marginBottom: 12 },
  backIcon: { fontSize: 22, color: Colors.primary },
  logoRow: { alignItems: 'center', marginBottom: 14 },
  logoBox: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 36 },
  bar1: { width: 10, height: 24, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar2: { width: 10, height: 32, backgroundColor: Colors.textSecondary, borderRadius: 2 },
  bar3: { width: 10, height: 18, backgroundColor: Colors.accent, borderRadius: 2 },
  subtitle: {
    textAlign: 'center', color: Colors.textMuted, fontSize: 13,
    lineHeight: 19, marginBottom: 4,
  },
  row: { flexDirection: 'row' },
  submitBtn: { marginTop: 10, marginBottom: 16 },
  loginRow: { flexDirection: 'row', justifyContent: 'center' },
  loginText: { color: Colors.textMuted, fontSize: 14 },
  loginLink: { color: Colors.primary, fontWeight: '700', fontSize: 14 },
});
