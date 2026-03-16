import { Redirect } from 'expo-router';

import { useAppStore } from '@/src/store/useAppStore';

export default function IndexRoute() {
  const sessionUserId = useAppStore((state) => state.sessionUserId);

  return <Redirect href={sessionUserId ? '/(tabs)' : '/(auth)/sign-in'} />;
}
