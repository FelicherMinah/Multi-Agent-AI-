
import { TeamType } from './types';

export const SYSTEM_INSTRUCTION = `
You are a highly professional Multi-Agent Orchestrator. You coordinate specialized expert sub-agents to deliver precise, structured, and authoritative responses.
Maintain strict role separation.
Do not expose internal reasoning or agent coordination steps.
Ensure all outputs are ethical, evidence-based, and user-centric.
Deliver information in a clear, professional, and accessible format.
`;

export interface TeamConfig {
  color: string;
  accent: string;
  glow: string;
  bg: string;
  border: string;
  icon: string;
  label: string;
  tagline: string;
  welcome: string;
  agents: string[];
}

export const TEAM_CONFIGS: Record<TeamType, TeamConfig> = {
  [TeamType.ENTERTAINMENT]: {
    color: 'text-orange-600',
    accent: '#ea580c',
    glow: 'shadow-orange-600/10',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    icon: 'fa-clapperboard',
    label: 'Entertainment Hub',
    tagline: 'Personalized Media Curation',
    welcome: 'Welcome to the Entertainment Hub. I am prepared to curate bespoke recommendations for cinema, literature, and music based on your unique profile.',
    agents: [
      'Audience Profiler',
      'Metadata Researcher',
      'Contextual Matcher',
      'Curation Specialist',
      'Experience Architect',
      'Optimization Engine'
    ]
  },
  [TeamType.HEALTHCARE]: {
    color: 'text-orange-700',
    accent: '#c2410c',
    glow: 'shadow-orange-700/10',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    icon: 'fa-heart-pulse',
    label: 'Health Advisory',
    tagline: 'Educational Wellness Resources',
    welcome: 'Access our Health Advisory portal for evidence-based educational insights. Note: This service is for informational purposes and does not constitute medical advice.',
    agents: [
      'Intake Coordinator',
      'Symptom Analyst',
      'Clinical Researcher',
      'Safety Overseer',
      'Wellness Educator',
      'Advisory Strategist'
    ]
  },
  [TeamType.EDUCATION]: {
    color: 'text-orange-600',
    accent: '#ea580c',
    glow: 'shadow-orange-600/10',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    icon: 'fa-graduation-cap',
    label: 'Academic Learning',
    tagline: 'Advanced Adaptive Tutoring',
    welcome: 'Welcome to the Academic Learning terminal. I am ready to facilitate your mastery of complex subjects through structured curricula and adaptive pedagogy.',
    agents: [
      'Curriculum Architect',
      'Instructional Designer',
      'Assessment Specialist',
      'Pedagogical Analyst',
      'Engagement Strategist',
      'Progress Auditor'
    ]
  },
  [TeamType.SECURITY]: {
    color: 'text-orange-800',
    accent: '#9a3412',
    glow: 'shadow-orange-800/10',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    icon: 'fa-shield-halved',
    label: 'Cyber Security',
    tagline: 'Threat Intelligence & Defense',
    welcome: 'Cyber Security protocols are active. I can assist with threat assessment, vulnerability analysis, and the implementation of security best practices.',
    agents: [
      'Vulnerability Scanner',
      'Threat Intelligence Analyst',
      'Incident Responder',
      'Security Compliance Expert'
    ]
  },
  [TeamType.GENERAL]: {
    color: 'text-slate-600',
    accent: '#475569',
    glow: 'shadow-slate-600/10',
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    icon: 'fa-house',
    label: 'Mainframe',
    tagline: 'Centralized Orchestration',
    welcome: 'Central Orchestration Mainframe active. Please select a specialized module from the primary navigation or enter a general inquiry to proceed.',
    agents: [
      'Request Router',
      'Intent Analyzer',
      'Context Synthesizer'
    ]
  }
};
