import React, { useState } from 'react';
import styles from './Steps.module.css';

interface ApiKeyConfigProps {
  onNext: (data: { apiKeys: ApiKeys }) => void;
  onBack: () => void;
  wizardData: any;
}

interface ApiKeys {
  anthropic?: string;
  openai?: string;
  google?: string;
}

export const ApiKeyConfig: React.FC<ApiKeyConfigProps> = ({ onNext, onBack, wizardData }) => {
  const [apiKeys, setApiKeys] = useState<ApiKeys>(wizardData.apiKeys || {});
  const [showKeys, setShowKeys] = useState({
    anthropic: false,
    openai: false,
    google: false
  });

  const handleKeyChange = (provider: keyof ApiKeys, value: string) => {
    setApiKeys(prev => ({ ...prev, [provider]: value }));
  };

  const toggleShowKey = (provider: keyof typeof showKeys) => {
    setShowKeys(prev => ({ ...prev, [provider]: !prev[provider] }));
  };

  const handleContinue = () => {
    onNext({ apiKeys });
  };

  const hasAtLeastOneKey = Object.values(apiKeys).some(key => key && key.trim());

  return (
    <div className={styles.stepContainer}>
      <div className={styles.stepContent}>
        <h2>Configure AI Services</h2>
        
        <div className={styles.description}>
          <p>
            Add your API keys for the AI services you want to use. 
            You can always add or change these later in settings.
          </p>
          <p className={styles.formHint}>
            At least one API key is recommended to use AI features.
          </p>
        </div>

        <div>
          {/* Anthropic */}
          <div className={styles.formGroup}>
            <label htmlFor="anthropic-key">Anthropic API Key (Claude)</label>
            <div style={{ position: 'relative' }}>
              <input
                id="anthropic-key"
                type={showKeys.anthropic ? 'text' : 'password'}
                value={apiKeys.anthropic || ''}
                onChange={(e) => handleKeyChange('anthropic', e.target.value)}
                placeholder="sk-ant-..."
              />
              <button
                type="button"
                onClick={() => toggleShowKey('anthropic')}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-text-secondary)'
                }}
              >
                {showKeys.anthropic ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <span className={styles.formHint}>
              <a href="https://console.anthropic.com/api-keys" target="_blank" rel="noopener noreferrer">
                Get API key from Anthropic Console →
              </a>
            </span>
          </div>

          {/* OpenAI */}
          <div className={styles.formGroup}>
            <label htmlFor="openai-key">OpenAI API Key (GPT-4)</label>
            <div style={{ position: 'relative' }}>
              <input
                id="openai-key"
                type={showKeys.openai ? 'text' : 'password'}
                value={apiKeys.openai || ''}
                onChange={(e) => handleKeyChange('openai', e.target.value)}
                placeholder="sk-..."
              />
              <button
                type="button"
                onClick={() => toggleShowKey('openai')}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-text-secondary)'
                }}
              >
                {showKeys.openai ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <span className={styles.formHint}>
              <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">
                Get API key from OpenAI Platform →
              </a>
            </span>
          </div>

          {/* Google */}
          <div className={styles.formGroup}>
            <label htmlFor="google-key">Google AI API Key (Gemini)</label>
            <div style={{ position: 'relative' }}>
              <input
                id="google-key"
                type={showKeys.google ? 'text' : 'password'}
                value={apiKeys.google || ''}
                onChange={(e) => handleKeyChange('google', e.target.value)}
                placeholder="AIza..."
              />
              <button
                type="button"
                onClick={() => toggleShowKey('google')}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-text-secondary)'
                }}
              >
                {showKeys.google ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <span className={styles.formHint}>
              <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer">
                Get API key from Google AI Studio →
              </a>
            </span>
          </div>
        </div>

        {!hasAtLeastOneKey && (
          <div style={{ 
            padding: '1rem',
            background: 'rgba(255, 193, 7, 0.1)',
            border: '1px solid rgba(255, 193, 7, 0.3)',
            borderRadius: '4px',
            fontSize: '0.875rem',
            color: 'var(--color-warning, #FFC107)'
          }}>
            ℹ️ You'll need at least one API key to use AI features. You can add them later in settings if you don't have them now.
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
        <button 
          className={styles.primaryButton}
          onClick={handleContinue}
        >
          {hasAtLeastOneKey ? 'Continue' : 'Skip for Now'}
        </button>
      </div>
    </div>
  );
};