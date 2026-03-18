import { Tabs } from 'expo-router';
import React from 'react';
import { HapticTab } from '@/components/haptic-tab';
import { View, StyleSheet } from 'react-native';

// Icônes SVG simples en remplacement d'IconSymbol
function HomeIcon({ color }: { color: string }) {
  return (
    <View style={[styles.icon, { backgroundColor: color === '#1D9E75' ? '#E1F5EE' : '#F1EFE8' }]}>
      <View style={[styles.iconInner, { backgroundColor: color }]} />
    </View>
  );
}

function MapIcon({ color }: { color: string }) {
  return (
    <View style={[styles.icon, { backgroundColor: color === '#1D9E75' ? '#E1F5EE' : '#F1EFE8' }]}>
      <View style={[styles.iconInner, { backgroundColor: color, borderRadius: 2 }]} />
    </View>
  );
}

function MosqueIcon({ color }: { color: string }) {
  return (
    <View style={[styles.icon, { backgroundColor: color === '#1D9E75' ? '#E1F5EE' : '#F1EFE8' }]}>
      <View style={[styles.iconInner, { backgroundColor: color, borderRadius: 6 }]} />
    </View>
  );
}

function SettingsIcon({ color }: { color: string }) {
  return (
    <View style={[styles.icon, { backgroundColor: color === '#1D9E75' ? '#E1F5EE' : '#F1EFE8' }]}>
      <View style={[styles.iconInner, { backgroundColor: color, borderRadius: 8 }]} />
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#1D9E75',
        tabBarInactiveTintColor: '#888780',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0.5,
          borderTopColor: '#E0DED6',
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}>

      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <HomeIcon color={color} />,
        }}
      />

      <Tabs.Screen
        name="carte"
        options={{
          title: 'Carte',
          tabBarIcon: ({ color }) => <MapIcon color={color} />,
        }}
      />

      <Tabs.Screen
        name="mosquees"
        options={{
          title: 'Mosquées',
          tabBarIcon: ({ color }) => <MosqueIcon color={color} />,
        }}
      />

      <Tabs.Screen
        name="reglages"
        options={{
          title: 'Réglages',
          tabBarIcon: ({ color }) => <SettingsIcon color={color} />,
        }}
      />

    </Tabs>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInner: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
});