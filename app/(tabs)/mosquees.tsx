import { View, Text, StyleSheet } from 'react-native';

export default function MosqueesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Mes Mosquées</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F7F4' },
  text: { fontSize: 17, fontWeight: '500', color: '#2C2C2A' },
});