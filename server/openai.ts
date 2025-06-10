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

    // For now, we'll use a simple approach that avoids encoding issues
    // Convert buffer to string and clean it for database storage
    let content = "アップロードされたPDFファイルの解析を行います。";
    
    // Try to extract readable text from the buffer
    try {
      const bufferText = fileBuffer.toString('utf8', 0, Math.min(fileBuffer.length, 10000));
      // Clean the text to remove binary data and invalid characters
      const cleanText = bufferText
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '') // Remove control characters
        .replace(/[^\x20-\x7E\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, ' ') // Keep only printable ASCII and Japanese characters
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim();
      
      if (cleanText.length > 50) {
        content = cleanText;
      }
    } catch (e) {
      console.log("Text extraction failed, using default content");
    }
    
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
    
    // Clean content to ensure UTF-8 compatibility
    const cleanContent = content
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '') // Remove control characters
      .replace(/[\uFFFE\uFFFF]/g, '') // Remove invalid Unicode
      .substring(0, 50000);

    await storage.updateRFP(rfpId, {
      content: cleanContent,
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
          content: "You are an expert cost estimator for enterprise system projects. Generate detailed cost breakdowns based on project plans. Always provide numeric values as plain numbers without currency symbols or formatting."
        },
        {
          role: "user",
          content: `Generate a detailed cost estimation in JSON format with numeric values only (no currency symbols):
          {
            "totalCost": 50000000,
            "laborCost": 40000000, 
            "materialCost": 10000000,
            "breakdown": {
              "development": 25000000,
              "testing": 8000000,
              "deployment": 3000000,
              "projectManagement": 4000000,
              "licenses": 5000000,
              "infrastructure": 5000000
            },
            "assumptions": "Key assumptions for the estimation in Japanese",
            "risks": [
              {
                "factor": "risk factor in Japanese",
                "impact": "cost impact description in Japanese",
                "probability": "High/Medium/Low"
              }
            ]
          }
          
          Project: ${project.name}
          Budget Range: ${project.budget || "未設定"}
          WBS: ${JSON.stringify(plan.wbs || {})}
          Resource Plan: ${JSON.stringify(plan.resourcePlan || {})}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No response content from OpenAI");
    }

    const parsed = JSON.parse(content);
    
    // Ensure all cost values are numeric
    const sanitized = {
      ...parsed,
      totalCost: Number(parsed.totalCost) || 0,
      laborCost: Number(parsed.laborCost) || 0,
      materialCost: Number(parsed.materialCost) || 0,
      breakdown: {
        development: Number(parsed.breakdown?.development) || 0,
        testing: Number(parsed.breakdown?.testing) || 0,
        deployment: Number(parsed.breakdown?.deployment) || 0,
        projectManagement: Number(parsed.breakdown?.projectManagement) || 0,
        licenses: Number(parsed.breakdown?.licenses) || 0,
        infrastructure: Number(parsed.breakdown?.infrastructure) || 0,
      }
    };

    return sanitized;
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

export async function generateProposalSection(section: string, project: Project, rfp?: RFP, context?: string): Promise<string> {
  try {
    const sectionPrompts = {
      strategy: "提案戦略を作成してください。クライアントの課題を理解し、競合優位性を明確にし、価値提案を具体的に示してください。",
      technicalApproach: "技術アプローチを詳細に説明してください。使用技術、アーキテクチャ、開発手法、品質保証について具体的に記述してください。",
      architectureDesign: "システムアーキテクチャ設計を詳細に説明してください。システム構成、技術スタック、セキュリティ、スケーラビリティについて記述してください。",
      competitiveAnalysis: "競合分析を実施してください。競合他社との差別化ポイント、自社の強み、選ばれる理由を明確に示してください。"
    };

    const prompt = sectionPrompts[section as keyof typeof sectionPrompts] || "指定されたセクションの内容を生成してください。";

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "あなたはエンタープライズプロジェクトの提案書作成の専門家です。クライアントのニーズに基づいて、説得力のある提案内容を作成してください。"
        },
        {
          role: "user",
          content: `${prompt}

プロジェクト情報:
- プロジェクト名: ${project.name}
- クライアント: ${project.clientName}
- 説明: ${project.description}
- 予算: ${project.budget || "未設定"}

${rfp ? `RFP情報:
- 分析状況: ${rfp.analysisStatus}
- 抽出データ: ${JSON.stringify(rfp.extractedData || {}, null, 2)}` : ""}

${context ? `追加コンテキスト: ${context}` : ""}

日本語で専門的かつ説得力のある内容を作成してください。具体的で実践的な内容を含めてください。`
        }
      ],
    });

    return response.choices[0].message.content || "";
  } catch (error) {
    console.error("Error generating proposal section:", error);
    throw new Error("提案書セクションの生成に失敗しました");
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
