import React from 'react';
import styles from './Steps.module.css';

interface CompleteProps {
  onComplete: () => void;
  wizardData: any;
}

export const Complete: React.FC<CompleteProps> = ({ onComplete, wizardData }) => {
  const hasApiKeys = wizardData.apiKeys && Object.values(wizardData.apiKeys).some((key: any) => key);

  return (
    <div className={styles.stepContainer}>
      <div className={styles.stepContent}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            fontSize: '3rem', 
            marginBottom: '1rem',
            color: 'var(--color-success)'
          }}>
            ✓
          </div>
          <h2>Setup Complete!</h2>
        </div>
        
        <div className={styles.description}>
          <p>
            SpecAgent is now configured and ready to use. Your Docker environment 
            is running with all AI tools pre-installed.
          </p>
        </div>

        <div className={styles.featureList}>
          <h3>What's ready:</h3>
          <ul>
            <li>✓ Docker environment is running</li>
            <li>✓ AI SDKs are installed and configured</li>
            <li>✓ Workspace is set to: <code>{wizardData.workspace || '~/Projects'}</code></li>
            <li>{hasApiKeys ? '✓' : '○'} API keys configured {!hasApiKeys && '(add in settings)'}</li>
          </ul>
        </div>

        <div style={{ 
          background: 'var(--color-bg-secondary)',
          padding: '1.5rem',
          borderRadius: '8px',
          marginTop: '2rem'
        }}>
          <h3 style={{ marginTop: 0 }}>Quick Start Tips:</h3>
          <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
            <li>Create a new project or open an existing one</li>
            <li>Use the AI assistant to help write code</li>
            <li>Your dev servers will auto-forward to your browser</li>
            <li>Check the status bar to monitor your environment</li>
          </ul>
        </div>
      </div>
      
      <div className={styles.stepActions}>
        <div style={{ flex: 1 }}></div>
        <button 
          className={styles.primaryButton}
          onClick={onComplete}
          style={{ 
            fontSize: '1.125rem',
            padding: '0.875rem 2rem'
          }}
        >
          Start Using SpecAgent
        </button>
      </div>
    </div>
  );
};