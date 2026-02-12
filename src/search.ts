/**
 * SerpApi 搜索核心逻辑
 */

import axios from 'axios';
import { LRUCache } from 'lru-cache';
import type {
  SerpApiSearchParams,
  SerpApiSearchResult,
  SerpApiPluginConfig,
  CacheEntry,
  RateLimitState
} from './types.js';

const SERPAPI_URL = 'https://serpapi.com/search';

export class SerpApiSearch {
  private config: SerpApiPluginConfig;
  private cache: LRUCache<string, CacheEntry>;
  private rateLimitState: RateLimitState;

  constructor(config: SerpApiPluginConfig) {
    this.config = {
      cacheTtl: 3600,
      rateLimit: 50,
      defaultLocation: 'cn',
      defaultLanguage: 'zh-cn',
      ...config
    };

    // 初始化缓存
    this.cache = new LRUCache<string, CacheEntry>({
      max: 100,
      ttl: this.config.cacheTtl! * 1000
    });

    // 初始化速率限制状态
    this.rateLimitState = {
      count: 0,
      resetTime: Date.now() + 3600000 // 1小时后重置
    };
  }

  /**
   * 执行搜索
   */
  async search(params: SerpApiSearchParams): Promise<SerpApiSearchResult> {
    // 检查速率限制
    this.checkRateLimit();

    // 生成缓存键
    const cacheKey = this.generateCacheKey(params);
    
    // 检查缓存
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.result;
    }

    try {
      // 构建请求参数
      const requestParams = {
        q: params.query,
        api_key: this.config.apiKey,
        num: params.num_results || 5,
        gl: params.location || this.config.defaultLocation,
        hl: params.language || this.config.defaultLanguage,
        engine: params.engine || 'google'
      };

      // 发送请求
      const response = await axios.get(SERPAPI_URL, { params: requestParams });
      
      // 解析结果
      const result = this.parseSearchResult(params.query, response.data);
      
      // 缓存结果
      this.cache.set(cacheKey, {
        result,
        timestamp: Date.now(),
        ttl: this.config.cacheTtl! * 1000
      });

      // 更新速率限制计数
      this.rateLimitState.count++;

      return result;

    } catch (error: any) {
      return this.handleError(params.query, error);
    }
  }

  /**
   * 检查速率限制
   */
  private checkRateLimit(): void {
    const now = Date.now();
    
    // 如果超过重置时间，重置计数器
    if (now >= this.rateLimitState.resetTime) {
      this.rateLimitState = {
        count: 0,
        resetTime: now + 3600000
      };
    }

    // 检查是否超过限制
    if (this.rateLimitState.count >= (this.config.rateLimit || 50)) {
      throw new Error(`Rate limit exceeded. Maximum ${this.config.rateLimit} searches per hour.`);
    }
  }

  /**
   * 生成缓存键
   */
  private generateCacheKey(params: SerpApiSearchParams): string {
    const keyParts = [
      params.query,
      params.num_results?.toString() || '5',
      params.location || this.config.defaultLocation,
      params.language || this.config.defaultLanguage,
      params.engine || 'google'
    ];
    return keyParts.join('|');
  }

  /**
   * 解析搜索结果
   */
  private parseSearchResult(query: string, data: any): SerpApiSearchResult {
    const result: SerpApiSearchResult = {
      query,
      total_results: data.search_information?.total_results || 0,
      search_time: data.search_information?.time_taken_displayed || 0,
      organic_results: [],
      success: true
    };

    // 解析普通搜索结果
    const organicResults = data.organic_results || [];
    for (const item of organicResults) {
      result.organic_results.push({
        title: item.title || '',
        link: item.link || '',
        snippet: item.snippet || '',
        position: item.position || 0
      });
    }

    // 解析直接答案
    if (data.answer_box) {
      result.answer_box = {
        answer: data.answer_box.answer || '',
        type: data.answer_box.type || ''
      };
    }

    // 解析知识图谱
    if (data.knowledge_graph) {
      result.knowledge_graph = {
        title: data.knowledge_graph.title || '',
        description: data.knowledge_graph.description || '',
        type: data.knowledge_graph.type || ''
      };
    }

    return result;
  }

  /**
   * 处理错误
   */
  private handleError(query: string, error: any): SerpApiSearchResult {
    let errorMessage = 'Unknown error';
    
    if (axios.isAxiosError(error)) {
      if (error.response) {
        errorMessage = `API error: ${error.response.status} ${error.response.statusText}`;
      } else if (error.request) {
        errorMessage = 'Network error: No response received';
      } else {
        errorMessage = `Request error: ${error.message}`;
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      query,
      total_results: 0,
      search_time: 0,
      organic_results: [],
      error: errorMessage,
      success: false
    };
  }

  /**
   * 获取缓存统计
   */
  getCacheStats(): { size: number; hits: number; misses: number } {
    // LRU Cache 10.x 版本 stats 属性访问方式不同
    const cacheStats = (this.cache as any).stats;
    return {
      size: this.cache.size,
      hits: cacheStats?.hits || 0,
      misses: cacheStats?.misses || 0
    };
  }

  /**
   * 获取速率限制状态
   */
  getRateLimitStatus(): { used: number; limit: number; resetIn: number } {
    const now = Date.now();
    const resetIn = Math.max(0, Math.ceil((this.rateLimitState.resetTime - now) / 1000));
    
    return {
      used: this.rateLimitState.count,
      limit: this.config.rateLimit || 50,
      resetIn
    };
  }

  /**
   * 带重试机制的搜索
   */
  async searchWithRetry(params: SerpApiSearchParams, maxRetries = 3): Promise<SerpApiSearchResult> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.search(params);
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        // 指数退避：1秒、2秒、4秒...
        const delay = 1000 * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    throw new Error('Max retries exceeded');
  }

  /**
   * 清除缓存
   */
  clearCache(): void {
    this.cache.clear();
  }
}