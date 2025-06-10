import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  boolean,
  decimal,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects table
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  clientName: varchar("client_name", { length: 255 }).notNull(),
  currentStage: varchar("current_stage", { length: 50 }).notNull().default("rfp"),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  priority: varchar("priority", { length: 20 }).default("normal"),
  budget: decimal("budget", { precision: 15, scale: 2 }),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  backlogProjectKey: varchar("backlog_project_key", { length: 50 }),
  ownerId: varchar("owner_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// RFP documents
export const rfps = pgTable("rfps", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  originalName: varchar("original_name", { length: 255 }).notNull(),
  fileSize: integer("file_size"),
  mimeType: varchar("mime_type", { length: 100 }),
  content: text("content"),
  extractedData: jsonb("extracted_data"),
  similarProjects: jsonb("similar_projects"),
  analysisStatus: varchar("analysis_status", { length: 50 }).default("pending"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Proposal documents and strategies
export const proposals = pgTable("proposals", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  templateId: uuid("template_id"),
  strategy: text("strategy"),
  technicalApproach: text("technical_approach"),
  architectureDesign: text("architecture_design"),
  competitiveAnalysis: text("competitive_analysis"),
  approvalStatus: varchar("approval_status", { length: 50 }).default("draft"),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Project plans and WBS
export const projectPlans = pgTable("project_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  wbs: jsonb("wbs"),
  milestones: jsonb("milestones"),
  resourcePlan: jsonb("resource_plan"),
  riskAnalysis: jsonb("risk_analysis"),
  schedule: jsonb("schedule"),
  approvalStatus: varchar("approval_status", { length: 50 }).default("draft"),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Estimations
export const estimations = pgTable("estimations", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  version: integer("version").notNull().default(1),
  totalCost: decimal("total_cost", { precision: 15, scale: 2 }),
  laborCost: decimal("labor_cost", { precision: 15, scale: 2 }),
  materialCost: decimal("material_cost", { precision: 15, scale: 2 }),
  breakdown: jsonb("breakdown"),
  assumptions: text("assumptions"),
  risks: jsonb("risks"),
  approvalStatus: varchar("approval_status", { length: 50 }).default("draft"),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Requirements definitions
export const requirements = pgTable("requirements", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  version: integer("version").notNull().default(1),
  functionalRequirements: jsonb("functional_requirements"),
  nonFunctionalRequirements: jsonb("non_functional_requirements"),
  businessRequirements: jsonb("business_requirements"),
  traceabilityMatrix: jsonb("traceability_matrix"),
  approvalStatus: varchar("approval_status", { length: 50 }).default("draft"),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Templates
export const templates = pgTable("templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  industry: varchar("industry", { length: 100 }),
  projectSize: varchar("project_size", { length: 50 }),
  technology: varchar("technology", { length: 100 }),
  content: jsonb("content"),
  usageCount: integer("usage_count").default(0),
  successRate: decimal("success_rate", { precision: 5, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Knowledge base
export const knowledgeBase = pgTable("knowledge_base", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"),
  category: varchar("category", { length: 100 }),
  tags: jsonb("tags"),
  relatedProjects: jsonb("related_projects"),
  rating: integer("rating").default(0),
  viewCount: integer("view_count").default(0),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Chat messages
export const chatMessages = pgTable("chat_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  stage: varchar("stage", { length: 50 }).notNull(),
  userId: varchar("user_id").references(() => users.id),
  message: text("message").notNull(),
  messageType: varchar("message_type", { length: 50 }).default("message"),
  isDecision: boolean("is_decision").default(false),
  attachments: jsonb("attachments"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Generated documents
export const generatedDocuments = pgTable("generated_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  documentType: varchar("document_type", { length: 100 }).notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  content: text("content"),
  metadata: jsonb("metadata"),
  generationStatus: varchar("generation_status", { length: 50 }).default("generating"),
  generatedBy: varchar("generated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Export types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertProject = typeof projects.$inferInsert;
export type Project = typeof projects.$inferSelect;

export type InsertRFP = typeof rfps.$inferInsert;
export type RFP = typeof rfps.$inferSelect;

export type InsertProposal = typeof proposals.$inferInsert;
export type Proposal = typeof proposals.$inferSelect;

export type InsertProjectPlan = typeof projectPlans.$inferInsert;
export type ProjectPlan = typeof projectPlans.$inferSelect;

export type InsertEstimation = typeof estimations.$inferInsert;
export type Estimation = typeof estimations.$inferSelect;

export type InsertRequirement = typeof requirements.$inferInsert;
export type Requirement = typeof requirements.$inferSelect;

export type InsertTemplate = typeof templates.$inferInsert;
export type Template = typeof templates.$inferSelect;

export type InsertKnowledge = typeof knowledgeBase.$inferInsert;
export type Knowledge = typeof knowledgeBase.$inferSelect;

export type InsertChatMessage = typeof chatMessages.$inferInsert;
export type ChatMessage = typeof chatMessages.$inferSelect;

export type InsertGeneratedDocument = typeof generatedDocuments.$inferInsert;
export type GeneratedDocument = typeof generatedDocuments.$inferSelect;

// Create insert schemas
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRFPSchema = createInsertSchema(rfps).omit({
  id: true,
  uploadedAt: true,
});

export const insertProposalSchema = createInsertSchema(proposals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectPlanSchema = createInsertSchema(projectPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEstimationSchema = createInsertSchema(estimations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRequirementSchema = createInsertSchema(requirements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertKnowledgeSchema = createInsertSchema(knowledgeBase).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertGeneratedDocumentSchema = createInsertSchema(generatedDocuments).omit({
  id: true,
  createdAt: true,
});
