import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, SafeAreaView, StatusBar, ActivityIndicator
} from 'react-native';
import MapLibreGL from '@maplibre/maplibre-react-native';
import { getCurrentPosition } from '../../services/localisationService';
import { getMosquesNearby, getDistanceKm, Mosque } from '../../services/mosqueService';

MapLibreGL.setAccessToken(null);

export default function CarteScreen() {
  const cameraRef = useRef<MapLibreGL.Camera>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [selectedMosque, setSelectedMosque] = useState<Mosque | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<0.5 | 1 | 5>(5);

  useEffect(() => {
    const init = async () => {
      try {
        const position = await getCurrentPosition();
        if (position) {
          const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setUserLocation(coords);
          const nearby = await getMosquesNearby(coords.latitude, coords.longitude, 50);
          setMosques(nearby);
        }
      } catch (e) {
        console.error('Erreur carte:', e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const filteredMosques = mosques.filter(m => {
    if (!userLocation) return true;
    return getDistanceKm(
      userLocation.latitude, userLocation.longitude,
      m.latitude, m.longitude
    ) <= filter;
  });

  const centerOnUser = () => {
    if (userLocation && cameraRef.current) {
      cameraRef.current.setCamera({
        centerCoordinate: [userLocation.longitude, userLocation.latitude],
        zoomLevel: 14,
        animationDuration: 500,
      });
    }
  };

  const formatDistance = (mosque: Mosque): string => {
    if (!userLocation) return '';
    const km = getDistanceKm(
      userLocation.latitude, userLocation.longitude,
      mosque.latitude, mosque.longitude
    );
    return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />

      {/* Top bar */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Carte</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Ajouter</Text>
        </TouchableOpacity>
      </View>

      {/* Filtres */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Rayon :</Text>
        {([0.5, 1, 5] as const).map(r => (
          <TouchableOpacity
            key={r}
            style={[styles.filterPill, filter === r && styles.filterPillActive]}
            onPress={() => setFilter(r)}
          >
            <Text style={[styles.filterPillText, filter === r && styles.filterPillTextActive]}>
              {r < 1 ? `${r * 1000}m` : `${r}km`}
            </Text>
          </TouchableOpacity>
        ))}
        <Text style={styles.filterCount}>
          {filteredMosques.length} résultat{filteredMosques.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Carte MapLibre */}
      <View style={styles.mapContainer}>
        {loading ? (
          <View style={styles.mapLoading}>
            <ActivityIndicator size="large" color="#1D9E75" />
            <Text style={styles.mapLoadingText}>Chargement de la carte...</Text>
          </View>
        ) : (
          <MapLibreGL.MapView
            style={styles.map}
            styleURL="https://tiles.openfreemap.org/styles/liberty"
            logoEnabled={false}
            attributionEnabled={true}
          >
            <MapLibreGL.Camera
              ref={cameraRef}
              zoomLevel={13}
              centerCoordinate={
                userLocation
                  ? [userLocation.longitude, userLocation.latitude]
                  : [-4.0082, 5.3569]
              }
            />

            {/* Position utilisateur */}
            {userLocation && (
              <MapLibreGL.UserLocation visible={true} />
            )}

            {/* Marqueurs mosquées */}
            {filteredMosques.map(mosque => (
              <MapLibreGL.PointAnnotation
                key={mosque.id}
                id={mosque.id}
                coordinate={[mosque.longitude, mosque.latitude]}
                onSelected={() => setSelectedMosque(mosque)}
              >
                <View style={[
                  styles.marker,
                  { backgroundColor: mosque.status === 'verified' ? '#1D9E75' : '#FAC775' }
                ]} />
              </MapLibreGL.PointAnnotation>
            ))}
          </MapLibreGL.MapView>
        )}

        {/* Bouton recentrer */}
        <TouchableOpacity style={styles.centerBtn} onPress={centerOnUser}>
          <Text style={styles.centerBtnText}>◎</Text>
        </TouchableOpacity>
      </View>

      {/* Fiche mosquée sélectionnée */}
      {selectedMosque && (
        <View style={styles.mosqueSheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View style={styles.sheetInfo}>
              <Text style={styles.sheetName}>{selectedMosque.name}</Text>
              <Text style={styles.sheetAddress}>{selectedMosque.address}</Text>
            </View>
            <TouchableOpacity onPress={() => setSelectedMosque(null)}>
              <Text style={styles.sheetClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.sheetBadges}>
            <View style={styles.badgeGreen}>
              <Text style={styles.badgeGreenText}>
                {selectedMosque.status === 'verified' ? 'Vérifiée' : 'En attente'}
              </Text>
            </View>
            <View style={styles.badgeGray}>
              <Text style={styles.badgeGrayText}>{formatDistance(selectedMosque)}</Text>
            </View>
          </View>
          <View style={styles.sheetActions}>
            <TouchableOpacity style={styles.sheetBtnPrimary}>
              <Text style={styles.sheetBtnPrimaryText}>Itinéraire</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sheetBtnSecondary}>
              <Text style={styles.sheetBtnSecondaryText}>Favori</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Liste mosquées */}
      {!selectedMosque && (
        <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
          {filteredMosques.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Aucune mosquée dans ce rayon</Text>
              <Text style={styles.emptySub}>Tu en connais une ? Ajoute-la !</Text>
              <TouchableOpacity style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>Ajouter une mosquée</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredMosques.map(mosque => (
              <TouchableOpacity
                key={mosque.id}
                style={styles.listItem}
                onPress={() => {
                  setSelectedMosque(mosque);
                  cameraRef.current?.setCamera({
                    centerCoordinate: [mosque.longitude, mosque.latitude],
                    zoomLevel: 15,
                    animationDuration: 500,
                  });
                }}
              >
                <View style={styles.listItemLeft}>
                  <Text style={styles.listItemName}>{mosque.name}</Text>
                  <Text style={styles.listItemSub}>{mosque.address}</Text>
                </View>
                <View style={styles.listItemRight}>
                  <View style={mosque.status === 'verified' ? styles.badgeGreen : styles.badgeAmber}>
                    <Text style={mosque.status === 'verified' ? styles.badgeGreenText : styles.badgeAmberText}>
                      {mosque.status === 'verified' ? 'Vérifiée' : 'En attente'}
                    </Text>
                  </View>
                  <Text style={styles.listItemDist}>{formatDistance(mosque)}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8F7F4' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  topTitle: { fontSize: 24, fontWeight: '500', color: '#2C2C2A' },
  addBtn: { backgroundColor: '#1D9E75', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  filterRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 8, gap: 6 },
  filterLabel: { fontSize: 13, color: '#888780' },
  filterPill: { backgroundColor: '#F1EFE8', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  filterPillActive: { backgroundColor: '#E1F5EE', borderWidth: 0.5, borderColor: '#5DCAA5' },
  filterPillText: { fontSize: 12, color: '#5F5E5A', fontWeight: '500' },
  filterPillTextActive: { color: '#085041' },
  filterCount: { marginLeft: 'auto', fontSize: 12, color: '#888780' },
  mapContainer: { height: 280, marginHorizontal: 16, borderRadius: 12, overflow: 'hidden', marginBottom: 8, position: 'relative' },
  map: { flex: 1 },
  mapLoading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EAF3DE', gap: 8 },
  mapLoadingText: { fontSize: 13, color: '#3B6D11' },
  centerBtn: { position: 'absolute', bottom: 10, right: 10, backgroundColor: '#fff', borderRadius: 20, width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 0.5, borderColor: '#D3D1C7' },
  centerBtnText: { fontSize: 18, color: '#1D9E75' },
  marker: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#fff' },
  mosqueSheet: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: '#E0DED6', marginHorizontal: 16, marginBottom: 8 },
  sheetHandle: { width: 28, height: 3, backgroundColor: '#D3D1C7', borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  sheetInfo: { flex: 1 },
  sheetName: { fontSize: 15, fontWeight: '500', color: '#2C2C2A', marginBottom: 2 },
  sheetAddress: { fontSize: 12, color: '#888780' },
  sheetClose: { fontSize: 16, color: '#888780', paddingLeft: 8 },
  sheetBadges: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  sheetActions: { flexDirection: 'row', gap: 8 },
  sheetBtnPrimary: { flex: 1, backgroundColor: '#1D9E75', borderRadius: 10, padding: 10, alignItems: 'center' },
  sheetBtnPrimaryText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  sheetBtnSecondary: { flex: 1, backgroundColor: '#F1EFE8', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 0.5, borderColor: '#D3D1C7' },
  sheetBtnSecondaryText: { color: '#2C2C2A', fontSize: 13 },
  list: { flex: 1, paddingHorizontal: 16 },
  listItem: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 0.5, borderColor: '#E0DED6' },
  listItemLeft: { flex: 1 },
  listItemName: { fontSize: 13, fontWeight: '500', color: '#2C2C2A', marginBottom: 2 },
  listItemSub: { fontSize: 11, color: '#888780' },
  listItemRight: { alignItems: 'flex-end', gap: 4 },
  listItemDist: { fontSize: 12, fontWeight: '500', color: '#1D9E75' },
  badgeGreen: { backgroundColor: '#E1F5EE', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeGreenText: { fontSize: 10, fontWeight: '500', color: '#085041' },
  badgeGray: { backgroundColor: '#F1EFE8', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeGrayText: { fontSize: 10, color: '#5F5E5A' },
  badgeAmber: { backgroundColor: '#FAEEDA', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeAmberText: { fontSize: 10, fontWeight: '500', color: '#633806' },
  emptyState: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyTitle: { fontSize: 14, fontWeight: '500', color: '#2C2C2A' },
  emptySub: { fontSize: 12, color: '#888780' },
  emptyBtn: { backgroundColor: '#1D9E75', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8, marginTop: 8 },
  emptyBtnText: { color: '#fff', fontSize: 13, fontWeight: '500' },
});