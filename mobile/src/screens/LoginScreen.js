import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert, Dimensions, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/UI';
import { Colors } from '../constants/theme';
import { signInWithGoogle } from '../services/googleAuth';
import { AntDesign, FontAwesome } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
const { height } = Dimensions.get('window');

// Logo component matching the SVG white bar-chart icon
const Logo = ({ dark = false }) => (
  <View style={[styles.logoBox, dark && styles.logoBoxDark]}>
    <View style={styles.logoBar1} />
    <View style={styles.logoBar2} />
    <View style={styles.logoBar3} />
  </View>
);

export default function LoginScreen({ navigation }) {
  const { login, socialLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!email || !/\S+@\S+\.\S+/.test(email)) e.email = 'Email invalide';
    if (!password) e.password = 'Mot de passe requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      if (err.status === 403) {
        Alert.alert('Email non vérifié', 'Vérifiez votre email avant de vous connecter.', [
          { text: 'OK', onPress: () => navigation.navigate('VerifyOTP', { userId: err.data?.data?.userId, email: email.trim() }) },
        ]);
      } else {
        Alert.alert('Erreur', err.message || 'Email ou mot de passe incorrect.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const data = await signInWithGoogle();
      await socialLogin(data);
    } catch (err) {
      if (err.message !== 'Connexion annulée.') {
        Alert.alert('Erreur Google', err.message || 'Connexion impossible.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };


  const GoogleIcon = () => (
    <Svg width={20} height={20} viewBox="0 0 48 48">
      <Path fill="#EA4335" d="M24 9.5c3.9 0 7.4 1.3 10.1 3.9l7.5-7.5C36.7 2.1 30.8 0 24 0 14.6 0 6.4 5.4 2.4 13.3l8.7 6.7C13.2 13.5 18.1 9.5 24 9.5z" />
      <Path fill="#34A853" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 2.7-2 5-4.2 6.5l6.6 5.1c3.8-3.5 6.4-8.6 6.4-14.1z" />
      <Path fill="#4A90E2" d="M10.9 28.1c-.6-1.7-.9-3.5-.9-5.1s.3-3.4.9-5.1l-8.7-6.7C.8 14.3 0 18.1 0 22s.8 7.7 2.2 10.8l8.7-6.7z" />
      <Path fill="#FBBC05" d="M24 48c6.5 0 12-2.1 16-5.7l-6.6-5.1c-2 1.4-4.5 2.2-9.4 2.2-5.9 0-10.8-4-12.6-9.5l-8.7 6.7C6.4 42.6 14.6 48 24 48z" />
    </Svg>
  );
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Navy header with ellipse gradient — matches SVG exactly */}
      <View style={styles.header}>
        <Logo />
        <Text style={styles.tagline}>Gérez vos chantiers et vos devis en toute simplicité.</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.form}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Input
            label="Adresse e-mail"
            value={email}
            onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: '' })); }}
            placeholder="Entrez votre e-mail"
            keyboardType="email-address"
            error={errors.email}
          />

          <Input
            label="Mot de passe"
            value={password}
            onChangeText={(v) => { setPassword(v); setErrors((e) => ({ ...e, password: '' })); }}
            placeholder="Entrez votre mot de passe"
            secureTextEntry
            error={errors.password}
          />

          <TouchableOpacity
            onPress={() => navigation.navigate('ForgotPassword')}
            style={styles.forgotRow}
          >
            <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          <Button title="Se connecter" onPress={handleLogin} loading={loading} style={styles.loginBtn} />

          {/* Divider with "Se connecter avec" */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Se connecter avec</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social buttons — white cards with border, rx=25 from SVG */}
          <View style={styles.socialRow}>
            <TouchableOpacity
              style={styles.socialBtn}
              onPress={handleGoogleSignIn}
              disabled={googleLoading}
              activeOpacity={0.8}
            >

              <GoogleIcon />

            </TouchableOpacity>
          </View>

          <View style={styles.signupRow}>
            <Text style={styles.signupText}>Pas encore de compte ? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.signupLink}>Créer un compte</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.primaryMid },

  // Header: navy ellipse background matching SVG
  header: {
    backgroundColor: Colors.primaryMid,
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 48,
    borderBottomRightRadius: 80,
    borderBottomLeftRadius: 0,
  },
  tagline: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    marginTop: 12,
  },

  // Logo — matches white bars in SVG
  logoBox: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 3,
    width: 44, height: 36,
  },
  logoBoxDark: {},
  logoBar1: { width: 10, height: 24, backgroundColor: '#fff', borderRadius: 2 },
  logoBar2: { width: 10, height: 32, backgroundColor: '#fff', borderRadius: 2 },
  logoBar3: { width: 10, height: 18, backgroundColor: Colors.accent, borderRadius: 2 },

  flex: { flex: 1, backgroundColor: Colors.pageBg },
  form: { padding: 24, paddingTop: 28, paddingBottom: 32 },

  forgotRow: { alignSelf: 'flex-end', marginBottom: 16, marginTop: -4 },
  forgotText: { color: Colors.textSecondary, fontSize: 14, fontWeight: '500' },
  loginBtn: { marginBottom: 24 },

  dividerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { marginHorizontal: 12, color: Colors.textMuted, fontSize: 13 },

  // Social buttons from SVG — rx=25.021, white, border #EFF0F6
  socialRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  socialBtn: {
    flex: 1, height: 50,
    backgroundColor: Colors.surfaceWhite,
    borderRadius: 25,
    borderWidth: 1, borderColor: Colors.borderFaint,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03, elevation: 1,
  },
  socialLetter: { fontSize: 20, fontWeight: '700' },

  signupRow: { flexDirection: 'row', justifyContent: 'center' },
  signupText: { color: Colors.textMuted, fontSize: 14 },
  signupLink: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
});
