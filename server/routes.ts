import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateDocument, analyzeRFP, generateProposal, generateProjectPlan, generateEstimation, generateRequirements, generateProposalSection } from "./openai";
import multer from "multer";
import { insertProjectSchema, insertRFPSchema, insertProposalSchema, insertProjectPlanSchema, insertEstimationSchema, insertRequirementSchema, insertChatMessageSchema } from "@shared/schema";
import { z } from "zod";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Project routes
  app.get('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projects = await storage.getUserProjects(userId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectData = insertProjectSchema.parse({
        ...req.body,
        ownerId: userId,
      });
      const project = await storage.createProject(projectData);
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.get('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.put('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const projectData = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(req.params.id, projectData);
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  // RFP routes - Completely rewritten for reliability
  app.post('/api/projects/:id/rfp', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      console.log("RFP upload started for project:", req.params.id);
      console.log("File received:", req.file ? "Yes" : "No");
      
      if (!req.file) {
        console.error("No file in request");
        return res.status(400).json({ message: "ファイルがアップロードされていません" });
      }

      console.log("File details:", {
        originalname: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      });

      // Simple data object without complex validation
      const simpleRFPData = {
        projectId: req.params.id,
        fileName: `rfp_${Date.now()}_${req.file.originalname}`,
        originalName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype || 'application/octet-stream',
        analysisStatus: 'pending'
      };

      console.log("Creating RFP with data:", simpleRFPData);

      // Check if RFP exists and either update or create
      const existingRFP = await storage.getProjectRFP(req.params.id);
      let rfp;
      
      if (existingRFP) {
        console.log("Updating existing RFP:", existingRFP.id);
        rfp = await storage.updateRFP(existingRFP.id, simpleRFPData);
      } else {
        console.log("Creating new RFP");
        rfp = await storage.createRFP(simpleRFPData);
      }

      console.log("RFP operation successful:", rfp.id);

      // Start analysis in background (non-blocking)
      setTimeout(() => {
        analyzeRFP(req.file.buffer, rfp.id).catch(err => {
          console.error("Background RFP analysis failed:", err);
        });
      }, 100);

      res.json({
        success: true,
        rfp: rfp,
        message: "RFPファイルのアップロードが完了しました"
      });

    } catch (error) {
      console.error("RFP upload failed with error:", error);
      
      res.status(500).json({ 
        message: "RFPアップロードに失敗しました",
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.get('/api/projects/:id/rfp', isAuthenticated, async (req: any, res) => {
    try {
      const rfp = await storage.getProjectRFP(req.params.id);
      res.json(rfp);
    } catch (error) {
      console.error("Error fetching RFP:", error);
      res.status(500).json({ message: "Failed to fetch RFP" });
    }
  });

  app.post('/api/projects/:id/rfp/analyze', isAuthenticated, async (req: any, res) => {
    try {
      const rfp = await storage.getProjectRFP(req.params.id);
      
      if (!rfp) {
        return res.status(404).json({ message: "RFP not found" });
      }

      // Trigger analysis with dummy buffer for now (since we already have the RFP stored)
      const dummyBuffer = Buffer.from("PDF analysis trigger");
      
      // Start analysis in background
      setTimeout(() => {
        analyzeRFP(dummyBuffer, rfp.id).catch(err => {
          console.error("Manual RFP analysis failed:", err);
        });
      }, 100);

      res.json({ 
        success: true,
        message: "RFP analysis started"
      });
    } catch (error) {
      console.error("Error starting RFP analysis:", error);
      res.status(500).json({ message: "Failed to start analysis" });
    }
  });

  // Proposal routes
  app.post('/api/projects/:id/proposal', isAuthenticated, async (req: any, res) => {
    try {
      const proposalData = insertProposalSchema.parse({
        ...req.body,
        projectId: req.params.id,
      });
      const proposal = await storage.createProposal(proposalData);
      res.json(proposal);
    } catch (error) {
      console.error("Error creating proposal:", error);
      res.status(500).json({ message: "Failed to create proposal" });
    }
  });

  app.get('/api/projects/:id/proposal', isAuthenticated, async (req: any, res) => {
    try {
      const proposal = await storage.getProjectProposal(req.params.id);
      res.json(proposal);
    } catch (error) {
      console.error("Error fetching proposal:", error);
      res.status(500).json({ message: "Failed to fetch proposal" });
    }
  });

  app.post('/api/projects/:id/proposal/generate', isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      const rfp = await storage.getProjectRFP(req.params.id);
      
      if (!project || !rfp) {
        return res.status(404).json({ message: "Project or RFP not found" });
      }

      const proposal = await generateProposal(project, rfp);
      const savedProposal = await storage.createProposal({
        projectId: req.params.id,
        ...proposal,
      });

      res.json(savedProposal);
    } catch (error) {
      console.error("Error generating proposal:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        message: errorMessage || "Failed to generate proposal",
        details: String(error)
      });
    }
  });

  // Proposal section generation endpoint
  app.post('/api/projects/:id/proposal/generate-section', isAuthenticated, async (req: any, res) => {
    try {
      const { section, context } = req.body;
      const project = await storage.getProject(req.params.id);
      const rfp = await storage.getProjectRFP(req.params.id);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      const content = await generateProposalSection(section, project, rfp, context);
      res.json({ content });
    } catch (error) {
      console.error("Error generating proposal section:", error);
      res.status(500).json({ message: "Failed to generate proposal section" });
    }
  });

  // Update proposal endpoint
  app.patch('/api/projects/:id/proposal', isAuthenticated, async (req: any, res) => {
    try {
      const existingProposal = await storage.getProjectProposal(req.params.id);
      
      if (existingProposal) {
        // Update existing proposal
        const updatedProposal = await storage.updateProposal(existingProposal.id, req.body);
        res.json(updatedProposal);
      } else {
        // Create new proposal
        const newProposal = await storage.createProposal({
          projectId: req.params.id,
          ...req.body,
        });
        res.json(newProposal);
      }
    } catch (error) {
      console.error("Error updating proposal:", error);
      res.status(500).json({ message: "Failed to update proposal" });
    }
  });

  // Document generation routes
  app.post('/api/projects/:id/documents/:documentType', isAuthenticated, async (req: any, res) => {
    try {
      const { id: projectId, documentType } = req.params;
      const project = await storage.getProject(projectId);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      let content = "";
      
      switch (documentType) {
        case 'proposal-summary':
          const proposal = await storage.getProjectProposal(projectId);
          if (!proposal) {
            return res.status(404).json({ message: "Proposal not found" });
          }
          content = await generateDocument('proposal-summary', { project, proposal });
          break;
          
        case 'technical-proposal':
          const techProposal = await storage.getProjectProposal(projectId);
          if (!techProposal) {
            return res.status(404).json({ message: "Proposal not found" });
          }
          content = await generateDocument('technical-proposal', { project, proposal: techProposal });
          break;
          
        case 'project-plan':
          const plan = await storage.getProjectPlan(projectId);
          if (!plan) {
            return res.status(404).json({ message: "Project plan not found" });
          }
          content = await generateDocument('project-plan', { project, plan });
          break;
          
        default:
          return res.status(400).json({ message: "Unknown document type" });
      }

      // Save generated document
      const documentData = {
        projectId,
        documentType,
        title: `${documentType} - ${project.name}`,
        content,
        generatedBy: req.user.claims.sub,
      };

      res.json({ 
        success: true, 
        message: "Document generated successfully",
        content,
        documentType 
      });
    } catch (error) {
      console.error(`Error generating ${req.params.documentType}:`, error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        message: errorMessage || "Failed to generate document",
        details: String(error)
      });
    }
  });

  // Project plan routes
  app.post('/api/projects/:id/plan', isAuthenticated, async (req: any, res) => {
    try {
      const planData = insertProjectPlanSchema.parse({
        ...req.body,
        projectId: req.params.id,
      });
      const plan = await storage.createProjectPlan(planData);
      res.json(plan);
    } catch (error) {
      console.error("Error creating project plan:", error);
      res.status(500).json({ message: "Failed to create project plan" });
    }
  });

  app.get('/api/projects/:id/plan', isAuthenticated, async (req: any, res) => {
    try {
      const plan = await storage.getProjectPlan(req.params.id);
      res.json(plan);
    } catch (error) {
      console.error("Error fetching project plan:", error);
      res.status(500).json({ message: "Failed to fetch project plan" });
    }
  });

  app.post('/api/projects/:id/plan/generate', isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      const proposal = await storage.getProjectProposal(req.params.id);
      
      if (!project || !proposal) {
        return res.status(404).json({ message: "Project or proposal not found" });
      }

      const plan = await generateProjectPlan(project, proposal);
      const savedPlan = await storage.createProjectPlan({
        projectId: req.params.id,
        ...plan,
      });

      res.json(savedPlan);
    } catch (error) {
      console.error("Error generating project plan:", error);
      res.status(500).json({ message: "Failed to generate project plan" });
    }
  });

  // Estimation routes
  app.post('/api/projects/:id/estimation', isAuthenticated, async (req: any, res) => {
    try {
      const estimationData = insertEstimationSchema.parse({
        ...req.body,
        projectId: req.params.id,
      });
      const estimation = await storage.createEstimation(estimationData);
      res.json(estimation);
    } catch (error) {
      console.error("Error creating estimation:", error);
      res.status(500).json({ message: "Failed to create estimation" });
    }
  });

  // Complete AI estimation workflow
  app.post('/api/projects/:id/estimation/calculate', isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      // Step 1: Check if proposal exists, if not generate it
      let proposal = await storage.getProjectProposal(req.params.id);
      if (!proposal) {
        const rfp = await storage.getProjectRFP(req.params.id);
        if (rfp) {
          const generatedProposal = await generateProposal(project, rfp);
          proposal = await storage.createProposal({
            projectId: req.params.id,
            ...generatedProposal,
          });
        }
      }

      // Step 2: Check if project plan exists, if not generate it
      let plan = await storage.getProjectPlan(req.params.id);
      if (!plan && proposal) {
        const generatedPlan = await generateProjectPlan(project, proposal);
        plan = await storage.createProjectPlan({
          projectId: req.params.id,
          ...generatedPlan,
        });
      }

      // Step 3: Generate estimation based on project plan
      if (!plan) {
        return res.status(400).json({ 
          message: "Cannot generate estimation without project plan. Please create a proposal first." 
        });
      }

      const estimation = await generateEstimation(project, plan);
      const savedEstimation = await storage.createEstimation({
        projectId: req.params.id,
        ...estimation,
      });

      res.json({
        estimation: savedEstimation,
        proposal,
        plan,
        message: "完全な見積もり計算が完了しました"
      });
    } catch (error) {
      console.error("Error in complete estimation workflow:", error);
      res.status(500).json({ 
        message: "見積もり計算に失敗しました",
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.get('/api/projects/:id/estimation', isAuthenticated, async (req: any, res) => {
    try {
      const estimation = await storage.getProjectEstimation(req.params.id);
      res.json(estimation);
    } catch (error) {
      console.error("Error fetching estimation:", error);
      res.status(500).json({ message: "Failed to fetch estimation" });
    }
  });

  app.post('/api/projects/:id/estimation/generate', isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      const plan = await storage.getProjectPlan(req.params.id);
      
      if (!project || !plan) {
        return res.status(404).json({ message: "Project or plan not found" });
      }

      const estimation = await generateEstimation(project, plan);
      const savedEstimation = await storage.createEstimation({
        projectId: req.params.id,
        ...estimation,
      });

      res.json(savedEstimation);
    } catch (error) {
      console.error("Error generating estimation:", error);
      res.status(500).json({ message: "Failed to generate estimation" });
    }
  });

  // Requirements routes
  app.post('/api/projects/:id/requirements', isAuthenticated, async (req: any, res) => {
    try {
      const requirementData = insertRequirementSchema.parse({
        ...req.body,
        projectId: req.params.id,
      });
      const requirement = await storage.createRequirement(requirementData);
      res.json(requirement);
    } catch (error) {
      console.error("Error creating requirements:", error);
      res.status(500).json({ message: "Failed to create requirements" });
    }
  });

  app.get('/api/projects/:id/requirements', isAuthenticated, async (req: any, res) => {
    try {
      const requirements = await storage.getProjectRequirements(req.params.id);
      res.json(requirements);
    } catch (error) {
      console.error("Error fetching requirements:", error);
      res.status(500).json({ message: "Failed to fetch requirements" });
    }
  });

  app.post('/api/projects/:id/requirements/generate', isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      const estimation = await storage.getProjectEstimation(req.params.id);
      
      if (!project || !estimation) {
        return res.status(404).json({ message: "Project or estimation not found" });
      }

      const requirements = await generateRequirements(project, estimation);
      const savedRequirements = await storage.createRequirement({
        projectId: req.params.id,
        ...requirements,
      });

      res.json(savedRequirements);
    } catch (error) {
      console.error("Error generating requirements:", error);
      res.status(500).json({ message: "Failed to generate requirements" });
    }
  });

  // Chat routes
  app.get('/api/projects/:id/chat/:stage', isAuthenticated, async (req: any, res) => {
    try {
      const messages = await storage.getChatMessages(req.params.id, req.params.stage);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.post('/api/projects/:id/chat/:stage', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messageData = insertChatMessageSchema.parse({
        ...req.body,
        projectId: req.params.id,
        stage: req.params.stage,
        userId,
      });
      const message = await storage.createChatMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error creating chat message:", error);
      res.status(500).json({ message: "Failed to create chat message" });
    }
  });

  // Template routes
  app.get('/api/templates', isAuthenticated, async (req: any, res) => {
    try {
      const templates = await storage.getTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  app.get('/api/templates/recommend/:projectId', isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.getProject(req.params.projectId);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      const recommendations = await storage.getRecommendedTemplates(project);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching template recommendations:", error);
      res.status(500).json({ message: "Failed to fetch template recommendations" });
    }
  });

  // Knowledge base routes
  app.get('/api/knowledge', isAuthenticated, async (req: any, res) => {
    try {
      const knowledge = await storage.getKnowledge();
      res.json(knowledge);
    } catch (error) {
      console.error("Error fetching knowledge:", error);
      res.status(500).json({ message: "Failed to fetch knowledge" });
    }
  });

  app.get('/api/knowledge/search', isAuthenticated, async (req: any, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Query parameter required" });
      }
      
      const results = await storage.searchKnowledge(query);
      res.json(results);
    } catch (error) {
      console.error("Error searching knowledge:", error);
      res.status(500).json({ message: "Failed to search knowledge" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
