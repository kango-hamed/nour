import {
  startLocationTracking,
  checkMosquesNearby,
  getCurrentPosition
} from '../../services/localisationService';
import { activateSilence, deactivateSilence } from '../../services/silenceService';
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, StatusBar, ScrollView
} from 'react-native';
import { getMosques, Mosque } from '../../services/mosqueService';

type SilenceState = 'inactive' | 'detected' | 'active_gps' | 'active_ble';

export default function AccueilScreen() {
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [silenceState, setSilenceState] = useState<SilenceState>('inactive');
  const [nearestMosque, setNearestMosque] = useState<Mosque | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSince, setActiveSince] = useState<number>(0);

  useEffect(() => {
  const init = async () => {
    try {
      const data = await getMosques();
      setMosques(data);
      if (data.length > 0) setNearestMosque(data[0]);

      // Démarre le tracking GPS
      const started = await startLocationTracking();
      if (!started) {
        console.log('Tracking GPS non démarré — permissions manquantes');
      }

      // Vérifie la position actuelle immédiatement
      const position = await getCurrentPosition();
      if (position) {
        const nearest = await checkMosquesNearby(
          position.coords.latitude,
          position.coords.longitude
        );
        if (nearest) {
          setNearestMosque(nearest);
          setSilenceState('detected');
        }
      }
    } catch (e) {
      console.error('Erreur init:', e);
    } finally {
      setLoading(false);
    }
  };
  init();
}, []);

  const handleActivate = async () => {
  const success = await activateSilence();
  if (success) {
    setSilenceState('active_gps');
    setActiveSince(Date.now());
  }
};

