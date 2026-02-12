/**
 * SerpApi 插件类型定义
 */

export interface SerpApiSearchParams {
  query: string;
  num_results?: number;
  location?: string;
  language?: string;
  engine?: string;
}

export interface SerpApiSearchResult {
  query: string;
  total_results: number;
  search_time: number;
  organic_results: OrganicResult[];
  answer_box?: AnswerBox;
  knowledge_graph?: KnowledgeGraph;
  error?: string;
  success: boolean;
}

export interface OrganicResult {
  title: string;
  link: string;
  snippet: string;
  position: number;
}

export interface AnswerBox {
  answer: string;
  type: string;
}

export interface KnowledgeGraph {
  title: string;
  description: string;
  type: string;
}

export interface SerpApiPluginConfig {
  apiKey: string;
  cacheTtl?: number;
  rateLimit?: number;
  defaultLocation?: string;
  defaultLanguage?: string;
}

export interface CacheEntry {
  result: SerpApiSearchResult;
  timestamp: number;
  ttl: number;
}

export interface RateLimitState {
  count: number;
  resetTime: number;
}