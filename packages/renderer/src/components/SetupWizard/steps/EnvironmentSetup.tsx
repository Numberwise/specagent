import React, { useState } from 'react';
import styles from './Steps.module.css';

interface EnvironmentSetupProps {
  onNext: () => void;
  onBack: () => void;
}

export const EnvironmentSetup: React.FC<EnvironmentSetupProps> = ({ onNext, onBack }) => {
  const [status, setStatus] = useState<{
    installing: boolean;
    installed: boolean;
    error: string | null;
    progress: string;
  }>({
    installing: false,
    installed: false,
    error: null,
    progress: ''
  });

  const handleInstall = async () => {
    setStatus({
      installing: true,
      installed: false,
      error: null,
      progress: 'Starting installation...'
    });

    try {
      // Subscribe to installation progress
      const unsubscribe = window.api.onInstallProgress((progress) => {
        setStatus(prev => ({ ...prev, progress }));
      });

      await window.api.setup.installEnvironment();
      
      setStatus({
        installing: false,
        installed: true,
        error: null,
        progress: 'Installation complete!'
      });

      unsubscribe();
    } catch (error) {
      setStatus({
        installing: false,
        installed: false,
        error: error instanceof Error ? error.message : 'Installation failed',
        progress: ''
      });
    }
  };

  return (
    <div className={styles.stepContainer}>
      <div className={styles.stepContent}>
        <h2>Environment Setup</h2>
        
        <div className={styles.description}>
          <p>
            Now we'll install the SpecAgent Docker environment. This includes:
          </p>
        </div>

        <div className={styles.featureList}>
          <ul>
            <li>Pre-configured Docker container with all development tools</li>
            <li>AI SDKs: Anthropic, OpenAI, Google AI, and Ollama</li>
            <li>Languages: Node.js 18+, Python 3.11+, Go 1.21+, Rust</li>
            <li>Agent API server for AI communication</li>
            <li>Automatic port management for your projects</li>
          </ul>
        </div>

        {!status.installed && !status.installing && (
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <button 
              className={styles.primaryButton}
              onClick={handleInstall}
              style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}
            >
              Install Environment
            </button>
            <p className={styles.formHint} style={{ marginTop: '1rem' }}>
              This will download ~2GB and may take 5-10 minutes
            </p>
          </div>
        )}

        {status.installing && (
          <div className={styles.statusCheck}>
            <div className={`${styles.statusIcon} ${styles.loading}`}>
              <span className={styles.spinner}></span>
            </div>
            <div className={styles.statusText}>
              <strong>Installing Environment</strong>
              <span>{status.progress}</span>
            </div>
          </div>
        )}

        {status.installed && (
          <div className={styles.successMessage}>
            ✓ Environment installed successfully! The SpecAgent Docker container is ready.
          </div>
        )}

        {status.error && (
          <div className={styles.errorMessage}>
            {status.error}
            <br />
            <button 
              onClick={handleInstall}
              style={{ 
                marginTop: '0.5rem',
                background: 'transparent',
                border: '1px solid currentColor',
                padding: '0.25rem 0.5rem',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Try Again
            </button>
          </div>
        )}
      </div>
      
      <div className={styles.stepActions}>
        <button 
          className={styles.secondaryButton}
          onClick={onBack}
          disabled={status.installing}
        >
          Back
        </button>
        <button 
          className={styles.primaryButton}
          onClick={onNext}
          disabled={!status.installed || status.installing}
        >
          Continue
        </button>
      </div>
    </div>
  );
};