import { ipcMain } from 'electron';
import { z } from 'zod';
import { getDB } from '../services/db.js';

// Default user ID for single-user mode
const DEFAULT_USER_ID = 'default-user';

// Validation schemas
const PreferencesUpdateSchema = z.object({
  activeView: z.enum(['timeline', 'kanban', 'eisenhower']).optional(),
  collapsedSections: z.array(z.string()).optional(),
  panelSizes: z.record(z.number()).optional(),
  taskFilters: z.record(z.any()).optional(),
  taskSorting: z.record(z.any()).optional(),
  hiddenLanes: z.array(z.string()).optional(),
  weekViewRange: z.number().int().positive().optional(),
  theme: z.enum(['light', 'dark', 'auto']).optional(),
  compactMode: z.boolean().optional(),
  showCompletedTasks: z.boolean().optional(),
  metadata: z.record(z.any()).optional()
});

export function registerPreferencesIpc() {
  // Load user preferences
  ipcMain.handle('preferences:load', async (event) => {
    const db = getDB();
    
    try {
      // Try to find existing preferences
      let preferences = await db.userPreferences.findUnique({
        where: { userId: DEFAULT_USER_ID }
      });
      
      // If not found, create default preferences
      if (!preferences) {
        preferences = await db.userPreferences.create({
          data: {
            userId: DEFAULT_USER_ID
          }
        });
      }
      
      // Parse JSON fields
      return {
        ...preferences,
        collapsedSections: JSON.parse(preferences.collapsedSections),
        panelSizes: JSON.parse(preferences.panelSizes),
        taskFilters: JSON.parse(preferences.taskFilters),
        taskSorting: JSON.parse(preferences.taskSorting),
        hiddenLanes: JSON.parse(preferences.hiddenLanes),
        metadata: preferences.metadata ? JSON.parse(preferences.metadata) : null
      };
    } catch (error) {
      console.error('Load preferences error:', error);
      throw error;
    }
  });
  
  // Save user preferences
  ipcMain.handle('preferences:save', async (event, args) => {
    const updates = PreferencesUpdateSchema.parse(args);
    const db = getDB();
    
    try {
      // Build update data with JSON stringified fields
      const updateData: any = {};
      
      if (updates.activeView !== undefined) {
        updateData.activeView = updates.activeView;
      }
      if (updates.collapsedSections !== undefined) {
        updateData.collapsedSections = JSON.stringify(updates.collapsedSections);
      }
      if (updates.panelSizes !== undefined) {
        updateData.panelSizes = JSON.stringify(updates.panelSizes);
      }
      if (updates.taskFilters !== undefined) {
        updateData.taskFilters = JSON.stringify(updates.taskFilters);
      }
      if (updates.taskSorting !== undefined) {
        updateData.taskSorting = JSON.stringify(updates.taskSorting);
      }
      if (updates.hiddenLanes !== undefined) {
        updateData.hiddenLanes = JSON.stringify(updates.hiddenLanes);
      }
      if (updates.weekViewRange !== undefined) {
        updateData.weekViewRange = updates.weekViewRange;
      }
      if (updates.theme !== undefined) {
        updateData.theme = updates.theme;
      }
      if (updates.compactMode !== undefined) {
        updateData.compactMode = updates.compactMode;
      }
      if (updates.showCompletedTasks !== undefined) {
        updateData.showCompletedTasks = updates.showCompletedTasks;
      }
      if (updates.metadata !== undefined) {
        updateData.metadata = JSON.stringify(updates.metadata);
      }
      
      // Update or create preferences
      const preferences = await db.userPreferences.upsert({
        where: { userId: DEFAULT_USER_ID },
        update: updateData,
        create: {
          userId: DEFAULT_USER_ID,
          ...updateData
        }
      });
      
      // Send update event
      event.sender.send('preferences:updated', preferences);
      
      // Parse JSON fields for return
      return {
        ...preferences,
        collapsedSections: JSON.parse(preferences.collapsedSections),
        panelSizes: JSON.parse(preferences.panelSizes),
        taskFilters: JSON.parse(preferences.taskFilters),
        taskSorting: JSON.parse(preferences.taskSorting),
        hiddenLanes: JSON.parse(preferences.hiddenLanes),
        metadata: preferences.metadata ? JSON.parse(preferences.metadata) : null
      };
    } catch (error) {
      console.error('Save preferences error:', error);
      throw error;
    }
  });
  
  // Reset preferences to defaults
  ipcMain.handle('preferences:reset', async (event) => {
    const db = getDB();
    
    try {
      // Delete existing preferences
      await db.userPreferences.deleteMany({
        where: { userId: DEFAULT_USER_ID }
      });
      
      // Create new default preferences
      const preferences = await db.userPreferences.create({
        data: {
          userId: DEFAULT_USER_ID
        }
      });
      
      // Send update event
      event.sender.send('preferences:updated', preferences);
      
      // Parse JSON fields for return
      return {
        ...preferences,
        collapsedSections: JSON.parse(preferences.collapsedSections),
        panelSizes: JSON.parse(preferences.panelSizes),
        taskFilters: JSON.parse(preferences.taskFilters),
        taskSorting: JSON.parse(preferences.taskSorting),
        hiddenLanes: JSON.parse(preferences.hiddenLanes),
        metadata: preferences.metadata ? JSON.parse(preferences.metadata) : null
      };
    } catch (error) {
      console.error('Reset preferences error:', error);
      throw error;
    }
  });
}