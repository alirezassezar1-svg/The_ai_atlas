export type Language = 'en' | 'fa';
export type ThemeMode = 'dark' | 'light';
export type LearningDepth = 'beginner' | 'intermediate' | 'advanced';

export type VerificationStatus =
  | 'Verified'
  | 'Partially Verified'
  | 'Unverified'
  | 'Disputed'
  | 'Outdated';

export type RecordType =
  | 'model'
  | 'family'
  | 'algorithm'
  | 'researcher'
  | 'paper'
  | 'institution'
  | 'dataset'
  | 'benchmark'
  | 'math_concept'
  | 'hardware'
  | 'application'
  | 'research_problem'
  | 'engineering_issue'
  | 'timeline_event'
  | 'research_gap'
  | 'glossary_term';

export type RelationType =
  | 'Invented By'
  | 'Introduced In'
  | 'Improved By'
  | 'Derived From'
  | 'Based On'
  | 'Uses'
  | 'Compared With'
  | 'Competes With'
  | 'Replaced By'
  | 'Related To'
  | 'Evaluated On'
  | 'Implemented In'
  | 'Cited By'
  | 'Extends'
  | 'Depends On';

export interface BilingualText {
  en: string;
  fa: string;
}

export interface SourceCitation {
  title: string;
  url: string;
  doi?: string;
  retrieved_at: string;
  source_type: 'paper' | 'api' | 'code' | 'institution' | 'reference';
}

export interface AtlasBaseRecord {
  id: string;
  type: RecordType;
  canonical_name: string;
  aliases: string[];
  name_fa: string;
  name_en: string;
  description_fa: string;
  description_en: string;
  parent_ids: string[];
  related_ids: string[];
  creators: string[];
  researchers: string[];
  papers: string[];
  algorithms: string[];
  equations: string[];
  applications: string[];
  limitations: string[];
  datasets: string[];
  benchmarks: string[];
  implementations: string[];
  sources: SourceCitation[];
  verification_status: VerificationStatus;
  confidence: number; // 0 to 1
  created_at: string;
  updated_at: string;
  version: string;
}

export interface FamilyRecord extends AtlasBaseRecord {
  type: 'family';
  indexNumber: number;
  domainCluster:
    | 'foundations'
    | 'learning_paradigms'
    | 'neural_architectures'
    | 'generative_language'
    | 'multimodal_perception'
    | 'reasoning_symbolic_cognitive'
    | 'probabilistic_causal'
    | 'agents_optimization'
    | 'scientific_physical'
    | 'safety_trust_neuro';
  subfamilies: BilingualText[];
  colorHex: string;
}

