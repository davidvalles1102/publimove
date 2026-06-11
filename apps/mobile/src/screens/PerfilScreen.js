import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
} from 'react-native';
import AppAlert from '../components/AppAlert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { apiGet, apiPost } from '../services/api';
import PMLogoMark from '../components/PMLogoMark';

function Field({ label, value, onChangeText, placeholder, keyboard, autoCapitalize }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#4B5563"
        keyboardType={keyboard || 'default'}
        autoCapitalize={autoCapitalize || 'sentences'}
      />
    </View>
  );
}

function SectionHeader({ icon, title }) {
  return (
    <View style={s.sectionRow}>
      <Ionicons name={icon} size={14} color="#F59E0B" style={{ marginRight: 7 }} />
      <Text style={s.section}>{title}</Text>
    </View>
  );
}

export default function PerfilScreen() {
  const { session, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const token = session?.access_token;
  const [alert, setAlert] = useState(null);

  const showAlert = (title, message, buttons) => setAlert({ title, message, buttons });

  const [form, setForm] = useState({
    nombre: '', telefono: '', dui: '',
    vehiculo_marca: '', vehiculo_modelo: '', vehiculo_anio: '', vehiculo_placa: '',
    cuenta_bancaria: '', banco: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    apiGet('/api/conductores/perfil', token)
      .then((data) => {
        setForm({
          nombre:          data.nombre || '',
          telefono:        data.telefono || '',
          dui:             data.dui || '',
          vehiculo_marca:  data.vehiculo_marca || '',
          vehiculo_modelo: data.vehiculo_modelo || '',
          vehiculo_anio:   data.vehiculo_anio?.toString() || '',
          vehiculo_placa:  data.vehiculo_placa || '',
          cuenta_bancaria: data.cuenta_bancaria || '',
          banco:           data.banco || '',
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const guardar = async () => {
    if (!form.nombre) { showAlert('Error', 'El nombre es requerido'); return; }
    setSaving(true);
    try {
      await apiPost('/api/conductores/perfil', {
        ...form,
        vehiculo_anio: form.vehiculo_anio ? parseInt(form.vehiculo_anio) : null,
      }, token);
      showAlert('Guardado', 'Tu perfil fue actualizado correctamente');
    } catch (e) {
      showAlert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const inicial = form.nombre?.[0]?.toUpperCase() || '?';

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]}
      keyboardShouldPersistTaps="handled"
    >
      {/* Page header */}
      <View style={s.pageHeader}>
        <PMLogoMark size={80} />
        <Text style={s.pageTitle}>Mi perfil</Text>
      </View>

      {/* Avatar */}
      <View style={s.avatarBox}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{inicial}</Text>
        </View>
        <Text style={s.avatarName}>{form.nombre || 'Conductor'}</Text>
        <Text style={s.email}>{session?.user?.email}</Text>
      </View>

      {/* Personal info */}
      <SectionHeader icon="person-outline" title="Información personal" />
      <Field label="Nombre completo" value={form.nombre}   onChangeText={set('nombre')}   placeholder="Juan Pérez" autoCapitalize="words" />
      <Field label="Teléfono"        value={form.telefono} onChangeText={set('telefono')} placeholder="7000-0000" keyboard="phone-pad" autoCapitalize="none" />
      <Field label="DUI"             value={form.dui}      onChangeText={set('dui')}      placeholder="00000000-0" autoCapitalize="none" />

      {/* Vehicle */}
      <SectionHeader icon="car-outline" title="Vehículo" />
      <Field label="Marca"   value={form.vehiculo_marca}  onChangeText={set('vehiculo_marca')}  placeholder="Toyota" />
      <Field label="Modelo"  value={form.vehiculo_modelo} onChangeText={set('vehiculo_modelo')} placeholder="Corolla" />
      <Field label="Año"     value={form.vehiculo_anio}   onChangeText={set('vehiculo_anio')}   placeholder="2020" keyboard="numeric" autoCapitalize="none" />
      <Field label="Placa"   value={form.vehiculo_placa}  onChangeText={set('vehiculo_placa')}  placeholder="P-000000" autoCapitalize="characters" />

      {/* Payment */}
      <SectionHeader icon="card-outline" title="Datos de pago" />
      <Field label="Banco"            value={form.banco}           onChangeText={set('banco')}           placeholder="Banco Agrícola" />
      <Field label="Número de cuenta" value={form.cuenta_bancaria} onChangeText={set('cuenta_bancaria')} placeholder="0000-000000-000" keyboard="numeric" autoCapitalize="none" />

      {/* Save */}
      <TouchableOpacity style={s.saveBtn} onPress={guardar} disabled={saving} activeOpacity={0.85}>
        {saving
          ? <ActivityIndicator color="#fff" />
          : <Text style={s.saveBtnText}>Guardar cambios</Text>
        }
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity
        style={s.logoutBtn}
        onPress={() => showAlert('Cerrar sesión', '¿Estás seguro?', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Salir', style: 'destructive', onPress: logout },
        ])}
      >
        <Ionicons name="log-out-outline" size={16} color="#EF4444" style={{ marginRight: 7 }} />
        <Text style={s.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>

      <AppAlert
        visible={!!alert}
        title={alert?.title}
        message={alert?.message}
        buttons={alert?.buttons}
        onDismiss={() => setAlert(null)}
      />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content:   { paddingHorizontal: 20, paddingBottom: 60 },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0E1A' },

  pageHeader: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 28, gap: 0,
  },
  pageTitle: { fontSize: 22, fontWeight: '800', color: '#F8FAFC' },

  avatarBox: { alignItems: 'center', marginBottom: 32 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#2563EB',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
  },
  avatarText: { fontSize: 32, fontWeight: '800', color: '#fff' },
  avatarName: { fontSize: 18, fontWeight: '700', color: '#F8FAFC', marginBottom: 4 },
  email:      { fontSize: 13, color: '#64748B' },

  sectionRow: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 28, marginBottom: 14,
  },
  section: {
    fontSize: 11, fontWeight: '700', color: '#64748B',
    textTransform: 'uppercase', letterSpacing: 1,
  },

  field:  { marginBottom: 12 },
  label:  { fontSize: 12, fontWeight: '600', color: '#94A3B8', marginBottom: 7, letterSpacing: 0.3 },
  input: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#2563EB22',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#F8FAFC',
  },

  saveBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: 'center',
    marginTop: 28,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 12,
  },
  logoutText: { fontSize: 15, color: '#EF4444', fontWeight: '600' },
});
