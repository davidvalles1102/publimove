import { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAuth } from '../hooks/useAuth';
import { apiGet, apiPost } from '../services/api';
import PMLogoMark from '../components/PMLogoMark';
import AppAlert from '../components/AppAlert';

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function TrackingScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const token = session?.access_token;

  const [activo, setActivo]             = useState(false);
  const [campanas, setCampanas]         = useState([]);
  const [campanaId, setCampanaId]       = useState(null);
  const [kmSesion, setKmSesion]         = useState(0);
  const [gananciaSesion, setGanancia]   = useState(0);
  const [loading, setLoading]           = useState(false);
  const [cargandoCampanas, setCargando] = useState(true);
  const [alert, setAlert]               = useState(null);

  const showAlert = (title, message, buttons) => setAlert({ title, message, buttons });

  const posInicio = useRef(null);
  const watchRef  = useRef(null);
  const kmBuffer  = useRef(0);
  const lastPos   = useRef(null);

  useEffect(() => {
    apiGet('/api/conductores/campanas-activas', token)
      .then((data) => {
        setCampanas(data);
        if (data.length > 0) setCampanaId(data[0].campana_id);
      })
      .catch(() => {})
      .finally(() => setCargando(false));
  }, [token]);

  const iniciarTracking = async () => {
    if (!campanaId) {
      showAlert('Sin campaña', 'No tienes campañas activas asignadas');
      return;
    }
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Permiso requerido', 'Necesitamos acceso a tu ubicación');
      return;
    }
    setLoading(true);
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    posInicio.current = pos.coords;
    lastPos.current   = pos.coords;
    kmBuffer.current  = 0;

    watchRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 50 },
      (pos) => {
        if (lastPos.current) {
          const delta = haversineKm(
            lastPos.current.latitude, lastPos.current.longitude,
            pos.coords.latitude, pos.coords.longitude
          );
          kmBuffer.current += delta;
          lastPos.current = pos.coords;
          setKmSesion((prev) => parseFloat((prev + delta).toFixed(3)));
        }
      }
    );
    setActivo(true);
    setLoading(false);
  };

  const detenerTracking = async () => {
    if (watchRef.current) { watchRef.current.remove(); watchRef.current = null; }

    const km = parseFloat(kmBuffer.current.toFixed(3));
    if (km < 0.1) { setActivo(false); setKmSesion(0); setGanancia(0); return; }

    setLoading(true);
    try {
      const inicio = posInicio.current;
      const fin    = lastPos.current;
      const result = await apiPost('/api/km/registrar', {
        campana_id: campanaId,
        lat_inicio: inicio.latitude, lng_inicio: inicio.longitude,
        lat_fin:    fin.latitude,    lng_fin:    fin.longitude,
        km_recorridos: km,
      }, token);
      setGanancia(result.ganancia);
      showAlert('¡Sesión guardada!', `Recorriste ${km.toFixed(2)} km y ganaste $${result.ganancia}`);
    } catch (e) {
      showAlert('Error', e.message);
    } finally {
      setActivo(false);
      setLoading(false);
      kmBuffer.current = 0;
      posInicio.current = null;
      lastPos.current   = null;
    }
  };

  if (cargandoCampanas) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const campanaActiva = campanas.find(c => c.campana_id === campanaId);
  const estimado = (kmSesion * (campanaActiva?.campanas?.precio_km || 0)).toFixed(2);

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]}
    >
      {/* Header */}
      <View style={s.pageHeader}>
        <PMLogoMark size={80} />
        <Text style={s.title}>Tracking GPS</Text>
      </View>

      {campanas.length === 0 ? (
        <View style={s.emptyBox}>
          <Ionicons name="car-outline" size={48} color="#1E293B" style={{ marginBottom: 16 }} />
          <Text style={s.emptyTitle}>Sin campañas asignadas</Text>
          <Text style={s.emptyText}>
            El equipo te asignará una campaña antes de empezar.
          </Text>
        </View>
      ) : (
        <>
          {/* Campaign card */}
          <Text style={s.sectionLabel}>CAMPAÑA ACTIVA</Text>
          <View style={s.campanaInfo}>
            <View style={s.campanaRow}>
              <Ionicons name="megaphone-outline" size={18} color="#F59E0B" style={{ marginRight: 8 }} />
              <Text style={s.campanaNombre} numberOfLines={1}>
                {campanaActiva?.campanas?.nombre || '—'}
              </Text>
            </View>
            <View style={s.campanaFooter}>
              <Text style={s.campanaRate}>${campanaActiva?.campanas?.precio_km}/km</Text>
              <View style={s.activeChip}>
                <View style={s.activeChipDot} />
                <Text style={s.activeChipText}>Activa</Text>
              </View>
            </View>
          </View>

          {/* Stats */}
          <View style={s.statsBox}>
            <View style={s.statItem}>
              <Text style={s.statNum}>{kmSesion.toFixed(2)}</Text>
              <Text style={s.statLbl}>km esta sesión</Text>
            </View>
            <View style={s.divider} />
            <View style={s.statItem}>
              <Text style={[s.statNum, { color: '#10B981' }]}>
                ${gananciaSesion > 0 ? gananciaSesion : estimado}
              </Text>
              <Text style={s.statLbl}>ganancia estimada</Text>
            </View>
          </View>

          {/* Status indicator */}
          <View style={[
            s.statusIndicator,
            { backgroundColor: activo ? '#F59E0B18' : '#1E293B' },
          ]}>
            <View style={[
              s.statusDot,
              { backgroundColor: activo ? '#F59E0B' : '#374151' },
            ]} />
            <Text style={[
              s.statusText,
              { color: activo ? '#F59E0B' : '#64748B' },
            ]}>
              {activo ? 'Tracking activo — GPS registrando' : 'Tracking detenido'}
            </Text>
          </View>

          {/* Main CTA button */}
          <TouchableOpacity
            style={[s.bigBtn, activo ? s.btnStop : s.btnStart]}
            onPress={activo ? detenerTracking : iniciarTracking}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="large" />
            ) : (
              <>
                <Ionicons
                  name={activo ? 'stop-circle' : 'play-circle'}
                  size={38}
                  color="#fff"
                  style={{ marginBottom: 8 }}
                />
                <Text style={s.bigBtnText}>
                  {activo ? 'Detener tracking' : 'Iniciar tracking'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={s.hint}>
            {activo
              ? 'El GPS está registrando tu recorrido. Al detener se guardará automáticamente.'
              : 'Presiona Iniciar cuando estés en tu vehículo con la publicidad colocada.'}
          </Text>
        </>
      )}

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
  container:  { flex: 1, backgroundColor: '#0A0E1A' },
  content:    { paddingHorizontal: 20, paddingBottom: 40 },
  center:     { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0E1A' },

  pageHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 28, gap: 0 },
  title:      { fontSize: 22, fontWeight: '800', color: '#F8FAFC' },

  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: '#4B5563',
    letterSpacing: 1.2, marginBottom: 10,
  },

  campanaInfo: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  campanaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  campanaNombre: { fontSize: 17, fontWeight: '700', color: '#F8FAFC', flex: 1 },
  campanaFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  campanaRate:   { fontSize: 14, color: '#2563EB', fontWeight: '700' },
  activeChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F59E0B22',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 20, gap: 5,
  },
  activeChipDot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: '#F59E0B' },
  activeChipText: { fontSize: 12, fontWeight: '700', color: '#F59E0B' },

  statsBox: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum:  { fontSize: 28, fontWeight: '800', color: '#2563EB' },
  statLbl:  { fontSize: 12, color: '#64748B', marginTop: 4 },
  divider:  { width: 1, backgroundColor: '#1E293B', marginHorizontal: 16 },

  statusIndicator: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 13, marginBottom: 24,
    gap: 10,
  },
  statusDot:  { width: 9, height: 9, borderRadius: 4.5 },
  statusText: { fontSize: 14, fontWeight: '600' },

  bigBtn: {
    borderRadius: 20, paddingVertical: 28,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  btnStart: {
    backgroundColor: '#2563EB',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
  },
  btnStop: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  bigBtnText: { color: '#fff', fontSize: 20, fontWeight: '800' },

  hint: { fontSize: 13, color: '#4B5563', textAlign: 'center', lineHeight: 20 },

  emptyBox:  { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#F8FAFC' },
  emptyText:  { fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: 8, lineHeight: 20 },
});
