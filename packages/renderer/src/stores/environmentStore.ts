import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

interface RunningService {
  port: number;
  name: string;
  url: string;
}

interface EnvironmentState {
  // Environment status
  status: 'healthy' | 'warning' | 'error' | 'unknown';
  services: {
    docker: boolean;
    container: boolean;
    agentApi: boolean;
    ollama: boolean;
  };
  runningPorts: RunningService[];
  lastCheck: Date | null;
  
  // Actions
  checkHealth: () => Promise<void>;
  updateStatus: (status: Partial<EnvironmentState>) => void;
  startHealthMonitoring: () => void;
  stopHealthMonitoring: () => void;
}

// Health check interval (30 seconds)
const HEALTH_CHECK_INTERVAL = 30000;
// Port scan interval (10 seconds)
const PORT_SCAN_INTERVAL = 10000;

let healthCheckInterval: NodeJS.Timeout | null = null;
let portScanInterval: NodeJS.Timeout | null = null;

export const useEnvironmentStore = create<EnvironmentState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    status: 'unknown',
    services: {
      docker: false,
      container: false,
      agentApi: false,
      ollama: false
    },
    runningPorts: [],
    lastCheck: null,
    
    // Check environment health
    checkHealth: async () => {
      try {
        // Get full environment status from backend
        const envStatus = await window.api.environment.status();
        
        // Determine overall status
        let status: EnvironmentState['status'] = 'healthy';
        if (!envStatus.services.docker) {
          status = 'error';
        } else if (!envStatus.services.container || !envStatus.services.agentApi) {
          status = 'warning';
        } else if (envStatus.healthy) {
          status = 'healthy';
        }
        
        // Also scan for ports
        const ports = await window.api.environment.scanPorts();
        
        set({
          status,
          services: envStatus.services,
          runningPorts: ports,
          lastCheck: new Date()
        });
      } catch (error) {
        console.error('Failed to check environment health:', error);
        set({
          status: 'error',
          lastCheck: new Date()
        });
      }
    },
    
    // Update status manually
    updateStatus: (update) => set(update),
    
    // Start periodic health monitoring
    startHealthMonitoring: () => {
      // Initial check
      get().checkHealth();
      
      // Clear any existing intervals
      if (healthCheckInterval) {
        clearInterval(healthCheckInterval);
      }
      if (portScanInterval) {
        clearInterval(portScanInterval);
      }
      
      // Set up periodic health checks
      healthCheckInterval = setInterval(() => {
        get().checkHealth();
      }, HEALTH_CHECK_INTERVAL);
      
      // Set up more frequent port scans
      portScanInterval = setInterval(async () => {
        try {
          const ports = await window.api.environment.scanPorts();
          set({ runningPorts: ports });
        } catch (error) {
          console.error('Failed to scan ports:', error);
        }
      }, PORT_SCAN_INTERVAL);
      
      // Subscribe to real-time updates
      const unsubscribeHealth = window.api.environment.onHealthUpdate((status) => {
        set({
          status: status.healthy ? 'healthy' : 'error',
          services: status.services
        });
      });
      
      const unsubscribePorts = window.api.environment.onPortsUpdate((ports) => {
        set({ runningPorts: ports });
      });
      
      // Store unsubscribe functions (would need to add to state for proper cleanup)
      (window as any).__envUnsubscribe = { unsubscribeHealth, unsubscribePorts };
    },
    
    // Stop health monitoring
    stopHealthMonitoring: () => {
      if (healthCheckInterval) {
        clearInterval(healthCheckInterval);
        healthCheckInterval = null;
      }
      if (portScanInterval) {
        clearInterval(portScanInterval);
        portScanInterval = null;
      }
      
      // Unsubscribe from real-time updates
      const unsubscribe = (window as any).__envUnsubscribe;
      if (unsubscribe) {
        unsubscribe.unsubscribeHealth?.();
        unsubscribe.unsubscribePorts?.();
        delete (window as any).__envUnsubscribe;
      }
    }
  }))
);