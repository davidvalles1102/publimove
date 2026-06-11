import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { apiGet } from '../services/api';
import PMLogoMark from '../components/PMLogoMark';

function BrandHeader() {
  return (
    <View style={b.row}>
      <PMLogoMark size={80} />
      <Text style={b.wordmark}>PubliMove</Text>
    </View>
  );
}

const b = StyleSheet.create({
  row:      { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 0 },
  wordmark: { fontSize: 20, fontWeight: '800', color: '#F8FAFC', letterSpacing: -0.5 },
});

function StatCard({ label, value, color = '#F8FAFC' }) {
  return (
    <View style={s.card}>
      <Text style={s.cardLabel}>{label}</Text>
      <Text style={[s.cardValue, { color }]}>{value}</Text>
    </View>
  );
}

function CampanaCard({ campana }) {
  const wrap  = { parcial: 'Parcial', medio: 'Medio', completo: 'Completo' };
  const color = { parcial: '#F59E0B', medio: '#2563EB', completo: '#10B981' };
  const tipo  = campana.campanas?.tipo_wrap;
  const c     = color[tipo] || '#2563EB';

  return (
    <View style={s.campanaCard}>
      <View style={[s.campanaBadge, { backgroundColor: c + '22' }]}>
        <Text style={[s.campanaBadgeText, { color: c }]}>
          {wrap[tipo] || tipo}
        </Text>
      </View>
      <Text style={s.campanaNombre}>{campana.campanas?.nombre}</Text>
      <Text style={s.campanaKm}>${campana.campanas?.precio_km}/km</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();

  const [ganancias, setGanancias]   = useState(null);
  const [kmHoy, setKmHoy]           = useState(null);
  const [campanas, setCampanas]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const token = session?.access_token;

  const cargar = useCallback(async () => {
    try {
      const [g, k, c] = await Promise.all([
        apiGet('/api/conductores/ganancias', token),
        apiGet('/api/km/hoy', token),
        apiGet('/api/conductores/campanas-activas', token),
      ]);
      setGanancias(g);
      setKmHoy(k);
      setCampanas(c);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);

  useEffect(() => { cargar(); }, [cargar]);

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const hora   = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
  const nombre = session?.user?.user_metadata?.nombre?.split(' ')[0] || 'conductor';

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={[s.content, { paddingTop: insets.top + 16 }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); cargar(); }}
          colors={['#2563EB']}
          tintColor="#2563EB"
        />
      }
    >
      <BrandHeader />

      <View style={s.topBar}>
        <View>
          <Text style={s.saludo}>{saludo},</Text>
          <Text style={s.nombre}>{nombre} 👋</Text>
        </View>
        <View style={s.estadoBadge}>
          <View style={s.estadoDot} />
          <Text style={s.estadoText}>Activo</Text>
        </View>
      </View>

      <Text style={s.sectionTitle}>HOY</Text>
      <View style={s.statsRow}>
        <StatCard
          label="Km recorridos"
          value={`${(kmHoy?.km_hoy || 0).toFixed(1)} km`}
          color="#2563EB"
        />
        <StatCard
          label="Ganancia hoy"
          value={`$${(kmHoy?.ganancia_hoy || 0).toFixed(2)}`}
          color="#10B981"
        />
      </View>

      <Text style={s.sectionTitle}>ACUMULADO</Text>
      <View style={s.statsRow}>
        <StatCard
          label="Km totales"
          value={`${(ganancias?.total_km || 0).toFixed(1)} km`}
          color="#94A3B8"
        />
        <StatCard
          label="Ganancias total"
          value={`$${(ganancias?.total_ganancia || 0).toFixed(2)}`}
          color="#10B981"
        />
      </View>

      <Text style={s.sectionTitle}>CAMPAÑAS ACTIVAS</Text>
      {campanas.length === 0 ? (
        <View style={s.emptyBox}>
          <Text style={s.emptyText}>Sin campañas asignadas</Text>
          <Text style={s.emptySubText}>
            El equipo de PubliMove te asignará una campaña pronto.
          </Text>
        </View>
      ) : (
        campanas.map((c) => <CampanaCard key={c.id} campana={c} />)
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content:   { paddingHorizontal: 20, paddingBottom: 40 },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0E1A' },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  saludo: { fontSize: 14, color: '#64748B' },
  nombre: { fontSize: 22, fontWeight: '800', color: '#F8FAFC', marginTop: 2 },

  estadoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B22',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 6,
  },
  estadoDot:  { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#F59E0B' },
  estadoText: { fontSize: 13, fontWeight: '700', color: '#F59E0B' },

  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4B5563',
    letterSpacing: 1.2,
    marginBottom: 12,
    marginTop: 8,
  },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  card: {
    flex: 1,
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  cardLabel: { fontSize: 12, color: '#64748B', marginBottom: 8, fontWeight: '500' },
  cardValue: { fontSize: 22, fontWeight: '800' },

  campanaCard: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  campanaBadge:     { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 10 },
  campanaBadgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  campanaNombre:    { fontSize: 16, fontWeight: '700', color: '#F8FAFC' },
  campanaKm:        { fontSize: 13, color: '#64748B', marginTop: 4, fontWeight: '500' },

  emptyBox: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  emptyText:    { fontSize: 15, fontWeight: '700', color: '#F8FAFC', textAlign: 'center' },
  emptySubText: { fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 8, lineHeight: 20 },
});
