import React, { useState } from 'react';
import styles from './Steps.module.css';

interface WorkspaceSelectProps {
  onNext: (data: { workspace: string }) => void;
  onBack: () => void;
  wizardData: any;
}

export const WorkspaceSelect: React.FC<WorkspaceSelectProps> = ({ onNext, onBack, wizardData }) => {
  const defaultWorkspace = wizardData.workspace || '~/Projects';
  const [workspace, setWorkspace] = useState(defaultWorkspace);
  const [customPath, setCustomPath] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const handleSelectDirectory = async () => {
    try {
      const result = await window.api.dialog.showOpenDialog({
        properties: ['openDirectory', 'createDirectory'],
        title: 'Select Workspace Directory'
      });
      
      if (!result.canceled && result.filePaths.length > 0) {
        setCustomPath(result.filePaths[0]);
        setWorkspace(result.filePaths[0]);
        setUseCustom(true);
      }
    } catch (error) {
      console.error('Failed to select directory:', error);
    }
  };

  const handleContinue = () => {
    onNext({ workspace: useCustom ? customPath : workspace });
  };

  return (
    <div className={styles.stepContainer}>
      <div className={styles.stepContent}>
        <h2>Choose Your Workspace</h2>
        
        <div className={styles.description}>
          <p>
            Select where your projects will be stored. This directory will be 
            accessible from within the Docker environment.
          </p>
        </div>

        <div>
          {/* Default Option */}
          <label style={{ display: 'block', marginBottom: '1rem' }}>
            <div 
              style={{
                padding: '1rem',
                border: `2px solid ${!useCustom ? 'var(--color-accent)' : 'var(--color-border)'}`,
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onClick={() => {
                setUseCustom(false);
                setWorkspace(defaultWorkspace);
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="radio"
                  checked={!useCustom}
                  onChange={() => {
                    setUseCustom(false);
                    setWorkspace(defaultWorkspace);
                  }}
                />
                <strong>Use default location</strong>
              </div>
              <div style={{ marginLeft: '1.5rem', marginTop: '0.5rem', color: 'var(--color-text-secondary)' }}>
                <code>{defaultWorkspace}</code>
                <br />
                <span style={{ fontSize: '0.875rem' }}>Recommended for most users</span>
              </div>
            </div>
          </label>

          {/* Custom Option */}
          <label style={{ display: 'block' }}>
            <div 
              style={{
                padding: '1rem',
                border: `2px solid ${useCustom ? 'var(--color-accent)' : 'var(--color-border)'}`,
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onClick={() => setUseCustom(true)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="radio"
                  checked={useCustom}
                  onChange={() => setUseCustom(true)}
                />
                <strong>Choose custom location</strong>
              </div>
              {useCustom && (
                <div style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="text"
                      value={customPath}
                      onChange={(e) => {
                        setCustomPath(e.target.value);
                        setWorkspace(e.target.value);
                      }}
                      placeholder="/path/to/your/projects"
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid var(--color-border)',
                        borderRadius: '4px',
                        background: 'var(--color-bg-primary)',
                        color: 'var(--color-text-primary)'
                      }}
                    />
                    <button
                      onClick={handleSelectDirectory}
                      className={styles.secondaryButton}
                      style={{ padding: '0.5rem 1rem' }}
                    >
                      Browse...
                    </button>
                  </div>
                </div>
              )}
            </div>
          </label>
        </div>

        <div className={styles.featureList}>
          <h3>What happens next:</h3>
          <ul>
            <li>Your workspace will be mounted in the Docker container</li>
            <li>All projects in this directory will be accessible</li>
            <li>You can change this location later in settings</li>
          </ul>
        </div>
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
          disabled={useCustom && !customPath}
        >
          Continue
        </button>
      </div>
    </div>
  );
};