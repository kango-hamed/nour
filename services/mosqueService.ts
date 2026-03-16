import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  serverTimestamp 
} from '@react-native-firebase/firestore';
import { COLLECTIONS } from '../config/firebase';

// Initialisation de l'instance Firestore
const db = getFirestore();

// Type Mosquée
export interface Mosque {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number;
  status: 'verified' | 'pending' | 'rejected';
  source: 'osm' | 'user' | 'admin';
  createdAt: any; // Firestore Timestamp
}

// 1. Récupérer toutes les mosquées vérifiées
export const getMosques = async (): Promise<Mosque[]> => {
  try {
    // On définit la collection
    const mosqueCol = collection(db, COLLECTIONS.MOSQUES);
    
    // On crée la requête avec les filtres
    const q = query(mosqueCol, where('status', '==', 'verified'));
    
    // On exécute la requête
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...(doc.data() as Omit<Mosque, 'id'>),
      createdAt: doc.data().createdAt?.toDate(), // Conversion du Timestamp en Date JS
    })) as Mosque[];
  } catch (error) {
    console.error('Erreur récupération mosquées:', error);
    return [];
  }
};

// 2. Récupérer les mosquées dans un rayon (Filtre côté client)
export const getMosquesNearby = async (
  latitude: number,
  longitude: number,
  radiusKm: number = 50
): Promise<Mosque[]> => {
  const mosques = await getMosques();

  return mosques.filter(mosque => {
    const distance = getDistanceKm(
      latitude, longitude,
      mosque.latitude, mosque.longitude
    );
    return distance <= radiusKm;
  });
};

// 3. Soumettre une nouvelle mosquée
export const submitMosque = async (
  mosqueData: Omit<Mosque, 'id' | 'status' | 'createdAt'>
): Promise<string> => {
  try {
    const mosqueCol = collection(db, COLLECTIONS.MOSQUES);
    
    // Utilisation de addDoc pour une création avec ID auto-généré
    const docRef = await addDoc(mosqueCol, {
      ...mosqueData,
      status: 'pending',
      createdAt: serverTimestamp(), // Utilisation de la fonction modulaire
    });
    
    return docRef.id;
  } catch (error) {
    console.error('Erreur lors de la soumission:', error);
    throw error;
  }
};

// --- Utilitaires de calcul (inchangés) ---

export const getDistanceKm = (
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg: number) => deg * (Math.PI / 180);