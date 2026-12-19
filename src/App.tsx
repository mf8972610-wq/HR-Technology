/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HRApp } from './components/apps/HRApp';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  return (
    <div className="w-full h-screen overflow-hidden">
      <HRApp />
      <OfflineIndicator />
    </div>
  );
}
