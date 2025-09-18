import { app } from 'electron';
import path from 'path';
import fs from 'fs/promises';
import { environmentClient, SetupState } from './environment-client.js';

export interface SetupConfig {
  completedAt?: Date;
  workspace?: string;
  apiKeys?: {
    anthropic?: boolean;
    openai?: boolean;
    google?: boolean;
  };
  skipWizard?: boolean;
}

export class SetupWizardService {
  private static instance: SetupWizardService;
  private configPath: string;
  private config: SetupConfig | null = null;

  private constructor() {
    // Initialize path later when app is ready
    this.configPath = '';
  }

  static getInstance(): SetupWizardService {
    if (!SetupWizardService.instance) {
      SetupWizardService.instance = new SetupWizardService();
    }
    return SetupWizardService.instance;
  }

  async initialize(): Promise<void> {
    // Initialize the config path if not already set
    if (!this.configPath) {
      this.configPath = path.join(app.getPath('userData'), 'setup-config.json');
    }
    
    try {
      const configData = await fs.readFile(this.configPath, 'utf-8');
      this.config = JSON.parse(configData);
    } catch {
      // No config file yet, first run
      this.config = null;
    }
  }

  async shouldShowWizard(): Promise<boolean> {
    // If user has explicitly skipped wizard
    if (this.config?.skipWizard) {
      return false;
    }

    // If setup was completed
    if (this.config?.completedAt) {
      // Check if environment is still healthy
      const health = await environmentClient.checkHealth();
      if (health.healthy) {
        return false;
      }
      
      // Environment is not healthy, show wizard again
      return true;
    }

    // First run, check setup state
    const state = await environmentClient.checkSetupState();
    
    // Show wizard if any step is incomplete
    return !(state.dockerInstalled && 
             state.dockerRunning && 
             state.environmentInstalled &&
             state.apiKeysConfigured &&
             state.workspaceSelected);
  }

  async getSetupState(): Promise<SetupState> {
    return environmentClient.checkSetupState();
  }

  async completeSetup(config: {
    workspace: string;
    apiKeys: {
      anthropic?: string;
      openai?: string;
      google?: string;
    };
  }): Promise<void> {
    // Save API keys
    await environmentClient.saveApiKeys(config.apiKeys);
    
    // Save workspace
    await environmentClient.saveWorkspace(config.workspace);
    
    // Save setup config
    this.config = {
      completedAt: new Date(),
      workspace: config.workspace,
      apiKeys: {
        anthropic: !!config.apiKeys.anthropic,
        openai: !!config.apiKeys.openai,
        google: !!config.apiKeys.google
      }
    };
    
    await this.saveConfig();
  }

  async skipWizard(): Promise<void> {
    this.config = {
      ...this.config,
      skipWizard: true
    };
    
    await this.saveConfig();
  }

  async resetSetup(): Promise<void> {
    // Delete config file
    try {
      await fs.unlink(this.configPath);
    } catch {
      // File might not exist
    }
    
    this.config = null;
  }

  private async saveConfig(): Promise<void> {
    await fs.writeFile(
      this.configPath,
      JSON.stringify(this.config, null, 2)
    );
  }

  getConfig(): SetupConfig | null {
    return this.config;
  }

  isFirstRun(): boolean {
    return this.config === null;
  }
}

export const setupWizard = SetupWizardService.getInstance();