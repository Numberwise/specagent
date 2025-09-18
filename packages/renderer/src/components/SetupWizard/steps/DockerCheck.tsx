import React, { useState, useEffect } from 'react';
import styles from './Steps.module.css';

interface DockerCheckProps {
  onNext: () => void;
  onBack: () => void;
}

export const DockerCheck: React.FC<DockerCheckProps> = ({ onNext, onBack }) => {
  const [status, setStatus] = useState<{
    checking: boolean;
    dockerInstalled: boolean | null;
    dockerRunning: boolean | null;
    error: string | null;
  }>({
    checking: true,
    dockerInstalled: null,
    dockerRunning: null,
    error: null
  });

  useEffect(() => {
    checkDockerStatus();
  }, []);

  const checkDockerStatus = async () => {
    setStatus(prev => ({ ...prev, checking: true, error: null }));
    
    try {
      const state = await window.api.setup.checkState();
      setStatus({
        checking: false,
        dockerInstalled: state.dockerInstalled,
        dockerRunning: state.dockerRunning,
        error: null
      });
    } catch (error) {
      setStatus({
        checking: false,
        dockerInstalled: false,
        dockerRunning: false,
        error: 'Failed to check Docker status'
      });
    }
  };

  const handleInstallDocker = async () => {
    await window.api.setup.installDocker();
    // After user installs, they can click "Check Again"
  };

  const canProceed = status.dockerInstalled && status.dockerRunning;

  return (
    <div className={styles.stepContainer}>
      <div className={styles.stepContent}>
        <h2>Docker Setup</h2>
        
        <div className={styles.description}>
          <p>
            SpecAgent uses Docker to provide a consistent development environment 
            with all AI tools pre-configured.
          </p>
        </div>

        <div>
          {/* Docker Installation Check */}
          <div className={styles.statusCheck}>
            <div className={`${styles.statusIcon} ${
              status.checking ? styles.loading : 
              status.dockerInstalled ? styles.success : styles.error
            }`}>
              {status.checking ? (
                <span className={styles.spinner}></span>
              ) : status.dockerInstalled ? (
                '✓'
              ) : (
                '✗'
              )}
            </div>
            <div className={styles.statusText}>
              <strong>Docker Installation</strong>
              <span>
                {status.checking ? 'Checking...' : 
                 status.dockerInstalled ? 'Docker is installed' : 
                 'Docker is not installed'}
              </span>
            </div>
          </div>

          {/* Docker Running Check */}
          <div className={styles.statusCheck}>
            <div className={`${styles.statusIcon} ${
              status.checking ? styles.loading : 
              status.dockerRunning ? styles.success : styles.error
            }`}>
              {status.checking ? (
                <span className={styles.spinner}></span>
              ) : status.dockerRunning ? (
                '✓'
              ) : (
                '✗'
              )}
            </div>
            <div className={styles.statusText}>
              <strong>Docker Service</strong>
              <span>
                {status.checking ? 'Checking...' : 
                 status.dockerRunning ? 'Docker is running' : 
                 'Docker is not running'}
              </span>
            </div>
          </div>
        </div>

        {status.error && (
          <div className={styles.errorMessage}>
            {status.error}
          </div>
        )}

        {!status.checking && !status.dockerInstalled && (
          <div className={styles.featureList}>
            <h3>Install Docker Desktop</h3>
            <p>
              Docker Desktop is free for personal use and small businesses.
              Click below to download and install Docker Desktop for your platform.
            </p>
            <button 
              className={styles.primaryButton}
              onClick={handleInstallDocker}
            >
              Download Docker Desktop
            </button>
          </div>
        )}

        {!status.checking && status.dockerInstalled && !status.dockerRunning && (
          <div className={styles.featureList}>
            <h3>Start Docker Desktop</h3>
            <p>
              Docker is installed but not running. Please start Docker Desktop
              and click "Check Again" below.
            </p>
          </div>
        )}

        {canProceed && (
          <div className={styles.successMessage}>
            ✓ Docker is ready! You can proceed to the next step.
          </div>
        )}
      </div>
      
      <div className={styles.stepActions}>
        <button 
          className={styles.secondaryButton}
          onClick={onBack}
        >
          Back
        </button>
        {!canProceed ? (
          <button 
            className={styles.secondaryButton}
            onClick={checkDockerStatus}
            disabled={status.checking}
          >
            Check Again
          </button>
        ) : (
          <button 
            className={styles.primaryButton}
            onClick={onNext}
          >
            Continue
          </button>
        )}
      </div>
    </div>
  );
};