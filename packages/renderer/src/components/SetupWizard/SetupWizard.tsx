import React, { useState, useEffect } from 'react';
import styles from './SetupWizard.module.css';
import { Welcome } from './steps/Welcome';
import { DockerCheck } from './steps/DockerCheck';
import { EnvironmentSetup } from './steps/EnvironmentSetup';
import { ApiKeyConfig } from './steps/ApiKeyConfig';
import { WorkspaceSelect } from './steps/WorkspaceSelect';
import { Complete } from './steps/Complete';

interface SetupWizardProps {
  onComplete: () => void;
  onSkip: () => void;
}

export type WizardStep = 
  | 'welcome'
  | 'docker-check'
  | 'environment-setup'
  | 'api-keys'
  | 'workspace'
  | 'complete';

interface StepInfo {
  id: WizardStep;
  title: string;
  component: React.ComponentType<any>;
}

const steps: StepInfo[] = [
  { id: 'welcome', title: 'Welcome', component: Welcome },
  { id: 'docker-check', title: 'Docker Setup', component: DockerCheck },
  { id: 'environment-setup', title: 'Environment', component: EnvironmentSetup },
  { id: 'api-keys', title: 'API Keys', component: ApiKeyConfig },
  { id: 'workspace', title: 'Workspace', component: WorkspaceSelect },
  { id: 'complete', title: 'Complete', component: Complete }
];

export const SetupWizard: React.FC<SetupWizardProps> = ({ onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState<WizardStep>('welcome');
  const [completedSteps, setCompletedSteps] = useState<Set<WizardStep>>(new Set());
  const [wizardData, setWizardData] = useState<{
    workspace?: string;
    apiKeys?: {
      anthropic?: string;
      openai?: string;
      google?: string;
    };
  }>({});

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);
  const CurrentStepComponent = steps[currentStepIndex].component;

  const handleNext = () => {
    setCompletedSteps(prev => new Set([...prev, currentStep]));
    if (currentStepIndex < steps.length - 1) {
      setCurrentStep(steps[currentStepIndex + 1].id);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1].id);
    }
  };

  const handleStepComplete = (data?: any) => {
    if (data) {
      setWizardData(prev => ({ ...prev, ...data }));
    }
    handleNext();
  };

  const handleWizardComplete = async () => {
    try {
      await window.api.setup.completeSetup({
        workspace: wizardData.workspace || '',
        apiKeys: wizardData.apiKeys || {}
      });
      onComplete();
    } catch (error) {
      console.error('Failed to complete setup:', error);
    }
  };

  const handleSkipWizard = async () => {
    try {
      await window.api.setup.skipWizard();
      onSkip();
    } catch (error) {
      console.error('Failed to skip wizard:', error);
    }
  };

  return (
    <div className={styles.wizard}>
      <div className={styles.header}>
        <h1>SpecAgent Setup</h1>
        <button 
          className={styles.skipButton}
          onClick={handleSkipWizard}
        >
          Skip Setup
        </button>
      </div>

      <div className={styles.progress}>
        {steps.map((step, index) => (
          <div 
            key={step.id}
            className={`${styles.progressStep} ${
              index <= currentStepIndex ? styles.active : ''
            } ${completedSteps.has(step.id) ? styles.completed : ''}`}
          >
            <div className={styles.progressDot}>
              {completedSteps.has(step.id) ? '✓' : index + 1}
            </div>
            <span className={styles.progressLabel}>{step.title}</span>
          </div>
        ))}
      </div>

      <div className={styles.content}>
        <CurrentStepComponent
          onNext={handleStepComplete}
          onBack={handleBack}
          onComplete={handleWizardComplete}
          wizardData={wizardData}
        />
      </div>
    </div>
  );
};