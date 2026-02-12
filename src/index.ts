/**
 * SerpApi Search Plugin for OpenClaw
 */

// 简化类型导入，使用 any 避免复杂的类型解析
import { SerpApiSearch } from './search.js';
import type { SerpApiPluginConfig, SerpApiSearchResult } from './types.js';

// 全局搜索实例
let searchInstance: SerpApiSearch | null = null;

/**
 * 初始化搜索实例
 */
function initSearchInstance(config: SerpApiPluginConfig): SerpApiSearch {
  if (!searchInstance) {
    searchInstance = new SerpApiSearch(config);
  }
  return searchInstance;
}

/**
 * 格式化搜索结果
 */
function formatSearchResults(results: SerpApiSearchResult): string {
  if (!results.success) {
    return `搜索错误: ${results.error}`;
  }

  const output: string[] = [];
  output.push(`搜索查询: ${results.query}`);
  output.push(`总结果数: ${results.total_results.toLocaleString()}`);
  output.push(`搜索时间: ${results.search_time}秒`);
  output.push('');

  // 直接答案
  if (results.answer_box) {
    output.push('📌 直接答案:');
    output.push(`  ${results.answer_box.answer}`);
    output.push('');
  }

  // 知识图谱
  if (results.knowledge_graph) {
    output.push('📚 知识图谱:');
    output.push(`  ${results.knowledge_graph.title}`);
    output.push(`  ${results.knowledge_graph.description}`);
    output.push('');
  }

  // 普通结果
  if (results.organic_results.length > 0) {
    output.push('🔍 搜索结果:');
    for (let i = 0; i < results.organic_results.length; i++) {
      const item = results.organic_results[i];
      output.push(`${i + 1}. ${item.title}`);
      output.push(`   ${item.snippet}`);
      output.push(`   🔗 ${item.link}`);
      output.push('');
    }
  }

  return output.join('\n');
}

/**
 * 注册工具
 */
function registerTools(api: any, config: SerpApiPluginConfig): void {
  const search = initSearchInstance(config);

  // serpapi_search 工具
  const serpapiSearchTool = {
    name: 'serpapi_search',
    description: '使用 SerpApi 进行互联网搜索',
    parameters: {
      query: {
        type: 'string',
        description: '搜索查询',
        required: true
      },
      num_results: {
        type: 'number',
        description: '返回结果数量 (1-10)',
        default: 5
      },
      location: {
        type: 'string',
        description: '地理位置代码 (如: cn, us, jp)',
        default: config.defaultLocation || 'cn'
      },
      language: {
        type: 'string',
        description: '语言代码 (如: zh-cn, en, ja)',
        default: config.defaultLanguage || 'zh-cn'
      }
    },
    execute: async ({ query, num_results, location, language }: { query: string; num_results?: number; location?: string; language?: string }) => {
      try {
        // 使用带重试机制的搜索（默认3次重试）
        const results = await search.searchWithRetry({
          query,
          num_results,
          location,
          language
        }, 3);

        return {
          success: results.success,
          formatted: formatSearchResults(results),
          raw: results
        };

      } catch (error: any) {
        return {
          success: false,
          error: error.message,
          formatted: `搜索失败（已重试）: ${error.message}`
        };
      }
    }
  };

  // serpapi_stats 工具
  const serpapiStatsTool = {
    name: 'serpapi_stats',
    description: '获取 SerpApi 插件统计信息',
    parameters: {},
    execute: async () => {
      const cacheStats = search.getCacheStats();
      const rateLimitStatus = search.getRateLimitStatus();

      return {
        cache: {
          size: cacheStats.size,
          hits: cacheStats.hits,
          misses: cacheStats.misses,
          hitRate: cacheStats.hits + cacheStats.misses > 0 
            ? (cacheStats.hits / (cacheStats.hits + cacheStats.misses) * 100).toFixed(2) + '%'
            : '0%'
        },
        rate_limit: {
          used: rateLimitStatus.used,
          limit: rateLimitStatus.limit,
          remaining: rateLimitStatus.limit - rateLimitStatus.used,
          reset_in: `${rateLimitStatus.resetIn}秒`
        },
        config: {
          cache_ttl: config.cacheTtl,
          default_location: config.defaultLocation,
          default_language: config.defaultLanguage
        }
      };
    }
  };

  // serpapi_clear_cache 工具
  const serpapiClearCacheTool = {
    name: 'serpapi_clear_cache',
    description: '清除 SerpApi 缓存',
    parameters: {},
    execute: async () => {
      search.clearCache();
      return {
        success: true,
        message: '缓存已清除'
      };
    }
  };

  // 注册所有工具（标记为可选，需要显式启用）
  api.registerTool(serpapiSearchTool, { optional: true });
  api.registerTool(serpapiStatsTool, { optional: true });
  api.registerTool(serpapiClearCacheTool, { optional: true });

  api.logger.info('SerpApi 搜索工具已注册');
}

/**
 * 插件主函数
 */
export default function register(api: any) {
  // 获取插件配置
  const pluginConfig = api.config.plugins?.entries?.['serpapi-search']?.config as SerpApiPluginConfig;

  if (!pluginConfig) {
    api.logger.warn('SerpApi 插件未配置，跳过注册');
    return;
  }

  if (!pluginConfig.apiKey) {
    api.logger.error('SerpApi API 密钥未配置');
    return;
  }

  api.logger.info('正在注册 SerpApi 搜索插件...');

  // 注册工具
  registerTools(api, pluginConfig);

  // 注册 CLI 命令
  api.registerCli(
    ({ program }: { program: any }) => {
      program
        .command('serpapi:test')
        .description('测试 SerpApi 连接')
        .argument('<query>', '搜索查询')
        .option('-n, --num-results <number>', '结果数量', '5')
        .action(async (query: string, options: any) => {
          const search = initSearchInstance(pluginConfig);
          try {
            const results = await search.search({
              query,
              num_results: parseInt(options.numResults),
              location: pluginConfig.defaultLocation,
              language: pluginConfig.defaultLanguage
            });

            if (results.success) {
              console.log(formatSearchResults(results));
            } else {
              console.error(`搜索失败: ${results.error}`);
            }
          } catch (error: any) {
            console.error(`测试失败: ${error.message}`);
          }
        });

      program
        .command('serpapi:stats')
        .description('显示 SerpApi 统计信息')
        .action(() => {
          const search = initSearchInstance(pluginConfig);
          const cacheStats = search.getCacheStats();
          const rateLimitStatus = search.getRateLimitStatus();

          console.log('📊 SerpApi 统计信息');
          console.log('===================');
          console.log('缓存统计:');
          console.log(`  大小: ${cacheStats.size}`);
          console.log(`  命中: ${cacheStats.hits}`);
          console.log(`  未命中: ${cacheStats.misses}`);
          console.log(`  命中率: ${cacheStats.hits + cacheStats.misses > 0 
            ? (cacheStats.hits / (cacheStats.hits + cacheStats.misses) * 100).toFixed(2) + '%'
            : '0%'}`);
          console.log('');
          console.log('速率限制:');
          console.log(`  已使用: ${rateLimitStatus.used}/${rateLimitStatus.limit}`);
          console.log(`  剩余: ${rateLimitStatus.limit - rateLimitStatus.used}`);
          console.log(`  重置时间: ${rateLimitStatus.resetIn}秒后`);
        });
    },
    { commands: ['serpapi:test', 'serpapi:stats'] }
  );

  api.logger.info('SerpApi 搜索插件注册完成');
}