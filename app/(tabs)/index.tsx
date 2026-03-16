import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getMosques, Mosque } from '../../services/mosqueService';

export default function App() {
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [status, setStatus] = useState('Chargement...');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getMosques();
        setMosques(data);
        setStatus(`${data.length} mosquée(s) chargée(s)`);
      } catch (e) {
        setStatus('Erreur de connexion Firebase');
      }
    };
    fetchData();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.status}>{status}</Text>
      {mosques.map(m => (
        <Text key={m.id} style={styles.item}>
          {m.name} — {m.address}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F8F7F4' },
  status: { fontSize: 16, fontWeight: '500', color: '#1D9E75', marginBottom: 16 },
  item: { fontSize: 14, color: '#2C2C2A', marginBottom: 8 },
});