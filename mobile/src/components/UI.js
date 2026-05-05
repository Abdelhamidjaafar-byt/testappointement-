import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, StyleSheet, Platform,
} from 'react-native';
import { Colors } from '../constants/theme';

// ─── Button ───────────────────────────────────────────────────────────────────
// Matches: rx=28, fill=#F16817→#F27E38 gradient, white FAFAFA text, h=56
export const Button = ({ title, onPress, disabled, loading, variant = 'primary', style }) => {
  const isPrimary = variant === 'primary';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.88}
      style={[
        styles.btn,
        isPrimary ? styles.btnPrimary : styles.btnSecondary,
        (disabled || loading) && styles.btnDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#FAFAFA' : Colors.primary} size="small" />
      ) : (
        <Text style={[styles.btnText, !isPrimary && styles.btnTextSecondary]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

// ─── Input ────────────────────────────────────────────────────────────────────
// Matches: white bg, rx=18, stroke=#EDF1F3, h=56, text #434654, placeholder #A3A3A3
export const Input = ({
  label, value, onChangeText, placeholder, secureTextEntry,
  keyboardType, error, required, multiline, style, inputStyle, editable = true,
  autoCapitalize = 'none',
}) => {
  const [isSecure, setIsSecure] = useState(secureTextEntry);
  return (
    <View style={[styles.inputContainer, style]}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {required && <Text style={styles.required}> *</Text>}
        </View>
      )}
      <View style={[
        styles.inputWrapper,
        error && styles.inputError,
        !editable && styles.inputDisabled,
      ]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textLight}
          secureTextEntry={isSecure}
          keyboardType={keyboardType}
          multiline={multiline}
          editable={editable}
          autoCapitalize={autoCapitalize}
          style={[styles.input, inputStyle, multiline && styles.inputMulti]}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setIsSecure(!isSecure)} style={styles.eyeBtn}>
            <Text style={styles.eyeIcon}>{isSecure ? '🔒' : '👁'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

// ─── Password Strength Bar ────────────────────────────────────────────────────
export const PasswordStrength = ({ password }) => {
  const rules = [
    password?.length >= 10,
    /[A-Z]/.test(password || ''),
    /[0-9]/.test(password || ''),
    /[^A-Za-z0-9]/.test(password || ''),
  ];
  const score = rules.filter(Boolean).length;
  const fillColors = ['#D93025', '#F07024', '#F9A825', '#2E7D32'];
  const fillPct = score === 0 ? 0 : (score / 4) * 100;

  return (
    <View style={styles.strengthWrap}>
      <View style={styles.strengthTrack}>
        <View style={[styles.strengthFill, {
          width: `${fillPct}%`,
          backgroundColor: fillColors[score - 1] || Colors.border,
        }]} />
      </View>
      <View style={styles.strengthRow}>
        <Text style={styles.strengthLabel}>Faible</Text>
        <Text style={styles.strengthLabel}>sécurisé</Text>
      </View>
    </View>
  );
};

// ─── Step Indicator ───────────────────────────────────────────────────────────
// Matches SVG: completed=dark navy circle w/ check, active=orange number, inactive=border
export const StepIndicator = ({ steps, currentStep }) => (
  <View style={styles.stepRow}>
    {steps.map((step, i) => {
      const n = i + 1;
      const done = n < currentStep;
      const active = n === currentStep;
      return (
        <React.Fragment key={n}>
          <View style={styles.stepItem}>
            <View style={[
              styles.stepCircle,
              done && styles.stepDone,
              active && styles.stepActive,
            ]}>
              {done ? (
                <Text style={styles.stepCheck}>✓</Text>
              ) : (
                <Text style={[styles.stepNum, active && styles.stepNumActive]}>{n}</Text>
              )}
            </View>
            <Text style={[styles.stepLabel, active && styles.stepLabelActive, done && styles.stepLabelDone]}>
              {step}
            </Text>
          </View>
          {i < steps.length - 1 && (
            <View style={[styles.stepLine, done && styles.stepLineDone]} />
          )}
        </React.Fragment>
      );
    })}
  </View>
);

// ─── Card ─────────────────────────────────────────────────────────────────────
// Matches: white, rx=18 or 20, light border, subtle shadow
export const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Button — rx=28, h=56
  btn: {
    height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24,
  },
  btnPrimary: {
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35, shadowRadius: 8, elevation: 4,
  },
  btnSecondary: {
    backgroundColor: Colors.surfaceWhite,
    borderWidth: 1, borderColor: Colors.border,
  },
  btnDisabled: { opacity: 0.55 },
  btnText: { color: '#FAFAFA', fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
  btnTextSecondary: { color: Colors.primary },

  // Input — white bg, rx=18, h=52, border #EDF1F3
  inputContainer: { marginBottom: 14 },
  labelRow: { flexDirection: 'row', marginBottom: 7 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  required: { fontSize: 13, color: Colors.accent },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceWhite,
    borderRadius: 18, borderWidth: 1, borderColor: Colors.borderLight,
    paddingHorizontal: 16, minHeight: 52,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03, shadowRadius: 4, elevation: 1,
  },
  inputError: { borderColor: Colors.error },
  inputDisabled: { opacity: 0.65, backgroundColor: Colors.pageBg },
  input: { flex: 1, fontSize: 15, color: Colors.textBody, paddingVertical: 14 },
  inputMulti: { minHeight: 80, textAlignVertical: 'top', paddingTop: 14 },
  eyeBtn: { padding: 6 },
  eyeIcon: { fontSize: 14 },
  errorText: { color: Colors.error, fontSize: 12, marginTop: 4, marginLeft: 4 },

  // Password strength
  strengthWrap: { marginTop: 6, marginBottom: 4 },
  strengthTrack: {
    height: 3, backgroundColor: Colors.border,
    borderRadius: 2, overflow: 'hidden',
  },
  strengthFill: { height: '100%', borderRadius: 2 },
  strengthRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 3 },
  strengthLabel: { fontSize: 11, color: Colors.textMuted },

  // Step indicator — matches SVG circles rx=20
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
  stepItem: { alignItems: 'center' },
  stepCircle: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surfaceWhite,
    justifyContent: 'center', alignItems: 'center',
  },
  stepDone: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  stepActive: { borderColor: Colors.accent, borderWidth: 2 },
  stepCheck: { color: '#fff', fontSize: 15, fontWeight: '800' },
  stepNum: { fontSize: 14, fontWeight: '600', color: Colors.textMuted },
  stepNumActive: { color: Colors.accent, fontWeight: '700' },
  stepLabel: { marginTop: 5, fontSize: 11, color: Colors.textMuted, fontWeight: '500' },
  stepLabelActive: { color: Colors.accent, fontWeight: '700' },
  stepLabelDone: { color: Colors.primary, fontWeight: '600' },
  stepLine: { flex: 1, height: 1.5, backgroundColor: Colors.border, marginBottom: 18, marginHorizontal: 4 },
  stepLineDone: { backgroundColor: Colors.primary },

  // Card — rx=18, white, soft shadow
  card: {
    backgroundColor: Colors.surfaceWhite,
    borderRadius: 18, padding: 20,
    borderWidth: 1, borderColor: Colors.borderLight,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
});
