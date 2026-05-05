import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Input } from '../components/UI';
import { appointmentApi } from '../services/api';
import { Colors } from '../constants/theme';

export default function ClientInfoScreen({ route, navigation }) {
  const { date, timeSlot } = route.params;
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '',
    address: '', postalCode: '', city: '', reason: '',
  });

  const set = (field) => (val) => setForm((f) => ({ ...f, [field]: val }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Requis';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email invalide';
    if (!form.phone.trim()) e.phone = 'Requis';
    if (!form.reason.trim()) e.reason = 'Requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleConfirm = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await appointmentApi.create({
        client: { fullName: form.fullName, email: form.email, phone: form.phone, address: form.address, postalCode: form.postalCode, city: form.city },
        date, timeSlot, reason: form.reason,
      });
      Alert.alert('Rendez-vous créé !', 'Enregistré avec succès.', [
        { text: 'OK', onPress: () => navigation.navigate('AppointmentsList') },
      ]);
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Comment vous appeler?</Text>
          <Text style={styles.subtitle}>Just random text, if you read this then you pay attention you dont just blindly use AI.</Text>

          {/* White card matching SVG */}
          <View style={styles.card}>
            <Input label="Nom et prénom" value={form.fullName} onChangeText={set('fullName')}
              placeholder="Nom et prénom" required error={errors.fullName} autoCapitalize="words" />
            <Input label="Adresse e-mail" value={form.email} onChangeText={set('email')}
              placeholder="Entrez votre e-mail" keyboardType="email-address" error={errors.email} />
            <Input label="Téléphone" value={form.phone} onChangeText={set('phone')}
              placeholder="(000) 000 00 00" keyboardType="phone-pad" error={errors.phone} />
            <Input label="Adresse postale" value={form.address} onChangeText={set('address')}
              placeholder="Ex : 12 rue de la République" autoCapitalize="words" />
            <Input label="Code postal" value={form.postalCode} onChangeText={set('postalCode')}
              placeholder="Ex : 75008" keyboardType="numeric" />
            <Input label="Ville" value={form.city} onChangeText={set('city')}
              placeholder="Exemple : Lyon" autoCapitalize="words" />
            <Input label="Motif du rendez-vous" value={form.reason} onChangeText={set('reason')}
              placeholder="EX : Remplacement chauffe-eau ...." multiline required error={errors.reason}
              inputStyle={{ minHeight: 72, textAlignVertical: 'top' }} />
          </View>

          {/* Confirmer — disabled until required fields filled, matches SVG greyed-out style */}
          <Button
            title="Confirmer"
            onPress={handleConfirm}
            loading={loading}
            disabled={!form.fullName || !form.email || !form.phone || !form.reason}
            style={styles.confirmBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.pageBg },
  container: { padding: 20, paddingBottom: 40 },
  backBtn: { marginBottom: 14 },
  backIcon: { fontSize: 22, color: Colors.primary },
  title: { fontSize: 20, fontWeight: '800', color: Colors.primary, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 12, color: Colors.textMuted, textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  card: {
    backgroundColor: Colors.surfaceWhite, borderRadius: 18, padding: 18,
    borderWidth: 1, borderColor: Colors.borderLight, marginBottom: 20,
  },
  confirmBtn: { marginBottom: 24 },
});
