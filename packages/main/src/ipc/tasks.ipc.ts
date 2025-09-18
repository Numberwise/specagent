import { ipcMain } from 'electron';
import { z } from 'zod';
import { getDB } from '../services/db.js';
import { projectRegistry } from '../services/project-registry.js';

// Validation schemas
const TaskCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  type: z.enum(['feature', 'bug', 'refactor', 'ops', 'other']),
  priority: z.enum(['urgent', 'high', 'medium', 'low']).optional(),
  impact: z.string().optional(),
  points: z.number().int().positive().optional(),
  ticketId: z.string().optional(),
  lane: z.string().optional(),
  week: z.number().int().min(0).optional(),
  urgent: z.boolean().optional(),
  important: z.boolean().optional(),
  projectId: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

const TaskUpdateSchema = z.object({
  id: z.string(),
  data: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    type: z.enum(['feature', 'bug', 'refactor', 'ops', 'other']).optional(),
    status: z.enum(['todo', 'in_progress', 'completed', 'archived']).optional(),
    priority: z.enum(['urgent', 'high', 'medium', 'low']).optional(),
    impact: z.string().optional(),
    points: z.number().int().positive().optional(),
    ticketId: z.string().optional(),
    lane: z.string().optional(),
    week: z.number().int().min(0).nullable().optional(),
    priorityOrder: z.number().int().optional(),
    urgent: z.boolean().optional(),
    important: z.boolean().optional(),
    assignedAgentId: z.string().nullable().optional(),
    metadata: z.record(z.any()).optional()
  })
});

const TaskReorderSchema = z.object({
  taskId: z.string(),
  newOrder: z.number().int(),
  lane: z.string().optional(),
  week: z.number().int().optional()
});

const TaskListSchema = z.object({
  projectId: z.string().optional(),
  filters: z.object({
    type: z.array(z.string()).optional(),
    status: z.array(z.string()).optional(),
    priority: z.array(z.string()).optional(),
    lane: z.array(z.string()).optional(),
    week: z.number().int().optional(),
    urgent: z.boolean().optional(),
    important: z.boolean().optional(),
    assignedAgentId: z.string().nullable().optional()
  }).optional(),
  orderBy: z.object({
    field: z.enum(['createdAt', 'updatedAt', 'title', 'priority', 'priorityOrder', 'week']),
    direction: z.enum(['asc', 'desc'])
  }).optional(),
  limit: z.number().int().positive().optional(),
  offset: z.number().int().min(0).optional()
});

