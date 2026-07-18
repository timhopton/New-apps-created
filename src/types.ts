export type AnalysisType = 'pros-cons' | 'comparison' | 'swot';

export interface ProConItem {
  title: string;
  description: string;
  impact: number; // 1 to 5
  category: string;
}

export interface ProsConsData {
  verdict: string;
  verdictScore: number; // 0 to 100
  summary: string;
  pros: ProConItem[];
  cons: ProConItem[];
  keyConsiderations: string[];
}

export interface ComparisonRating {
  option: string;
  score: number; // 1 to 10
  justification: string;
}

export interface ComparisonCriterion {
  name: string;
  description: string;
  ratings: ComparisonRating[];
}

export interface ComparisonData {
  options: string[];
  criteria: ComparisonCriterion[];
  recommendedOption: string;
  verdict: string;
  keyTradeoffs: string[];
}

export interface SwotItem {
  title: string;
  description: string;
  significance: 'High' | 'Medium' | 'Low' | string;
}

export interface SwotData {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
  actionableAdvice: {
    leverageStrengths: string;
    mitigateWeaknesses: string;
    capitalizeOpportunities: string;
    neutralizeThreats: string;
  };
  overallVerdict: string;
}

export interface Decision {
  id: string;
  title: string;
  context: string;
  type: AnalysisType;
  options?: string[]; // Used in 'comparison'
  createdAt: string;
  analysisResult?: {
    success: boolean;
    type: AnalysisType;
    data: ProsConsData | ComparisonData | SwotData;
  };
  userNotes?: string;
}
