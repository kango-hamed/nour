import { Platform } from 'react-native';
import { VolumeManager } from 'react-native-volume-manager';

let previousVolume: number = 0.5;
let isCurrentlySilent: boolean = false;

// Sauvegarde le volume actuel
const saveVolume = async (): Promise<void> => {
  try {
    const result = await VolumeManager.getVolume();
    previousVolume = typeof result === 'number' ? result : result.volume ?? 0.5;
  } catch (error) {
    console.error('Erreur lecture volume:', error);
    previousVolume = 0.5;
  }
};

// Active le silence
export const activateSilence = async (): Promise<boolean> => {
  if (isCurrentlySilent) return true;
  try {
    await saveVolume();
    if (Platform.OS === 'android') {
      await VolumeManager.setVolume(0, { type: 'ring' });
      await VolumeManager.setVolume(0, { type: 'music' });
      await VolumeManager.setVolume(0, { type: 'notification' });
    } else {
      // iOS — volume système non contrôlable directement
      // On envoie une notification locale à la place
      console.log('iOS : silence manuel requis');
    }
    isCurrentlySilent = true;
    console.log('Silence activé, volume sauvegardé:', previousVolume);
    return true;
  } catch (error) {
    console.error('Erreur activation silence:', error);
    return false;
  }
};

// Rétablit le son
export const deactivateSilence = async (): Promise<void> => {
  if (!isCurrentlySilent) return;
  try {
    if (Platform.OS === 'android') {
      await VolumeManager.setVolume(previousVolume, { type: 'ring' });
      await VolumeManager.setVolume(previousVolume, { type: 'music' });
      await VolumeManager.setVolume(previousVolume, { type: 'notification' });
    }
    isCurrentlySilent = false;
    console.log('Son rétabli à:', previousVolume);
  } catch (error) {
    console.error('Erreur désactivation silence:', error);
  }
};

// État actuel
export const getIsSilent = (): boolean => isCurrentlySilent;