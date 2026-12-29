import { Image, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useActiveProfile } from '@/data/progressStore';
import { useI18n } from '@/i18n';
import { useTheme } from '@/ui/theme/theme';

import { UI_ART } from '@/ui/theme/art';
import { fontFor } from '@/ui/components/Text';

/** 3D picture; the open tab sits on a soft purple pill. */
function TabIcon({ art, focused, soft }: { art: number; focused: boolean; soft: string }) {
  return (
    <View style={{ width: 64, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? soft : 'transparent' }}>
      <Image source={art} style={{ width: 34, height: 34, opacity: focused ? 1 : 0.8 }} />
    </View>
  );
}
const icon = (art: number, soft: string) => function TabBarIcon({ focused }: { focused: boolean }) {
  return <TabIcon art={art} focused={focused} soft={soft} />;
};

export default function TabsLayout() {
  const { t: tr } = useI18n();
  const t = useTheme();
  const profile = useActiveProfile();
  // No login: the first launch simply asks for the child's name.
  if (!profile) return <Redirect href="/welcome" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.text,
        tabBarStyle: {
          backgroundColor: t.card, borderTopWidth: 0, height: 84, paddingTop: 8,
          borderTopLeftRadius: 29, borderTopRightRadius: 29,
          shadowColor: '#603820', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: -4 }, elevation: 8,
        },
        tabBarLabelStyle: { fontSize: 14, fontFamily: fontFor('800'), marginTop: 2 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: tr('tabs.home'), tabBarIcon: icon(UI_ART.home, t.brandSoft) }} />
      <Tabs.Screen name="stats" options={{ title: tr('tabs.stats'), tabBarIcon: icon(UI_ART.trophy, t.brandSoft) }} />
      <Tabs.Screen name="art" options={{ title: tr('tabs.art'), tabBarIcon: icon(UI_ART.palette, t.brandSoft) }} />
    </Tabs>
  );
}
