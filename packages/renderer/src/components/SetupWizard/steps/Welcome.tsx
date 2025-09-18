import React from 'react';
import styles from './Steps.module.css';

interface WelcomeProps {
  onNext: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onNext }) => {
  return (
    <div className={styles.stepContainer}>
      <div className={styles.stepContent}>
        <h2>Welcome to SpecAgent</h2>
        
        <div className={styles.description}>
          <p>
            SpecAgent provides a powerful AI-powered development environment that runs in Docker containers.
            This setup wizard will help you get everything configured.
          </p>
          
          <div className={styles.featureList}>
            <h3>What we'll set up:</h3>
            <ul>
              <li>
                <strong>Docker Environment</strong> - A containerized development environment with all AI SDKs pre-installed
              </li>
              <li>
                <strong>AI Services</strong> - Configure API keys for Anthropic, OpenAI, and Google AI
              </li>
              <li>
                <strong>Workspace</strong> - Choose where your projects will be stored
              </li>
            </ul>
          </div>
          
          <div className={styles.timeEstimate}>
            <span>⏱️</span>
            <span>Estimated time: 5-10 minutes</span>
          </div>
        </div>
      </div>
      
      <div className={styles.stepActions}>
        <button 
          className={styles.primaryButton}
          onClick={onNext}
        >
          Get Started
        </button>
      </div>
    </div>
  );
};