export function registerTasksIpc() {
  // Create a new task
  ipcMain.handle('tasks:create', async (event, args) => {
    const data = TaskCreateSchema.parse(args);
    const db = getDB();
    
    try {
      // Get current project if not specified
      const projectId = data.projectId || (await projectRegistry.getActiveProject())?.id;
      if (!projectId) {
        throw new Error('No active project');
      }
      
      // Create task with metadata as JSON string
      const task = await db.task.create({
        data: {
          title: data.title,
          description: data.description,
          type: data.type,
          priority: data.priority || 'medium',
          impact: data.impact,
          points: data.points || 1,
          ticketId: data.ticketId,
          lane: data.lane,
          week: data.week,
          urgent: data.urgent || false,
          important: data.important || false,
          projectId,
          metadata: data.metadata ? JSON.stringify(data.metadata) : null
        }
      });
      
      // Log the creation
      await db.taskHistory.create({
        data: {
          taskId: task.id,
          action: 'created',
          changes: JSON.stringify({ created: true })
        }
      });
      
      // Send update event
      event.sender.send('tasks:updated', { action: 'created', task });
      
      return task;
    } catch (error) {
      console.error('Create task error:', error);
      throw error;
    }
  });
  
  // Update a task
  ipcMain.handle('tasks:update', async (event, args) => {
    const { id, data } = TaskUpdateSchema.parse(args);
    const db = getDB();
    
    try {
      // Get current task for comparison
      const currentTask = await db.task.findUnique({ where: { id } });
      if (!currentTask) {
        throw new Error(`Task ${id} not found`);
      }
      
      // Track changes for history
      const changes: Record<string, any> = {};
      Object.entries(data).forEach(([key, value]) => {
        if ((currentTask as any)[key] !== value) {
          changes[key] = { 
            from: (currentTask as any)[key], 
            to: value 
          };
        }
      });
      
      // Update task with metadata as JSON string
      const updateData: any = { ...data };
      if (data.metadata) {
        updateData.metadata = JSON.stringify(data.metadata);
      }
      
      const task = await db.task.update({
        where: { id },
        data: updateData
      });
      
      // Log the update
      if (Object.keys(changes).length > 0) {
        await db.taskHistory.create({
          data: {
            taskId: task.id,
            action: 'updated',
            changes: JSON.stringify(changes)
          }
        });
      }
      
      // Send update event
      event.sender.send('tasks:updated', { action: 'updated', task });
      
      return task;
    } catch (error) {
      console.error('Update task error:', error);
      throw error;
    }
  });
  
  // Delete a task
  ipcMain.handle('tasks:delete', async (event, args) => {
    const { id } = z.object({ id: z.string() }).parse(args);
    const db = getDB();
    
    try {
      // Delete related history first
      await db.taskHistory.deleteMany({
        where: { taskId: id }
      });
      
      // Delete the task
      await db.task.delete({
        where: { id }
      });
      
      // Send update event
      event.sender.send('tasks:updated', { action: 'deleted', taskId: id });
      
      return { success: true };
    } catch (error) {
      console.error('Delete task error:', error);
      throw error;
    }
  });
  
  // List tasks with filters
  ipcMain.handle('tasks:list', async (event, args) => {
    const params = TaskListSchema.parse(args || {});
    const db = getDB();
    
    try {
      // Get current project if not specified
      const projectId = params.projectId || (await projectRegistry.getActiveProject())?.id;
      if (!projectId) {
        throw new Error('No active project');
      }
      
      // Build where clause
      const where: any = { projectId };
      
      if (params.filters) {
        if (params.filters.type?.length) {
          where.type = { in: params.filters.type };
        }
        if (params.filters.status?.length) {
          where.status = { in: params.filters.status };
        }
        if (params.filters.priority?.length) {
          where.priority = { in: params.filters.priority };
        }
        if (params.filters.lane?.length) {
          where.lane = { in: params.filters.lane };
        }
        if (params.filters.week !== undefined) {
          where.week = params.filters.week;
        }
        if (params.filters.urgent !== undefined) {
          where.urgent = params.filters.urgent;
        }
        if (params.filters.important !== undefined) {
          where.important = params.filters.important;
        }
        if (params.filters.assignedAgentId !== undefined) {
          where.assignedAgentId = params.filters.assignedAgentId;
        }
      }
      
      // Build order by
      const orderBy = params.orderBy 
        ? { [params.orderBy.field]: params.orderBy.direction }
        : { priorityOrder: 'asc' };
      
      // Query tasks
      const tasks = await db.task.findMany({
        where,
        orderBy,
        take: params.limit,
        skip: params.offset,
        include: {
          assignedAgent: true,
          subTasks: true
        }
      });
      
      // Parse metadata JSON
      return tasks.map(task => ({
        ...task,
        metadata: task.metadata ? JSON.parse(task.metadata) : null
      }));
    } catch (error) {
      console.error('List tasks error:', error);
      throw error;
    }
  });
  
  // Reorder tasks (for drag-and-drop)
  ipcMain.handle('tasks:reorder', async (event, args) => {
    const { taskId, newOrder, lane, week } = TaskReorderSchema.parse(args);
    const db = getDB();
    
    try {
      // Get the task
      const task = await db.task.findUnique({ where: { id: taskId } });
      if (!task) {
        throw new Error(`Task ${taskId} not found`);
      }
      
      // Update the task position
      const updateData: any = { priorityOrder: newOrder };
      if (lane !== undefined) updateData.lane = lane;
      if (week !== undefined) updateData.week = week;
      
      const updatedTask = await db.task.update({
        where: { id: taskId },
        data: updateData
      });
      
      // If we're moving within a lane/week, reorder other tasks
      if (task.lane === lane && task.week === week && task.priorityOrder !== newOrder) {
        // Shift other tasks
        if (newOrder < task.priorityOrder) {
          // Moving up - shift others down
          await db.task.updateMany({
            where: {
              projectId: task.projectId,
              lane,
              week,
              id: { not: taskId },
              priorityOrder: { gte: newOrder, lt: task.priorityOrder }
            },
            data: { priorityOrder: { increment: 1 } }
          });
        } else {
          // Moving down - shift others up
          await db.task.updateMany({
            where: {
              projectId: task.projectId,
              lane,
              week,
              id: { not: taskId },
              priorityOrder: { gt: task.priorityOrder, lte: newOrder }
            },
            data: { priorityOrder: { decrement: 1 } }
          });
        }
      }
      
      // Log the reorder
      await db.taskHistory.create({
        data: {
          taskId,
          action: 'moved',
          changes: JSON.stringify({
            priorityOrder: { from: task.priorityOrder, to: newOrder },
            lane: lane !== task.lane ? { from: task.lane, to: lane } : undefined,
            week: week !== task.week ? { from: task.week, to: week } : undefined
          })
        }
      });
      
      // Send update event
      event.sender.send('tasks:updated', { action: 'reordered', task: updatedTask });
      
      return updatedTask;
    } catch (error) {
      console.error('Reorder task error:', error);
      throw error;
    }
  });
  
  // Get task history
  ipcMain.handle('tasks:history', async (event, args) => {
    const { taskId } = z.object({ taskId: z.string() }).parse(args);
    const db = getDB();
    
    try {
      const history = await db.taskHistory.findMany({
        where: { taskId },
        orderBy: { createdAt: 'desc' }
      });
      
      // Parse changes JSON
      return history.map(entry => ({
        ...entry,
        changes: JSON.parse(entry.changes)
      }));
    } catch (error) {
      console.error('Get task history error:', error);
      throw error;
    }
  });
}