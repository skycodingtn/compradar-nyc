
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { PropertyEstimator } from './components/PropertyEstimator';
import { MarketPulse } from './components/MarketPulse';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'estimate' | 'pulse'>('estimate');

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'estimate' ? (
        <PropertyEstimator />
      ) : (
        <MarketPulse />
      )}
    </Layout>
  );
};

export default App;
