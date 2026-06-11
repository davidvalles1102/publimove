import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { apiGet } from '../services/api';
import PMLogoMark from '../components/PMLogoMark';

function RegistroItem({ item }) {
  const fecha = new Date(item.registrado_en);
  const dia   = fecha.toLocaleDateString('es-SV', { day: '2-digit', month: 'short' });
  const hora  = fecha.toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={s.item}>
      <View style={s.itemLeft}>
        <Text style={s.itemFecha}>{dia}</Text>
        <Text style={s.itemHora}>{hora}</Text>
      </View>
      <View style={s.itemCenter}>
        <Text style={s.itemCampana} numberOfLines={1}>
          {item.campanas?.nombre || 'Campaña'}
        </Text>
        <View style={s.itemKmRow}>
          <Ionicons name="navigate-outline" size={12} color="#64748B" style={{ marginRight: 4 }} />
          <Text style={s.itemKm}>{parseFloat(item.km_recorridos).toFixed(2)} km</Text>
        </View>
      </View>
      <Text style={s.itemGanancia}>+${parseFloat(item.ganancia).toFixed(2)}</Text>
    </View>
  );
}

export default function HistorialScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const token = session?.access_token;

  const [data, setData]          = useState({ registros: [], total_km: 0, total_ganancia: 0 });
  const [loading, setLoading]    = useState(true);
  const [refreshing, setRefresh] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const res = await apiGet('/api/conductores/ganancias', token);
      setData(res);
    } catch {}
    finally { setLoading(false); setRefresh(false); }
  }, [token]);

  useEffect(() => { cargar(); }, [cargar]);

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 16 }]}>
        <View style={s.pageHeader}>
          <PMLogoMark size={80} />
          <Text style={s.title}>Historial</Text>
        </View>

        {/* Summary row */}
        <View style={s.resumen}>
          <View style={s.resumenItem}>
            <Text style={s.resumenNum}>
              {parseFloat(data.total_km).toFixed(1)}
            </Text>
            <Text style={s.resumenLbl}>km totales</Text>
          </View>
          <View style={s.resumenDivider} />
          <View style={s.resumenItem}>
            <Text style={[s.resumenNum, { color: '#10B981' }]}>
              ${parseFloat(data.total_ganancia).toFixed(2)}
            </Text>
            <Text style={s.resumenLbl}>ganancia total</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={data.registros}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RegistroItem item={item} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefresh(true); cargar(); }}
            colors={['#2563EB']}
            tintColor="#2563EB"
          />
        }
        ListEmptyComponent={
          <View style={s.emptyBox}>
            <Ionicons name="time-outline" size={48} color="#1E293B" style={{ marginBottom: 16 }} />
            <Text style={s.emptyTitle}>Sin registros aún</Text>
            <Text style={s.emptyText}>
              Tus recorridos con publicidad aparecerán aquí.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0E1A' },

  header: {
    backgroundColor: '#111827',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 0,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#F8FAFC' },

  resumen: {
    flexDirection: 'row',
    backgroundColor: '#0A0E1A',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  resumenItem:    { flex: 1, alignItems: 'center' },
  resumenNum:     { fontSize: 22, fontWeight: '800', color: '#2563EB' },
  resumenLbl:     { fontSize: 12, color: '#64748B', marginTop: 2 },
  resumenDivider: { width: 1, backgroundColor: '#1E293B', marginHorizontal: 16 },

  item: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  itemLeft:   { width: 52, marginRight: 12 },
  itemFecha:  { fontSize: 13, fontWeight: '700', color: '#F8FAFC' },
  itemHora:   { fontSize: 11, color: '#64748B', marginTop: 2 },
  itemCenter: { flex: 1 },
  itemCampana:{ fontSize: 14, fontWeight: '600', color: '#F8FAFC' },
  itemKmRow:  { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  itemKm:     { fontSize: 12, color: '#64748B' },
  itemGanancia: { fontSize: 16, fontWeight: '800', color: '#10B981' },

  emptyBox:  { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#F8FAFC' },
  emptyText:  { fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: 8 },
});
