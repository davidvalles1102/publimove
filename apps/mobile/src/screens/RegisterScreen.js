import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ActivityIndicator, StatusBar, ScrollView,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import PMLogoMark from '../components/PMLogoMark';
import AppAlert from '../components/AppAlert';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [nombre, setNombre]     = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [alert, setAlert]       = useState(null);

  const showAlert = (title, message, buttons) => setAlert({ title, message, buttons });

  const handleRegister = async () => {
    if (!nombre || !email || !password) {
      showAlert('Error', 'Completa todos los campos');
      return;
    }
    if (password.length < 6) {
      showAlert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }
    setLoading(true);
    try {
      await register(email.trim().toLowerCase(), password, nombre.trim());
      showAlert('¡Listo!', 'Cuenta creada. Revisa tu correo para confirmar.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (e) {
      showAlert('Error', e.message || 'No se pudo crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0E1A" />

      {/* Decorative background circles */}
      <View style={s.bgCircle1} />
      <View style={s.bgCircle2} />

      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <View style={s.hero}>
            <View style={s.logoContainer}>
              <PMLogoMark size={180} />
            </View>
            <Text style={s.wordmark}>PubliMove</Text>
            <View style={s.taglineRow}>
              <View style={s.dot} />
              <Text style={s.tagline}>Únete como conductor</Text>
              <View style={s.dot} />
            </View>
          </View>

          {/* Card */}
          <View style={s.card}>
            <Text style={s.cardTitle}>Crear cuenta</Text>
            <Text style={s.cardSub}>Completa tus datos para comenzar</Text>

            <Text style={s.label}>Nombre completo</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="Juan Pérez"
                placeholderTextColor="#4B5563"
                autoCapitalize="words"
                value={nombre}
                onChangeText={setNombre}
              />
            </View>

            <Text style={s.label}>Correo electrónico</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="tu@correo.com"
                placeholderTextColor="#4B5563"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <Text style={s.label}>Contraseña</Text>
            <View style={s.inputWrap}>
              <TextInput
                style={s.input}
                placeholder="Mínimo 6 caracteres"
                placeholderTextColor="#4B5563"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={s.btn}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={s.btnText}>Crear cuenta</Text>
              }
            </TouchableOpacity>

            <View style={s.dividerRow}>
              <View style={s.dividerLine} />
              <Text style={s.dividerLabel}>o</Text>
              <View style={s.dividerLine} />
            </View>

            <TouchableOpacity
              style={s.linkBtn}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={s.linkText}>
                ¿Ya tienes cuenta?{'  '}
                <Text style={s.linkBold}>Inicia sesión</Text>
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={s.footer}>PubliMove © 2025 · El Salvador</Text>
        </ScrollView>
      </KeyboardAvoidingView>

      <AppAlert
        visible={!!alert}
        title={alert?.title}
        message={alert?.message}
        buttons={alert?.buttons}
        onDismiss={() => setAlert(null)}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: '#0A0E1A' },
  flex:  { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
  },

  bgCircle1: {
    position: 'absolute', width: 320, height: 320, borderRadius: 160,
    backgroundColor: '#2563EB', opacity: 0.07,
    top: -60, right: -80,
  },
  bgCircle2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#F59E0B', opacity: 0.04,
    bottom: 60, left: -60,
  },

  /* Hero */
  hero: { alignItems: 'center', marginBottom: 28 },
  logoContainer: {
    marginBottom: -48,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 28,
    elevation: 10,
  },
  wordmark: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.8,
    marginBottom: 10,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 4, height: 4, borderRadius: 2,
    backgroundColor: '#F59E0B',
  },
  tagline: { fontSize: 14, color: '#64748B', fontWeight: '500', letterSpacing: 0.2 },

  /* Card */
  card: {
    backgroundColor: '#111827',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: '#F8FAFC', marginBottom: 4 },
  cardSub:   { fontSize: 14, color: '#64748B', marginBottom: 24 },

  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 16,
  },
  inputWrap: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2563EB30',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#F8FAFC',
  },

  btn: {
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    gap: 12,
  },
  dividerLine:  { flex: 1, height: 1, backgroundColor: '#1E293B' },
  dividerLabel: { fontSize: 13, color: '#374151' },

  linkBtn:  { alignItems: 'center', paddingVertical: 4 },
  linkText: { fontSize: 14, color: '#64748B' },
  linkBold: { color: '#2563EB', fontWeight: '700' },

  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#1E293B',
    marginTop: 32,
    letterSpacing: 0.3,
  },
});
