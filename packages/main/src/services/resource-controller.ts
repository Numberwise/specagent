import { EventEmitter } from 'events';
import { projectRegistry } from './project-registry.js';
import { dockerService } from './docker.js';
import os from 'os';

export interface ResourcePolicy {
  maxActiveProjects: number;
  autoSleepAfterMs: number;
  archiveAfterMs: number;
  defaultMemoryLimit: string;
  defaultCpuLimit: string;
  sharedContainerMemory: string;
  sharedContainerCpu: string;
}

export interface ProjectResourceUsage {
  projectId: string;
  memoryUsage: number;
  memoryLimit: number;
  cpuPercent: number;
  diskUsage?: number;
}

export interface SystemResources {
  totalMemory: number;
  freeMemory: number;
  cpuCount: number;
  loadAverage: number[];
}

export class ResourceController extends EventEmitter {
  private static instance: ResourceController;
  private policy: ResourcePolicy;
  private monitorInterval: NodeJS.Timeout | null = null;
  private sleepTimers: Map<string, NodeJS.Timeout> = new Map();

  private constructor() {
    super();
    this.policy = this.getDefaultPolicy();
  }

  static getInstance(): ResourceController {
    if (!ResourceController.instance) {
      ResourceController.instance = new ResourceController();
    }
    return ResourceController.instance;
  }

  private getDefaultPolicy(): ResourcePolicy {
    return {
      maxActiveProjects: 3,
      autoSleepAfterMs: 30 * 60 * 1000, // 30 minutes
      archiveAfterMs: 30 * 24 * 60 * 60 * 1000, // 30 days
      defaultMemoryLimit: '2g',
      defaultCpuLimit: '1',
      sharedContainerMemory: '4g',
      sharedContainerCpu: '2'
    };
  }

  updatePolicy(updates: Partial<ResourcePolicy>): void {
    this.policy = { ...this.policy, ...updates };
    this.emit('policy:updated', this.policy);
  }

  getPolicy(): ResourcePolicy {
    return { ...this.policy };
  }

  async startMonitoring(intervalMs: number = 10000): Promise<void> {
    this.stopMonitoring();
    
    // Initial check
    await this.checkResources();
    
    // Set up periodic monitoring
    this.monitorInterval = setInterval(async () => {
      await this.checkResources();
    }, intervalMs);
  }

