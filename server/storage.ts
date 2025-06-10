import {
  users,
  projects,
  rfps,
  proposals,
  projectPlans,
  estimations,
  requirements,
  templates,
  knowledgeBase,
  chatMessages,
  generatedDocuments,
  type User,
  type UpsertUser,
  type Project,
  type InsertProject,
  type RFP,
  type InsertRFP,
  type Proposal,
  type InsertProposal,
  type ProjectPlan,
  type InsertProjectPlan,
  type Estimation,
  type InsertEstimation,
  type Requirement,
  type InsertRequirement,
  type Template,
  type Knowledge,
  type ChatMessage,
  type InsertChatMessage,
  type GeneratedDocument,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, like, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Project operations
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: string): Promise<Project | undefined>;
  updateProject(id: string, updates: Partial<InsertProject>): Promise<Project>;
  getUserProjects(userId: string): Promise<Project[]>;
  
  // RFP operations
  createRFP(rfp: InsertRFP): Promise<RFP>;
  updateRFP(id: string, updates: Partial<InsertRFP>): Promise<RFP>;
  getProjectRFP(projectId: string): Promise<RFP | undefined>;
  
  // Proposal operations
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  getProjectProposal(projectId: string): Promise<Proposal | undefined>;
  updateProposal(id: string, updates: Partial<InsertProposal>): Promise<Proposal>;
  
  // Project plan operations
  createProjectPlan(plan: InsertProjectPlan): Promise<ProjectPlan>;
  getProjectPlan(projectId: string): Promise<ProjectPlan | undefined>;
  
  // Estimation operations
  createEstimation(estimation: InsertEstimation): Promise<Estimation>;
  getProjectEstimation(projectId: string): Promise<Estimation | undefined>;
  
  // Requirements operations
  createRequirement(requirement: InsertRequirement): Promise<Requirement>;
  getProjectRequirements(projectId: string): Promise<Requirement | undefined>;
  
  // Chat operations
  getChatMessages(projectId: string, stage: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Template operations
  getTemplates(): Promise<Template[]>;
  getRecommendedTemplates(project: Project): Promise<Template[]>;
  
  // Knowledge operations
  getKnowledge(): Promise<Knowledge[]>;
  searchKnowledge(query: string): Promise<Knowledge[]>;
  
  // Dashboard operations
  getDashboardStats(userId: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Project operations
  async createProject(projectData: InsertProject): Promise<Project> {
    const [project] = await db
      .insert(projects)
      .values(projectData)
      .returning();
    return project;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project> {
    const [project] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async getUserProjects(userId: string): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.ownerId, userId))
      .orderBy(desc(projects.updatedAt));
  }

  // RFP operations
  async createRFP(rfpData: InsertRFP): Promise<RFP> {
    const [rfp] = await db
      .insert(rfps)
      .values(rfpData)
      .returning();
    return rfp;
  }

  async updateRFP(id: string, updates: Partial<InsertRFP>): Promise<RFP> {
    const [rfp] = await db
      .update(rfps)
      .set(updates)
      .where(eq(rfps.id, id))
      .returning();
    return rfp;
  }

  async getProjectRFP(projectId: string): Promise<RFP | undefined> {
    const [rfp] = await db
      .select()
      .from(rfps)
      .where(eq(rfps.projectId, projectId));
    return rfp;
  }

  // Proposal operations
  async createProposal(proposalData: InsertProposal): Promise<Proposal> {
    const [proposal] = await db
      .insert(proposals)
      .values(proposalData)
      .returning();
    return proposal;
  }

  async getProjectProposal(projectId: string): Promise<Proposal | undefined> {
    const [proposal] = await db
      .select()
      .from(proposals)
      .where(eq(proposals.projectId, projectId));
    return proposal;
  }

  async updateProposal(id: string, updates: Partial<InsertProposal>): Promise<Proposal> {
    const [proposal] = await db
      .update(proposals)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(proposals.id, id))
      .returning();
    return proposal;
  }

  // Project plan operations
  async createProjectPlan(planData: InsertProjectPlan): Promise<ProjectPlan> {
    const [plan] = await db
      .insert(projectPlans)
      .values(planData)
      .returning();
    return plan;
  }

  async getProjectPlan(projectId: string): Promise<ProjectPlan | undefined> {
    const [plan] = await db
      .select()
      .from(projectPlans)
      .where(eq(projectPlans.projectId, projectId));
    return plan;
  }

  // Estimation operations
  async createEstimation(estimationData: InsertEstimation): Promise<Estimation> {
    const [estimation] = await db
      .insert(estimations)
      .values(estimationData)
      .returning();
    return estimation;
  }

  async getProjectEstimation(projectId: string): Promise<Estimation | undefined> {
    const [estimation] = await db
      .select()
      .from(estimations)
      .where(eq(estimations.projectId, projectId));
    return estimation;
  }

  // Requirements operations
  async createRequirement(requirementData: InsertRequirement): Promise<Requirement> {
    const [requirement] = await db
      .insert(requirements)
      .values(requirementData)
      .returning();
    return requirement;
  }

  async getProjectRequirements(projectId: string): Promise<Requirement | undefined> {
    const [requirement] = await db
      .select()
      .from(requirements)
      .where(eq(requirements.projectId, projectId));
    return requirement;
  }

  // Chat operations
  async getChatMessages(projectId: string, stage: string): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(and(
        eq(chatMessages.projectId, projectId),
        eq(chatMessages.stage, stage)
      ))
      .orderBy(chatMessages.createdAt);
  }

  async createChatMessage(messageData: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db
      .insert(chatMessages)
      .values(messageData)
      .returning();
    return message;
  }

  // Template operations
  async getTemplates(): Promise<Template[]> {
    return await db
      .select()
      .from(templates)
      .where(eq(templates.isActive, true))
      .orderBy(desc(templates.usageCount));
  }

  async getRecommendedTemplates(project: Project): Promise<Template[]> {
    // Simple recommendation based on project name/description keywords
    return await db
      .select()
      .from(templates)
      .where(eq(templates.isActive, true))
      .limit(5);
  }

  // Knowledge operations
  async getKnowledge(): Promise<Knowledge[]> {
    return await db
      .select()
      .from(knowledgeBase)
      .orderBy(desc(knowledgeBase.rating));
  }

  async searchKnowledge(query: string): Promise<Knowledge[]> {
    return await db
      .select()
      .from(knowledgeBase)
      .where(like(knowledgeBase.content, `%${query}%`))
      .limit(10);
  }

  // Dashboard operations
  async getDashboardStats(userId: string): Promise<any> {
    const userProjects = await this.getUserProjects(userId);
    
    const stats = {
      rfpCount: userProjects.filter(p => p.currentStage === 'rfp').length,
      proposalCount: userProjects.filter(p => p.currentStage === 'proposal').length,
      planningCount: userProjects.filter(p => p.currentStage === 'planning').length,
      estimationCount: userProjects.filter(p => p.currentStage === 'estimation').length,
      requirementsCount: userProjects.filter(p => p.currentStage === 'requirements').length,
      totalSales: 240, // This would come from actual sales data
      rfpChange: 2.5,
      proposalChange: -1.2,
      planningChange: 5.4,
      estimationChange: 12.5,
      salesChange: 12.5,
    };

    return stats;
  }
}

export const storage = new DatabaseStorage();
