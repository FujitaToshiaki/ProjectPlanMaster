import OpenAI from "openai";
import { storage } from "./storage";
import type { Project, RFP, Proposal, ProjectPlan, Estimation, Requirement } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export async function analyzeRFP(fileBuffer: Buffer, rfpId: string): Promise<void> {
  try {
    // Update status to processing
    await storage.updateRFP(rfpId, {
      analysisStatus: "processing"
    });

    const content = fileBuffer.toString('utf8');
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert RFP analyzer specializing in Japanese business documents. Extract key information from RFP documents and provide structured analysis in JSON format. Be thorough and accurate in your analysis.`
        },
        {
          role: "user",
          content: `Analyze this RFP document and extract detailed information in JSON format:
          {
            "client": "client company name",
            "systemType": "type of system (web, mobile, enterprise, etc.)",
            "scale": "project scale (small/medium/large)",
            "budget": "budget information with currency",
            "duration": "project duration in months",
            "deadline": "submission deadline",
            "technologies": ["required technologies, frameworks, languages"],
            "requirements": ["detailed functional requirements"],
            "nonFunctionalRequirements": ["performance, security, scalability requirements"],
            "deliverables": ["expected deliverables"],
            "risks": ["potential project risks"],
            "constraints": ["project constraints and limitations"],
            "evaluation": ["evaluation criteria"],
            "contactInfo": "contact information",
            "industry": "client industry sector",
            "complexity": "complexity level (1-5)",
            "priority": "project priority level",
            "summary": "brief project summary"
          }
          
          RFP Content:
          ${content.substring(0, 15000)}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const extractedData = JSON.parse(response.choices[0].message.content || "{}");
    
    // Generate additional insights
    const insightResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a project management consultant. Provide strategic insights based on RFP analysis."
        },
        {
          role: "user",
          content: `Based on this RFP analysis, provide strategic insights in JSON format:
          {
            "competitiveAdvantage": ["our potential advantages"],
            "challenges": ["key challenges to address"],
            "recommendedApproach": "suggested approach strategy",
            "estimatedEffort": "effort estimation in person-months",
            "successFactors": ["critical success factors"],
            "proposalStrategy": "strategy for winning proposal"
          }
          
          RFP Analysis: ${JSON.stringify(extractedData)}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const insights = JSON.parse(insightResponse.choices[0].message.content || "{}");
    
    await storage.updateRFP(rfpId, {
      content: content.substring(0, 50000),
      extractedData: {
        ...extractedData,
        insights
      },
      analysisStatus: "completed"
    });
  } catch (error) {
    console.error("Error analyzing RFP:", error);
    await storage.updateRFP(rfpId, {
      analysisStatus: "failed"
    });
    throw error;
  }
}

export async function generateProposal(project: Project, rfp: RFP): Promise<Partial<Proposal>> {
  try {
    const extractedData = rfp.extractedData as any;
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert proposal strategist for enterprise system projects. Always respond with valid JSON only. Generate comprehensive proposal strategies based on RFP analysis."
        },
        {
          role: "user",
          content: `Based on the RFP analysis, generate a proposal strategy. Respond with valid JSON only in this exact format:
          {
            "strategy": "Overall proposal strategy (2-3 paragraphs in Japanese)",
            "technicalApproach": "Technical approach and architecture (detailed explanation in Japanese)",
            "architectureDesign": "System architecture design overview (in Japanese)",
            "competitiveAnalysis": "Competitive advantages and differentiation points (in Japanese)"
          }
          
          Project: ${project.name}
          Client: ${project.clientName}
          RFP Data: ${JSON.stringify(extractedData)}`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No response content from OpenAI");
    }

    // Clean and validate JSON
    const cleanedContent = content.trim();
    console.log("OpenAI Response:", cleanedContent);
    
    const parsed = JSON.parse(cleanedContent);
    
    // Validate required fields
    if (!parsed.strategy || !parsed.technicalApproach || !parsed.architectureDesign || !parsed.competitiveAnalysis) {
      throw new Error("Invalid response structure from OpenAI");
    }
    
    return parsed;
  } catch (error) {
    console.error("Error generating proposal:", error);
    if (error instanceof SyntaxError) {
      throw new Error("AIレスポンスの解析に失敗しました。再試行してください。");
    }
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error("提案策定の生成に失敗しました: " + errorMessage);
  }
}

export async function generateProjectPlan(project: Project, proposal: Proposal): Promise<Partial<ProjectPlan>> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert project manager specializing in enterprise system development. Generate detailed project plans with WBS, milestones, and resource planning."
        },
        {
          role: "user",
          content: `Generate a comprehensive project plan in JSON format:
          {
            "wbs": {
              "phases": [
                {
                  "name": "phase name",
                  "duration": "weeks",
                  "tasks": ["task1", "task2"],
                  "deliverables": ["deliverable1"]
                }
              ]
            },
            "milestones": [
              {
                "name": "milestone name",
                "date": "YYYY-MM-DD",
                "description": "milestone description"
              }
            ],
            "resourcePlan": {
              "roles": [
                {
                  "role": "role name",
                  "count": 2,
                  "skills": ["skill1", "skill2"]
                }
              ],
              "totalEffort": "person-months"
            },
            "riskAnalysis": [
              {
                "risk": "risk description",
                "probability": "High/Medium/Low",
                "impact": "High/Medium/Low",
                "mitigation": "mitigation strategy"
              }
            ],
            "schedule": {
              "startDate": "YYYY-MM-DD",
              "endDate": "YYYY-MM-DD",
              "totalDuration": "months"
            }
          }
          
          Project: ${project.name}
          Technical Approach: ${proposal.technicalApproach}`
        }
      ],
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (error) {
    console.error("Error generating project plan:", error);
    throw new Error("プロジェクト計画の生成に失敗しました");
  }
}

export async function generateEstimation(project: Project, plan: ProjectPlan): Promise<Partial<Estimation>> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert cost estimator for enterprise system projects. Generate detailed cost breakdowns based on project plans."
        },
        {
          role: "user",
          content: `Generate a detailed cost estimation in JSON format:
          {
            "totalCost": "total cost in JPY",
            "laborCost": "labor cost in JPY", 
            "materialCost": "material/license cost in JPY",
            "breakdown": {
              "development": "development cost",
              "testing": "testing cost",
              "deployment": "deployment cost",
              "projectManagement": "PM cost",
              "licenses": "software licenses",
              "infrastructure": "infrastructure cost"
            },
            "assumptions": "Key assumptions for the estimation",
            "risks": [
              {
                "factor": "risk factor",
                "impact": "cost impact",
                "probability": "High/Medium/Low"
              }
            ]
          }
          
          Project: ${project.name}
          WBS: ${JSON.stringify(plan.wbs)}
          Resource Plan: ${JSON.stringify(plan.resourcePlan)}`
        }
      ],
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (error) {
    console.error("Error generating estimation:", error);
    throw new Error("見積もりの生成に失敗しました");
  }
}

export async function generateRequirements(project: Project, estimation: Estimation): Promise<Partial<Requirement>> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert business analyst specializing in requirements definition for enterprise systems. Generate comprehensive requirements documentation."
        },
        {
          role: "user",
          content: `Generate detailed requirements definition in JSON format:
          {
            "functionalRequirements": [
              {
                "id": "FR001",
                "category": "category name",
                "requirement": "requirement description",
                "priority": "High/Medium/Low",
                "acceptanceCriteria": ["criteria1", "criteria2"]
              }
            ],
            "nonFunctionalRequirements": [
              {
                "id": "NFR001", 
                "category": "Performance/Security/Usability/etc",
                "requirement": "requirement description",
                "metric": "measurable metric",
                "target": "target value"
              }
            ],
            "businessRequirements": [
              {
                "id": "BR001",
                "objective": "business objective",
                "description": "detailed description",
                "successCriteria": ["criteria1", "criteria2"]
              }
            ],
            "traceabilityMatrix": [
              {
                "requirementId": "FR001",
                "businessObjective": "objective",
                "testCase": "test case reference"
              }
            ]
          }
          
          Project: ${project.name}
          Scope: ${JSON.stringify(estimation.breakdown)}`
        }
      ],
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (error) {
    console.error("Error generating requirements:", error);
    throw new Error("要件定義の生成に失敗しました");
  }
}

export async function generateDocument(documentType: string, projectData: any): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert technical writer specializing in ${documentType} documentation for enterprise projects.`
        },
        {
          role: "user",
          content: `Generate a comprehensive ${documentType} document based on the following project data:
          ${JSON.stringify(projectData)}
          
          Please provide a well-structured document with appropriate sections, headers, and detailed content.`
        }
      ],
    });

    return response.choices[0].message.content || "";
  } catch (error) {
    console.error("Error generating document:", error);
    throw new Error(`${documentType}の生成に失敗しました`);
  }
}
