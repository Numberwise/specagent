-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'todo',
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "impact" TEXT,
    "points" INTEGER NOT NULL DEFAULT 1,
    "ticketId" TEXT,
    "lane" TEXT,
    "week" INTEGER,
    "priorityOrder" INTEGER NOT NULL DEFAULT 999,
    "urgent" BOOLEAN NOT NULL DEFAULT false,
    "important" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "assignedAgentId" TEXT,
    "parentTaskId" TEXT,
    "aiGenerated" BOOLEAN NOT NULL DEFAULT false,
    "aiContext" TEXT,
    "executionLog" TEXT,
    "metadata" TEXT,
    CONSTRAINT "Task_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Task_assignedAgentId_fkey" FOREIGN KEY ("assignedAgentId") REFERENCES "Agent" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Task_parentTaskId_fkey" FOREIGN KEY ("parentTaskId") REFERENCES "Task" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TaskHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "taskId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "changes" TEXT NOT NULL,
    "userId" TEXT,
    "agentId" TEXT,
    CONSTRAINT "TaskHistory_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserPreferences" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "userId" TEXT NOT NULL,
    "activeView" TEXT NOT NULL DEFAULT 'timeline',
    "collapsedSections" TEXT NOT NULL DEFAULT '[]',
    "panelSizes" TEXT NOT NULL DEFAULT '{}',
    "taskFilters" TEXT NOT NULL DEFAULT '{}',
    "taskSorting" TEXT NOT NULL DEFAULT '{}',
    "hiddenLanes" TEXT NOT NULL DEFAULT '[]',
    "weekViewRange" INTEGER NOT NULL DEFAULT 4,
    "theme" TEXT NOT NULL DEFAULT 'light',
    "compactMode" BOOLEAN NOT NULL DEFAULT false,
    "showCompletedTasks" BOOLEAN NOT NULL DEFAULT true,
    "metadata" TEXT
);

-- CreateIndex
CREATE INDEX "Task_projectId_status_idx" ON "Task"("projectId", "status");

-- CreateIndex
CREATE INDEX "Task_projectId_type_idx" ON "Task"("projectId", "type");

-- CreateIndex
CREATE INDEX "Task_projectId_week_lane_idx" ON "Task"("projectId", "week", "lane");

-- CreateIndex
CREATE INDEX "Task_priorityOrder_idx" ON "Task"("priorityOrder");

-- CreateIndex
CREATE INDEX "TaskHistory_taskId_createdAt_idx" ON "TaskHistory"("taskId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserPreferences_userId_key" ON "UserPreferences"("userId");
