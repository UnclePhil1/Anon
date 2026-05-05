import React from 'react';
import { PayrollScreen } from '../src/screens/PayrollScreen';
import { RouteScaffold } from '../src/components/layout/RouteScaffold';

export default function PayrollRoute() {
  return (
    <RouteScaffold>
      <PayrollScreen />
    </RouteScaffold>
  );
}