export interface ArchNode {
  id: string;
  label_en: string;
  label_fa: string;
  stage: 'input' | 'processing' | 'attention' | 'memory' | 'output';
  x: number;
  y: number;
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ComparisonMetrics {
  accuracy: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  precision: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  recall: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  f1: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  calibration: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  robustness: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  generalization: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  latency: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  throughput: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  memoryConsumption: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  parameterCount: { label: string; normalizedScore: number; status: 'Verified' | 'Estimated' | 'Unknown' };
  trainingCost: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  inferenceCost: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  dataEfficiency: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  interpretability: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  energyEfficiency: { value: number; status: 'Verified' | 'Estimated' | 'Unknown'; note: string };
  protocolCaveat: BilingualText;
}

export interface ModelRecord extends AtlasBaseRecord {
  type: 'model';
  acronym: string;
  first_publication_year: number;
  research_domain: BilingualText;
  family_id: string;
  subfamily: BilingualText;
  sections: {
    definition: {
      formal: BilingualText;
      intuitive: BilingualText;
      mathematical: BilingualText;
      historical_context: BilingualText;
      main_contribution: BilingualText;
    };
    creators_detail: {
      original_authors: string[];
      inventors: string[];
      research_groups: string[];
      universities: string[];
      laboratories: string[];
      important_contributors: string[];
    };
    literature_detail: {
      original_paper_id: string;
      foundational_papers: string[];
      important_extensions: string[];
      recent_research: string[];
      review_papers: string[];
      surveys: string[];
      benchmarks_detail: string[];
      open_problems: BilingualText[];
    };
    algorithms_detail: {
      core: string[];
      training: string[];
      optimization: string[];
      inference: string[];
      approximation: string[];
      search: string[];
      numerical: string[];
    };
    mathematics_detail: {
      equations: { title: BilingualText; latex: string; explanation: BilingualText }[];
      assumptions: BilingualText[];
      objective_function: BilingualText;
      loss_function: BilingualText;
      probability_distributions: BilingualText;
      gradient_computation: BilingualText;
      computational_complexity: BilingualText;
    };
    architecture_detail: {
      input: BilingualText;
      processing_layers: BilingualText;
      internal_components: BilingualText;
      memory: BilingualText;
      attention: BilingualText;
      output: BilingualText;
      data_flow: BilingualText;
      graph_nodes: ArchNode[];
      graph_edges: ArchEdge[];
    };
    engineering_detail: {
      required_datasets: string[];
      data_preprocessing: BilingualText;
      training_pipeline: BilingualText;
      hardware: BilingualText;
      gpu_memory: string;
      parameter_count: string;
      training_time: string;
      inference_cost: string;
      deployment: BilingualText;
      quantization: BilingualText;
      optimization_tricks: BilingualText;
    };
    limitations_detail: {
      failure_modes: BilingualText[];
      bias: BilingualText;
      data_requirements: BilingualText;
      scalability: BilingualText;
      numerical_instability: BilingualText;
      generalization_problems: BilingualText;
      computational_bottlenecks: BilingualText;
      reproducibility: BilingualText;
    };
    evaluation_detail: {
      benchmark_datasets: string[];
      evaluation_metrics: string[];
      baseline_models: string[];
      ablation_studies: BilingualText;
      statistical_significance: BilingualText;
      reproducibility_checklist: BilingualText;
    };
    applications_detail: {
      research: BilingualText;
      industry: BilingualText;
      medicine: BilingualText;
      mathematics: BilingualText;
      engineering: BilingualText;
      education: BilingualText;
      robotics: BilingualText;
      scientific_discovery: BilingualText;
    };
    future_research: {
      unsolved_problems: BilingualText[];
      open_questions: BilingualText[];
      potential_improvements: BilingualText[];
      research_opportunities: BilingualText[];
    };
  };
  learning_levels: {
    beginner: { summary: BilingualText; real_world_example: BilingualText; mental_model: BilingualText };
    intermediate: { summary: BilingualText; algorithm_walkthrough: BilingualText; comparison_note: BilingualText };
    advanced: { summary: BilingualText; proof_sketch: BilingualText; complexity_note: BilingualText };
  };
  open_source_repos: { name: string; url: string; license: string }[];
  comparison_metrics: ComparisonMetrics;
}

export interface ResearcherRecord extends AtlasBaseRecord {
  type: 'researcher';
  specialty: BilingualText;
  affiliations: string[];
  verified_affiliation: boolean;
  disambiguation_note: BilingualText;
  introduced_algorithms: string[];
  coauthors: string[];
  projects: BilingualText[];
  research_history: { year: string; milestone: BilingualText }[];
  external_profiles: {
    orcid?: string;
    google_scholar?: string;
    dblp?: string;
    semantic_scholar?: string;
    openalex?: string;
  };
}

export interface PaperRecord extends AtlasBaseRecord {
  type: 'paper';
  authors: string[];
  year: number;
  venue: string;
  doi?: string;
  arxiv_id?: string;
  abstract_en: string;
  abstract_fa: string;
  citation_count: number;
  is_review: boolean;
  is_foundational: boolean;
  versions: string[];
  full_text_url?: string;
  full_text_available: boolean;
  api_source?: 'curated' | 'openalex' | 'crossref' | 'arxiv';
}

export interface AlgorithmParameter {
  key: string;
  label_en: string;
  label_fa: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface AlgorithmRecord extends AtlasBaseRecord {
  type: 'algorithm';
  category: 'optimization' | 'neural' | 'search' | 'clustering' | 'dimensionality' | 'ensemble' | 'evolutionary' | 'probabilistic' | 'retrieval' | 'compression';
  time_complexity: string;
  space_complexity: string;
  pseudocode: string;
  math_formula: string;
  steps_en: string[];
  steps_fa: string[];
  parameters: AlgorithmParameter[];
  simulator_id: string;
}

export interface EngineeringIssueRecord extends AtlasBaseRecord {
  type: 'engineering_issue';
  common_stage: string;
  probable_causes: BilingualText[];
  diagnosis_methods: BilingualText[];
  remediation: BilingualText[];
  cost_impact: BilingualText;
  tools: string[];
}

export interface ConstructionStep {
  stepNumber: number;
  title: BilingualText;
  objective: BilingualText;
  common_issue_id: string;
  probable_cause: BilingualText;
  diagnosis: BilingualText;
  remediation: BilingualText;
  cost: BilingualText;
  tools: string[];
  references: string[];
}

export interface TimelineEventRecord extends AtlasBaseRecord {
  type: 'timeline_event';
  year: number;
  era:
    | 'Foundational Mathematics'
    | 'Early Computing'
    | 'Cybernetics'
    | 'Symbolic AI'
    | 'Perceptron'
    | 'Expert Systems'
    | 'Statistical Learning'
    | 'Deep Learning'
    | 'Transformers'
    | 'Foundation Models'
    | 'Generative AI'
    | 'Multimodal Intelligence'
    | 'Agentic Systems'
    | 'Scientific AI';
  era_fa: string;
}

export interface ResearchGapRecord extends AtlasBaseRecord {
  type: 'research_gap';
  domain_axis: string;
  problem: BilingualText;
  importance: BilingualText;
  prior_work: BilingualText;
  probable_gap: BilingualText;
  hypothesis: BilingualText;
  experimental_method: BilingualText;
  independent_variables: BilingualText;
  dependent_variables: BilingualText;
  evaluation_metrics: BilingualText;
  validity_threats: BilingualText;
  evidence_note: BilingualText;
}

export interface GlossaryTermRecord extends AtlasBaseRecord {
  type: 'glossary_term';
  symbol?: string;
  domain: BilingualText;
}

export interface GraphNode {
  id: string;
  label_en: string;
  label_fa: string;
  nodeType:
    | 'Model'
    | 'Algorithm'
    | 'Researcher'
    | 'Paper'
    | 'Institution'
    | 'Dataset'
    | 'Benchmark'
    | 'MathConcept'
    | 'Hardware'
    | 'Application'
    | 'ResearchProblem';
  year?: number;
  domain?: string;
  color: string;
  refId?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relation: RelationType;
  weight: number;
}

export interface AcquisitionLogItem {
  id: string;
  stage: 'Discover' | 'Retrieve' | 'Parse' | 'Normalize' | 'Deduplicate' | 'Classify' | 'Verify' | 'Link' | 'Index' | 'Publish';
  query: string;
  sourceApi: 'OpenAlex' | 'Crossref' | 'arXiv';
  timestamp: string;
  retrievedCount: number;
  deduplicatedCount: number;
  status: VerificationStatus;
  confidence: number;
  notes: string;
}

export type RouteId =
  | 'home'
  | 'models'
  | 'families'
  | 'algorithms'
  | 'researchers'
  | 'papers'
  | 'graph'
  | 'temporal'
  | 'causal'
  | 'memory'
  | 'cognitive'
  | 'lab'
  | 'studio'
  | 'comparison'
  | 'gaps'
  | 'timeline'
  | 'glossary'
  | 'acquisition'
  | 'about';