  stopMonitoring(): void {
    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }
  }

  private async checkResources(): Promise<void> {
    try {
      // Get system resources
      const systemResources = this.getSystemResources();
      
      // Get project resource usage
      const projectUsage = await this.getProjectResourceUsage();
      
      // Check for resource constraints
      await this.enforceResourceLimits(systemResources, projectUsage);
      
      // Update auto-sleep timers
      await this.updateSleepTimers();
      
      // Check for projects to archive
      await this.checkArchiveCandidates();
      
      this.emit('resources:checked', {
        system: systemResources,
        projects: projectUsage
      });
    } catch (error) {
      this.emit('resources:error', error);
    }
  }

  private getSystemResources(): SystemResources {
    return {
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      cpuCount: os.cpus().length,
      loadAverage: os.loadavg()
    };
  }

  private async getProjectResourceUsage(): Promise<ProjectResourceUsage[]> {
    const usage: ProjectResourceUsage[] = [];
    const resourceMap = await projectRegistry.getResourceUsage();
    
    for (const [id, data] of resourceMap) {
      if (data) {
        usage.push({
          projectId: id,
          memoryUsage: this.parseMemoryString(data.MemUsage),
          memoryLimit: this.parseMemoryString(data.MemLimit),
          cpuPercent: parseFloat(data.CPUPerc)
        });
      }
    }
    
    return usage;
  }

  private async enforceResourceLimits(
    system: SystemResources,
    projectUsage: ProjectResourceUsage[]
  ): Promise<void> {
    const memoryPressure = (system.totalMemory - system.freeMemory) / system.totalMemory;
    
    // If memory pressure is high (>90%), start sleeping projects
    if (memoryPressure > 0.9) {
      const activeProjects = await projectRegistry.listProjects('active');
      
      // Sort by last active time and sleep the least recently used
      const sortedProjects = activeProjects.sort((a, b) => 
        a.lastActive.getTime() - b.lastActive.getTime()
      );
      
      for (const project of sortedProjects) {
        if (memoryPressure < 0.8) break; // Stop when pressure is reduced
        
        await projectRegistry.sleepProject(project.id);
        this.emit('project:auto-slept', {
          projectId: project.id,
          reason: 'memory-pressure'
        });
        
        // Recalculate memory pressure
        const newSystem = this.getSystemResources();
        memoryPressure = (newSystem.totalMemory - newSystem.freeMemory) / newSystem.totalMemory;
      }
    }
    
    // Enforce max active projects
    const activeProjects = await projectRegistry.listProjects('active');
    if (activeProjects.length > this.policy.maxActiveProjects) {
      const toSleep = activeProjects
        .sort((a, b) => a.lastActive.getTime() - b.lastActive.getTime())
        .slice(0, activeProjects.length - this.policy.maxActiveProjects);
      
      for (const project of toSleep) {
        await projectRegistry.sleepProject(project.id);
        this.emit('project:auto-slept', {
          projectId: project.id,
          reason: 'max-projects-exceeded'
        });
      }
    }
  }

  private async updateSleepTimers(): Promise<void> {
    const activeProjects = await projectRegistry.listProjects('active');
    
    for (const project of activeProjects) {
      const timeSinceActive = Date.now() - project.lastActive.getTime();
      
      // Clear existing timer if any
      const existingTimer = this.sleepTimers.get(project.id);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }
      
      // Set new timer if needed
      if (timeSinceActive < this.policy.autoSleepAfterMs) {
        const remainingTime = this.policy.autoSleepAfterMs - timeSinceActive;
        
        const timer = setTimeout(async () => {
          await projectRegistry.sleepProject(project.id);
          this.emit('project:auto-slept', {
            projectId: project.id,
            reason: 'inactivity'
          });
          this.sleepTimers.delete(project.id);
        }, remainingTime);
        
        this.sleepTimers.set(project.id, timer);
      }
    }
    
    // Clean up timers for non-active projects
    for (const [projectId, timer] of this.sleepTimers) {
      if (!activeProjects.find(p => p.id === projectId)) {
        clearTimeout(timer);
        this.sleepTimers.delete(projectId);
      }
    }
  }

  private async checkArchiveCandidates(): Promise<void> {
    const sleepingProjects = await projectRegistry.listProjects('sleeping');
    
    for (const project of sleepingProjects) {
      const timeSinceSleep = Date.now() - project.lastActive.getTime();
      
      if (timeSinceSleep > this.policy.archiveAfterMs) {
        await projectRegistry.archiveProject(project.id);
        this.emit('project:auto-archived', {
          projectId: project.id,
          reason: 'long-term-inactivity'
        });
      }
    }
  }

  async requestResources(projectId: string, requested: {
    memory?: string;
    cpu?: string;
  }): Promise<boolean> {
    const system = this.getSystemResources();
    const requestedMemory = requested.memory ? 
      this.parseMemoryString(requested.memory) : 
      this.parseMemoryString(this.policy.defaultMemoryLimit);
    
    // Check if we have enough free memory
    if (requestedMemory > system.freeMemory * 0.8) {
      // Try to free up memory by sleeping inactive projects
      await this.freeMemoryForProject(requestedMemory);
      
      // Check again
      const newSystem = this.getSystemResources();
      if (requestedMemory > newSystem.freeMemory * 0.8) {
        return false; // Still not enough memory
      }
    }
    
    return true;
  }

  private async freeMemoryForProject(requiredMemory: number): Promise<void> {
    const activeProjects = await projectRegistry.listProjects('active');
    const currentProject = await projectRegistry.getActiveProject();
    
    // Sort by last active, excluding current project
    const candidates = activeProjects
      .filter(p => p.id !== currentProject?.id)
      .sort((a, b) => a.lastActive.getTime() - b.lastActive.getTime());
    
    let freedMemory = 0;
    for (const project of candidates) {
      if (freedMemory >= requiredMemory) break;
      
      // Estimate memory freed (simplified)
      const usage = await dockerService.getResourceUsage(project.id);
      if (usage) {
        const memUsage = this.parseMemoryString(usage.MemUsage);
        await projectRegistry.sleepProject(project.id);
        freedMemory += memUsage;
        
        this.emit('project:auto-slept', {
          projectId: project.id,
          reason: 'memory-requested'
        });
      }
    }
  }

  resetProjectTimer(projectId: string): void {
    const existingTimer = this.sleepTimers.get(projectId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      this.sleepTimers.delete(projectId);
    }
    
    // Set new timer
    const timer = setTimeout(async () => {
      await projectRegistry.sleepProject(projectId);
      this.emit('project:auto-slept', {
        projectId: projectId,
        reason: 'inactivity'
      });
      this.sleepTimers.delete(projectId);
    }, this.policy.autoSleepAfterMs);
    
    this.sleepTimers.set(projectId, timer);
  }

  private parseMemoryString(memStr: string): number {
    if (!memStr) return 0;
    
    const match = memStr.match(/^([\d.]+)([KMGT]?)i?B?$/i);
    if (!match) return 0;
    
    const value = parseFloat(match[1]);
    const unit = match[2].toUpperCase();
    
    const multipliers: Record<string, number> = {
      '': 1,
      'K': 1024,
      'M': 1024 * 1024,
      'G': 1024 * 1024 * 1024,
      'T': 1024 * 1024 * 1024 * 1024
    };
    
    return value * (multipliers[unit] || 1);
  }

  async getResourceReport(): Promise<{
    system: SystemResources;
    projects: ProjectResourceUsage[];
    policy: ResourcePolicy;
    recommendations: string[];
  }> {
    const system = this.getSystemResources();
    const projects = await this.getProjectResourceUsage();
    const recommendations: string[] = [];
    
    // Generate recommendations
    const memoryUsagePercent = (system.totalMemory - system.freeMemory) / system.totalMemory;
    if (memoryUsagePercent > 0.8) {
      recommendations.push('High memory usage detected. Consider sleeping inactive projects.');
    }
    
    const activeProjects = await projectRegistry.listProjects('active');
    if (activeProjects.length >= this.policy.maxActiveProjects) {
      recommendations.push(`Maximum active projects (${this.policy.maxActiveProjects}) reached.`);
    }
    
    const highLoadAvg = system.loadAverage[0] > system.cpuCount * 0.8;
    if (highLoadAvg) {
      recommendations.push('High CPU load detected. Consider reducing active workloads.');
    }
    
    return {
      system,
      projects,
      policy: this.policy,
      recommendations
    };
  }

  cleanup(): void {
    this.stopMonitoring();
    
    // Clear all sleep timers
    for (const timer of this.sleepTimers.values()) {
      clearTimeout(timer);
    }
    this.sleepTimers.clear();
    
    this.removeAllListeners();
  }
}

export const resourceController = ResourceController.getInstance();