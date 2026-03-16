import { getFirestore } from '@react-native-firebase/firestore';

/**
 * Instance Firestore exportée
 * Utilisation de getFirestore() au lieu de firestore() pour la compatibilité v22+
 */
export const db = getFirestore();

/**
 * Collections — noms centralisés pour éviter les fautes de frappe
 * L'utilisation de 'as const' permet de garder des types de chaînes stricts en TypeScript
 */
export const COLLECTIONS = {
  MOSQUES: 'mosques',
  USERS: 'users',
  ACTIVATIONS: 'activations',
  PENDING_MOSQUES: 'pendingMosques',
} as const;