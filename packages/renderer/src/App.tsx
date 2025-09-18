import { MantineProvider, Box } from '@mantine/core';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout2 as Layout } from './components/Layout2';
import { StoryDefinition } from './routes/StoryDefinition';
import { AgentCompetition } from './routes/AgentCompetition';
import { ImplementationReview } from './routes/ImplementationReview';
import { ProcessAudit } from './routes/ProcessAudit';
import { Alignment } from './routes/Alignment';
import { Health } from './routes/Health';
import { ProductStory } from './routes/ProductStory';
import { Flow } from './views/Flow';
import { BrowserMenu } from './components/BrowserMenu';
import { SelectedNodeProvider } from './contexts/SelectedNodeContext';
import { theme } from './theme';
import { SetupWizard } from './components/SetupWizard';
import { useEnvironmentStore } from './stores/environmentStore';
import { useState, useEffect } from 'react';

export function App() {
  // Check if we're in browser mode
  const isBrowser = !window.electron;
  const [showSetupWizard, setShowSetupWizard] = useState(false);
  const startHealthMonitoring = useEnvironmentStore(state => state.startHealthMonitoring);
  const stopHealthMonitoring = useEnvironmentStore(state => state.stopHealthMonitoring);
  
  useEffect(() => {
    // Listen for setup wizard trigger from main process
    if (window.api && window.api.onShowSetupWizard) {
      const unsubscribe = window.api.onShowSetupWizard(() => {
        setShowSetupWizard(true);
      });
      
      return unsubscribe;
    }
  }, []);
  
  useEffect(() => {
    // Start health monitoring when app loads (unless wizard is showing)
    if (!showSetupWizard && !isBrowser) {
      startHealthMonitoring();
    }
    
    return () => {
      stopHealthMonitoring();
    };
  }, [showSetupWizard, startHealthMonitoring, stopHealthMonitoring, isBrowser]);
  
  const handleWizardComplete = () => {
    setShowSetupWizard(false);
    // Start health monitoring after wizard completes
    startHealthMonitoring();
  };
  
  const handleWizardSkip = () => {
    setShowSetupWizard(false);
    // Start health monitoring even if wizard is skipped
    startHealthMonitoring();
  };
  
  return (
    <MantineProvider 
      theme={theme} 
      defaultColorScheme="light"
    >
      <SelectedNodeProvider>
        <>
          {showSetupWizard && !isBrowser && (
            <SetupWizard 
              onComplete={handleWizardComplete}
              onSkip={handleWizardSkip}
            />
          )}
          <BrowserMenu />
          <BrowserRouter>
            <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/alignment" />} />
              <Route path="/alignment" element={<Alignment />} />
              <Route path="/definition" element={<StoryDefinition />} />
              <Route path="/constraints" element={<StoryDefinition />} />
              <Route path="/validation" element={<StoryDefinition />} />
              <Route path="/health" element={<Health />} />
              <Route path="/bugs" element={<Health />} />
              <Route path="/refactors" element={<Health />} />
              <Route path="/performance" element={<Health />} />
              <Route path="/orchestration" element={<AgentCompetition />} />
              <Route path="/agents" element={<AgentCompetition />} />
              <Route path="/implementation" element={<ImplementationReview />} />
              <Route path="/review" element={<ProcessAudit />} />
              <Route path="/product/story" element={<ProductStory />} />
              {/* Flow routes */}
              <Route path="/flow" element={<Flow />} />
              <Route path="/flow/:view" element={<Flow />} />
              {/* Legacy routes */}
              <Route path="/story" element={<StoryDefinition />} />
              <Route path="/audit" element={<ProcessAudit />} />
            </Route>
            </Routes>
          </BrowserRouter>
        </>
      </SelectedNodeProvider>
    </MantineProvider>
  );
}