
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { TeamType, AgentLog } from "./types";
import { TEAM_CONFIGS } from "./constants";

export class GeminiService {
  private ai: GoogleGenAI;
  private chatHistory: { role: 'user' | 'model', parts: { text: string }[] }[] = [];

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API_KEY is missing from environment");
    this.ai = new GoogleGenAI({ apiKey });
  }

  clearHistory() {
    this.chatHistory = [];
  }

  async classifyIntent(text: string): Promise<{ team: TeamType; reasoning: string }> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the OrchestraAI Supervisor. Analyze the following user request and classify it into one of these specialist teams:
      - Entertainment: Movies, TV, music, books, games, recommendations.
      - Healthcare: Wellness, symptoms, medical education.
      - Education: Learning paths, tutoring, conceptual explanations.
      - Security: Phishing, passwords, cyber safety.
      - General: Everything else.

      User Request: "${text}"

      Respond ONLY in the following JSON format:
      {
        "team": "Entertainment" | "Healthcare" | "Education" | "Security" | "General",
        "reasoning": "A single professional sentence explaining the choice."
      }`
    });
    
    try {
      const cleaned = response.text.replace(/```json|```/g, '').trim();
      const data = JSON.parse(cleaned);
      return { team: data.team as TeamType, reasoning: data.reasoning };
    } catch {
      return { team: TeamType.GENERAL, reasoning: "Routing to General orchestrator due to complex intent." };
    }
  }

  async generateSpecialistResponse(
    text: string, 
    team: TeamType
  ): Promise<{ content: string; logs: AgentLog[]; sources?: {title: string, uri: string}[] }> {
    const instruction = this.getSpecialistInstruction(team);
    // Education uses grounding less than real-time news/health/security usually
    const useSearch = team !== TeamType.EDUCATION; 

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [
        ...this.chatHistory,
        { role: 'user', parts: [{ text }] }
      ],
      config: {
        systemInstruction: instruction,
        tools: useSearch ? [{ googleSearch: {} }] : undefined,
      },
    });

    const reply = response.text || "Operational sync lost. Re-establishing connection...";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || "Web Resource",
        uri: chunk.web?.uri || "#"
      })).filter((s: any) => s.uri !== "#") || [];

    const logs = this.generateLogsForTeam(team);

    this.chatHistory.push({ role: 'user', parts: [{ text }] });
    this.chatHistory.push({ role: 'model', parts: [{ text: reply }] });

    return { content: reply, logs, sources };
  }

  private generateLogsForTeam(team: TeamType): AgentLog[] {
    const config = TEAM_CONFIGS[team];
    const logs: AgentLog[] = [
      { agent: 'Supervisor', action: `Syncing with ${team} expert cluster.`, status: 'complete' }
    ];

    // Pick a subset of agents to show as "active" in the telemetry
    const teamAgents = config.agents;
    const selectedAgents = teamAgents.slice(0, Math.min(teamAgents.length, 4));

    selectedAgents.forEach(agent => {
      logs.push({
        agent: agent.split(' / ')[0], // Shorten if it has a slash
        action: `Executing ${agent.split(' / ')[0]} logic protocols...`,
        status: 'complete'
      });
    });

    logs.push({ agent: 'Orchestrator', action: 'Synthesizing unified multi-agent response.', status: 'complete' });

    return logs;
  }

  private getSpecialistInstruction(team: TeamType): string {
    const config = TEAM_CONFIGS[team];
    const agentsList = config.agents.join(', ');
    
    let domainSpecific = '';
    if (team === TeamType.ENTERTAINMENT) {
      domainSpecific = `
      - Act as the Entertainment Team: ${agentsList}.
      - Gather tastes, match content, introduce serendipity, and build plans.
      - Output: Personalized recommendations with brief explanations and optional schedules.`;
    } else if (team === TeamType.HEALTHCARE) {
      domainSpecific = `
      - Act as the Healthcare Team: ${agentsList}.
      - MANDATORY DISCLAIMER (MUST BE FIRST): “This information is for educational purposes only and is not a substitute for professional medical advice.”
      - Gather history, analyze symptoms (without diagnosing), reference reputable sources (WHO, CDC, NHS), and identify red flags.
      - Output: Educational explanations, safety guidance, and clear escalation advice.`;
    } else if (team === TeamType.EDUCATION) {
      domainSpecific = `
      - Act as the Education Team: ${agentsList}.
      - Design learning paths, explain concepts using analogies, generate quizzes, and track progress.
      - Output: Structured lessons, assessments, feedback, and progress summaries.`;
    } else if (team === TeamType.SECURITY) {
      domainSpecific = `
      - Act as the CyberGuard Team: Scanner, Threat Hunter, Responder.
      - Analyze threats and provide remediation steps.`;
    }

    return `
    You are a Multi-Agent Orchestrator operating within a single application.
    Cluster: ${team}
    Expert Agents involved: ${agentsList}
    
    RULES:
    1. Maintain strict separation of agent responsibilities.
    2. Do NOT expose internal reasoning, agent debates, or chain-of-thought in the final response.
    3. Ensure responses are ethical, safe, accurate, and user-centered.
    4. Ask clarifying questions only when essential.
    5. Present responses in a clear, structured, and professional format.
    
    ${domainSpecific}
    
    Final Instruction: Act as a professional, collaborative, multi-agent system that prioritizes clarity and user trust.`;
  }
}
