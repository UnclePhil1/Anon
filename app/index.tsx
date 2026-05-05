import React from 'react';
import { useRouter } from 'expo-router';
import { HomeScreen } from '../src/screens/HomeScreen';
import { RouteScaffold } from '../src/components/layout/RouteScaffold';
import type { Screen } from '../src/types';

export default function HomeRoute() {
  const router = useRouter();

  const navigate = (screen: Screen) => {
    if (screen === 'home') router.push('/');
    if (screen === 'pay') router.push('/pay/create');
    if (screen === 'payroll') router.push('/payroll');
  };

  return (
    <RouteScaffold>
      <HomeScreen onNavigate={navigate} />
    </RouteScaffold>
  );
}
