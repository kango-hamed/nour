import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { getDistanceKm, getMosquesNearby, Mosque } from './mosqueService';

export const GEOFENCING_TASK = 'MOSQUEE_GEOFENCING_TASK';
const DETECTION_RADIUS_KM = 0.1; // 100 mètres

// Définition de la tâche background
TaskManager.defineTask(GEOFENCING_TASK, async ({ data, error }: any) => {
  if (error) {
    console.error('Geofencing error:', error);
    return;
  }
  if (data) {
    const { locations } = data;
    const location = locations[0];
    if (location) {
      await checkMosquesNearby(
        location.coords.latitude,
        location.coords.longitude
      );
    }
  }
});

// Vérifie si une mosquée est proche
export const checkMosquesNearby = async (
  latitude: number,
  longitude: number
): Promise<Mosque | null> => {
  try {
    const nearby = await getMosquesNearby(latitude, longitude, DETECTION_RADIUS_KM);
    return nearby.length > 0 ? nearby[0] : null;
  } catch (error) {
    console.error('Erreur vérification mosquées:', error);
    return null;
  }
};

// Demande les permissions de localisation
export const requestLocationPermissions = async (): Promise<boolean> => {
  try {
    const { status: foregroundStatus } =
      await Location.requestForegroundPermissionsAsync();

    if (foregroundStatus !== 'granted') {
      console.log('Permission localisation avant-plan refusée');
      return false;
    }

    const { status: backgroundStatus } =
      await Location.requestBackgroundPermissionsAsync();

    if (backgroundStatus !== 'granted') {
      console.log('Permission localisation arrière-plan refusée');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Erreur permissions:', error);
    return false;
  }
};

// Démarre la surveillance GPS en arrière-plan
export const startLocationTracking = async (): Promise<boolean> => {
  try {
    const hasPermission = await requestLocationPermissions();
    if (!hasPermission) return false;

    const isTracking = await Location.hasStartedLocationUpdatesAsync(
      GEOFENCING_TASK
    ).catch(() => false);

    if (!isTracking) {
      await Location.startLocationUpdatesAsync(GEOFENCING_TASK, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 15000,      // toutes les 15 secondes
        distanceInterval: 20,     // ou tous les 20 mètres
        foregroundService: {
          notificationTitle: 'MosqueeSilence actif',
          notificationBody: 'Surveillance des mosquées en cours',
          notificationColor: '#1D9E75',
        },
        pausesUpdatesAutomatically: false,
        showsBackgroundLocationIndicator: true,
      });
    }

    return true;
  } catch (error) {
    console.error('Erreur démarrage tracking:', error);
    return false;
  }
};

// Arrête la surveillance GPS
export const stopLocationTracking = async (): Promise<void> => {
  try {
    const isTracking = await Location.hasStartedLocationUpdatesAsync(
      GEOFENCING_TASK
    ).catch(() => false);

    if (isTracking) {
      await Location.stopLocationUpdatesAsync(GEOFENCING_TASK);
    }
  } catch (error) {
    console.error('Erreur arrêt tracking:', error);
  }
};

// Obtenir la position actuelle une seule fois
export const getCurrentPosition = async (): Promise<Location.LocationObject | null> => {
  try {
    const hasPermission = await requestLocationPermissions();
    if (!hasPermission) return null;

    return await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
  } catch (error) {
    console.error('Erreur position actuelle:', error);
    return null;
  }
};