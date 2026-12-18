import { NativeTabs } from 'expo-router/native-tabs';

import { Colors } from '@/constants/theme';

export default function TabsLayout() {
  return (
    <NativeTabs
      backgroundColor={Colors.surface}
      indicatorColor={Colors.line}
      iconColor={{ default: Colors.muted, selected: Colors.maroon }}
      labelStyle={{ default: { color: Colors.muted }, selected: { color: Colors.maroon } }}>
      <NativeTabs.Trigger name="input">
        <NativeTabs.Trigger.Label>Input</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="edit_note" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="leaderboard">
        <NativeTabs.Trigger.Label>Leaderboard</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="leaderboard" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Profil</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
