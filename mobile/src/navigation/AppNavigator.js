import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import * as Linking from 'expo-linking';
import { useAuth } from '../context/AuthContext';
import { configureGoogleSignIn } from '../services/googleAuth';
import { Colors } from '../constants/theme';

// Auth
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import VerifyOTPScreen from '../screens/VerifyOTPScreen';
import TermsOfServiceScreen from '../screens/TermsOfServiceScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';

// App
import HomeScreen from '../screens/HomeScreen';
import AppointmentsScreen from '../screens/AppointmentsScreen';
import AppointmentDetailScreen from '../screens/AppointmentDetailScreen';
import ChooseDateScreen from '../screens/ChooseDateScreen';
import ChooseSlotScreen from '../screens/ChooseSlotScreen';
import ClientInfoScreen from '../screens/ClientInfoScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const prefix = Linking.createURL('/');
const linking = {
  prefixes: [prefix, 'atelier://'],
  config: { screens: { ResetPassword: 'reset-password' } },
};

// ─── Bottom Tab Item ──────────────────────────────────────────────────────────
// Matches SVG exactly: active = orange pill with icon+label, inactive = icon+label gray
const TabIcon = ({ icon, label, focused }) => (
  <View style={[tabS.wrap, focused && tabS.wrapFocused]}>
    <Text style={tabS.icon}>{icon}</Text>
    <Text style={[tabS.label, focused && tabS.labelFocused]}>{label}</Text>
  </View>
);

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: tabS.bar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="🏠" label="Accueil" focused={focused} /> }} />
      <Tab.Screen name="AppointmentsTab" component={ApptStack}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="📅" label="Rendez-vous" focused={focused} /> }} />
      <Tab.Screen name="ROITab" component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="📈" label="ROI" focused={focused} /> }} />
      <Tab.Screen name="SettingsTab" component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon icon="⚙️" label="paramètres" focused={focused} /> }} />
    </Tab.Navigator>
  );
}

function ApptStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AppointmentsList" component={AppointmentsScreen} />
      <Stack.Screen name="AppointmentDetail" component={AppointmentDetailScreen} />
      <Stack.Screen name="NewAppointment" component={ChooseDateScreen} />
      <Stack.Screen name="ChooseSlot" component={ChooseSlotScreen} />
      <Stack.Screen name="ClientInfo" component={ClientInfoScreen} />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
      <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  useEffect(() => { configureGoogleSignIn(); }, []);

  if (loading) return null;

  const isFullyRegistered = user?.isEmailVerified && user?.acceptedTerms;

  return (
    <NavigationContainer linking={linking}>
      {isFullyRegistered ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main" component={MainTabs} />
        </Stack.Navigator>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}

// ─── Tab Styles — matches SVG bottom nav exactly ──────────────────────────────
// Active: orange pill (#F07024) wrapping icon+label
// Inactive: just icon+label in gray
const tabS = StyleSheet.create({
  bar: {
    backgroundColor: Colors.surfaceWhite,
    borderTopWidth: 0,
    height: 72,
    paddingBottom: 8, paddingTop: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 10,
  },
  wrap: { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  wrapFocused: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 16,
    flexDirection: 'row', gap: 6,
  },
  icon: { fontSize: 17 },
  label: { fontSize: 10, color: Colors.textMuted, marginTop: 2, fontWeight: '500' },
  labelFocused: { color: '#FAFAFA', fontWeight: '700', marginTop: 0, fontSize: 12 },
});