// Remplace handleDeactivate
const handleDeactivate = async () => {
  await deactivateSilence();
  setSilenceState('inactive');
  setActiveSince(0);
};

  const handleIgnore = () => {
    setSilenceState('inactive');
  };

  const handleDeclare = () => {
    // Navigation vers CU-A3 — à implémenter
    console.log('Déclarer une mosquée');
  };

  const getMinutesSince = () => {
    if (!activeSince) return 0;
    return Math.floor((Date.now() - activeSince) / 60000);
  };

  // Pour tester les états pendant le développement
  const cycleState = () => {
    const states: SilenceState[] = ['inactive', 'detected', 'active_gps', 'active_ble'];
    const currentIndex = states.indexOf(silenceState);
    const nextIndex = (currentIndex + 1) % states.length;
    setSilenceState(states[nextIndex]);
    if (states[nextIndex] === 'active_gps' || states[nextIndex] === 'active_ble') {
      setActiveSince(Date.now());
    }
  };

  const renderStatusCard = () => {
    switch (silenceState) {
      case 'inactive':
        return (
          <View style={[styles.statusCard, styles.statusInactive]}>
            <View style={[styles.statusIcon, { backgroundColor: '#D3D1C7' }]} />
            <Text style={[styles.statusTitle, { color: '#444441' }]}>Téléphone actif</Text>
            <Text style={[styles.statusSub, { color: '#888780' }]}>
              Aucune mosquée détectée
            </Text>
          </View>
        );

      case 'detected':
        return (
          <View style={[styles.statusCard, styles.statusDetected]}>
            <View style={[styles.statusIcon, { backgroundColor: '#FAC775' }]} />
            <Text style={[styles.statusTitle, { color: '#633806' }]}>Mosquée proche</Text>
            <Text style={[styles.statusSub, { color: '#854F0B' }]}>
              {nearestMosque?.name ?? 'Mosquée'} · 45m
            </Text>
          </View>
        );

      case 'active_gps':
        return (
          <View style={[styles.statusCard, styles.statusActive]}>
            <View style={[styles.statusIcon, { backgroundColor: '#1D9E75' }]} />
            <Text style={[styles.statusTitle, { color: '#085041' }]}>Silence activé</Text>
            <Text style={[styles.statusSub, { color: '#0F6E56' }]}>
              {nearestMosque?.name ?? 'Mosquée'} · depuis {getMinutesSince()} min
            </Text>
          </View>
        );

      case 'active_ble':
        return (
          <View style={[styles.statusCard, styles.statusActive]}>
            <View style={[styles.statusIcon, { backgroundColor: '#1D9E75' }]} />
            <Text style={[styles.statusTitle, { color: '#085041' }]}>Silence activé</Text>
            <Text style={[styles.statusSub, { color: '#0F6E56' }]}>
              Signal reçu d'un fidèle · depuis {getMinutesSince()} min
            </Text>
          </View>
        );
    }
  };

  const renderInfoCards = () => {
    switch (silenceState) {
      case 'inactive':
        return (
          <>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>GPS actif</Text>
              <Text style={styles.infoSub}>Surveillance en cours</Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Mosquées proches</Text>
              <Text style={styles.infoSub}>
                {loading ? 'Chargement...' : `${mosques.length} mosquée(s) dans la base`}
              </Text>
            </View>
          </>
        );

      case 'detected':
        return (
          <>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Text style={styles.infoTitle}>{nearestMosque?.name ?? 'Mosquée'}</Text>
                  <Text style={styles.infoSub}>Vérifiée · GPS · 45m</Text>
                </View>
                <View style={styles.badgeGps}>
                  <Text style={styles.badgeGpsText}>GPS</Text>
                </View>
              </View>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Prochaine prière</Text>
              <Text style={styles.infoSub}>Asr · 15h42 — dans 18 min</Text>
            </View>
          </>
        );

      case 'active_gps':
        return (
          <>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Text style={styles.infoTitle}>{nearestMosque?.name ?? 'Mosquée'}</Text>
                  <Text style={styles.infoSub}>GPS · BLE émis</Text>
                </View>
                <View style={styles.badgeBle}>
                  <Text style={styles.badgeBleText}>BLE</Text>
                </View>
              </View>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Prochaine prière</Text>
              <Text style={styles.infoSub}>Asr · 15h42 — dans 12 min</Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Rétablissement auto</Text>
              <Text style={styles.infoSub}>À la sortie de zone</Text>
            </View>
          </>
        );

      case 'active_ble':
        return (
          <>
            <View style={[styles.infoCard, styles.infoCardBle]}>
              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Text style={[styles.infoTitle, { color: '#633806' }]}>
                    Détecté via Bluetooth
                  </Text>
                  <Text style={[styles.infoSub, { color: '#854F0B' }]}>
                    Un utilisateur a déclaré sa présence
                  </Text>
                </View>
                <View style={styles.badgeBle}>
                  <Text style={styles.badgeBleText}>BLE</Text>
                </View>
              </View>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Mosquée non confirmée</Text>
              <Text style={styles.infoSub}>Pas encore dans la base</Text>
            </View>
          </>
        );
    }
  };

  const renderActions = () => {
    switch (silenceState) {
      case 'inactive':
        return (
          <TouchableOpacity style={styles.btnSecondary} onPress={handleDeclare}>
            <Text style={styles.btnSecondaryText}>Déclarer une mosquée</Text>
          </TouchableOpacity>
        );

      case 'detected':
        return (
          <>
            <TouchableOpacity style={styles.btnPrimary} onPress={handleActivate}>
              <Text style={styles.btnPrimaryText}>Activer le silence</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnSecondary} onPress={handleIgnore}>
              <Text style={styles.btnSecondaryText}>Ignorer</Text>
            </TouchableOpacity>
          </>
        );

      case 'active_gps':
      case 'active_ble':
        return (
          <>
            {silenceState === 'active_ble' && (
              <TouchableOpacity style={styles.btnPrimary} onPress={() => console.log('Ajouter mosquée')}>
                <Text style={styles.btnPrimaryText}>Ajouter cette mosquée</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.btnDanger} onPress={handleDeactivate}>
              <Text style={styles.btnDangerText}>Désactiver manuellement</Text>
            </TouchableOpacity>
          </>
        );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <Text style={styles.topTitle}>Accueil</Text>
          <View style={[
            styles.topBadge,
            silenceState === 'inactive' ? styles.badgeOff :
            silenceState === 'detected' ? styles.badgeZone : styles.badgeOn
          ]}>
            <Text style={[
              styles.topBadgeText,
              silenceState === 'inactive' ? { color: '#5F5E5A' } :
              silenceState === 'detected' ? { color: '#633806' } : { color: '#085041' }
            ]}>
              {silenceState === 'inactive' ? 'OFF' :
               silenceState === 'detected' ? 'Zone' : 'ON'}
            </Text>
          </View>
        </View>

        {/* Status card */}
        {renderStatusCard()}

        {/* Info cards */}
        <View style={styles.infoSection}>
          {renderInfoCards()}
        </View>

        {/* Actions */}
        <View style={styles.actionsSection}>
          {renderActions()}
        </View>

        {/* Bouton de test des états — à supprimer en production */}
        <TouchableOpacity style={styles.devBtn} onPress={cycleState}>
          <Text style={styles.devBtnText}>
            [DEV] État suivant : {silenceState}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8F7F4' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },

  // Top bar
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  topTitle: { fontSize: 24, fontWeight: '500', color: '#2C2C2A' },
  topBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  topBadgeText: { fontSize: 12, fontWeight: '500' },
  badgeOff: { backgroundColor: '#F1EFE8' },
  badgeZone: { backgroundColor: '#FAEEDA' },
  badgeOn: { backgroundColor: '#E1F5EE' },

  // Status card
  statusCard: { borderRadius: 16, padding: 16, alignItems: 'center', marginBottom: 12 },
  statusInactive: { backgroundColor: '#F1EFE8' },
  statusDetected: { backgroundColor: '#FAEEDA', borderWidth: 0.5, borderColor: '#FAC775' },
  statusActive: { backgroundColor: '#E1F5EE', borderWidth: 0.5, borderColor: '#9FE1CB' },
  statusIcon: { width: 40, height: 40, borderRadius: 20, marginBottom: 10 },
  statusTitle: { fontSize: 15, fontWeight: '500', marginBottom: 4 },
  statusSub: { fontSize: 13, textAlign: 'center' },

  // Info cards
  infoSection: { gap: 6, marginBottom: 12 },
  infoCard: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 12, borderWidth: 0.5, borderColor: '#E0DED6' },
  infoCardBle: { backgroundColor: '#FAEEDA', borderColor: '#FAC775' },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  infoLeft: { flex: 1 },
  infoTitle: { fontSize: 13, fontWeight: '500', color: '#2C2C2A', marginBottom: 2 },
  infoSub: { fontSize: 12, color: '#888780' },

  // Badges
  badgeGps: { backgroundColor: '#E1F5EE', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeGpsText: { fontSize: 10, fontWeight: '500', color: '#085041' },
  badgeBle: { backgroundColor: '#FAEEDA', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeBleText: { fontSize: 10, fontWeight: '500', color: '#633806' },

  // Buttons
  actionsSection: { gap: 8 },
  btnPrimary: { backgroundColor: '#1D9E75', borderRadius: 12, padding: 14, alignItems: 'center' },
  btnPrimaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '500' },
  btnSecondary: { backgroundColor: '#F8F7F4', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 0.5, borderColor: '#D3D1C7' },
  btnSecondaryText: { color: '#2C2C2A', fontSize: 15 },
  btnDanger: { backgroundColor: '#FDEDEC', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 0.5, borderColor: '#F7C1C1' },
  btnDangerText: { color: '#A32D2D', fontSize: 15, fontWeight: '500' },

  // Dev button
  devBtn: { marginTop: 24, padding: 10, backgroundColor: '#F1EFE8', borderRadius: 8, alignItems: 'center' },
  devBtnText: { fontSize: 11, color: '#888780' },
});