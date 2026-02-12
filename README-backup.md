# @openclaw/serpapi-search

SerpApi Search Plugin for OpenClaw

## 🚀 Features

- 🔍 **Real-time Search**: Google search via SerpApi
- 🌏 **Chinese Optimization**: Default Chinese language and China location
- 💾 **Smart Caching**: LRU cache to reduce API calls
- ⚡ **Rate Limiting**: Respects SerpApi usage limits
- 📊 **Statistics Monitoring**: Cache hit rate, rate limit status
- 🔧 **Flexible Configuration**: Customizable parameters
- 🔄 **Automatic Retry**: Exponential backoff retry mechanism
- 🔒 **Security First**: Tools marked as optional (require explicit enable)

## 📦 Installation

### From ClawHub (Recommended)
```bash
clawhub install serpapi-search
```

### From Source
```bash
# Clone or download the plugin
cd /root/.openclaw/extensions
git clone https://github.com/gomelong/serpapi-openclaw-plugin serpapi-search

# Install dependencies
cd serpapi-search
npm install

# Build the plugin
npm run build
```

## 安装

### 从源码安装

```bash
# 克隆或下载插件
cd /root/.openclaw/extensions
git clone <repository-url> serpapi-search

# 安装依赖
cd serpapi-search
npm install

# 构建插件
npm run build
```

### 从 NPM 安装 (未来)

```bash
openclaw plugins install @openclaw/serpapi-search
```

## 配置

在 OpenClaw 配置文件中添加:

```json5
{
  plugins: {
    entries: {
      "serpapi-search": {
        enabled: true,
        config: {
          apiKey: "your-serpapi-api-key",
          cacheTtl: 3600,          // 缓存时间 (秒)
          rateLimit: 50,           // 每小时最大搜索次数
          defaultLocation: "cn",   // 默认地区
          defaultLanguage: "zh-cn" // 默认语言
        }
      }
    }
  }
}
```

## 使用

### 通过工具调用

插件注册了以下工具:

#### 1. `serpapi_search` - 执行搜索
```typescript
// 参数
{
  query: "搜索内容",      // 必需
  num_results: 5,        // 可选，默认 5
  location: "cn",        // 可选，默认 "cn"
  language: "zh-cn"      // 可选，默认 "zh-cn"
}

// 返回格式
{
  success: true,
  formatted: "格式化后的搜索结果",
  raw: { ... } // 原始搜索结果
}
```

#### 2. `serpapi_stats` - 获取统计信息
```typescript
// 返回格式
{
  cache: {
    size: 10,
    hits: 45,
    misses: 5,
    hitRate: "90%"
  },
  rate_limit: {
    used: 15,
    limit: 50,
    remaining: 35,
    reset_in: "1800秒"
  }
}
```

#### 3. `serpapi_clear_cache` - 清除缓存
```typescript
// 返回格式
{
  success: true,
  message: "缓存已清除"
}
```

### 通过 CLI 命令

```bash
# 测试搜索
openclaw serpapi:test "搜索内容" -n 5

# 查看统计
openclaw serpapi:stats
```

## 开发

### 项目结构
```
serpapi-search-plugin/
├── src/
│   ├── index.ts        # 插件入口
│   ├── search.ts       # 搜索核心逻辑
│   └── types.ts        # 类型定义
├── test/               # 测试文件
├── package.json        # 项目配置
├── tsconfig.json       # TypeScript 配置
└── openclaw.plugin.json # 插件清单
```

### 构建和测试
```bash
# 安装依赖
npm install

# 开发模式 (监听文件变化)
npm run dev

# 构建插件
npm run build

# 运行测试
npm test

# 代码检查
npm run lint
```

## API 参考

### SerpApiSearch 类

```typescript
class SerpApiSearch {
  constructor(config: SerpApiPluginConfig);
  
  // 执行搜索
  async search(params: SerpApiSearchParams): Promise<SerpApiSearchResult>;
  
  // 获取缓存统计
  getCacheStats(): CacheStats;
  
  // 获取速率限制状态
  getRateLimitStatus(): RateLimitStatus;
  
  // 清除缓存
  clearCache(): void;
}
```

### 配置接口

```typescript
interface SerpApiPluginConfig {
  apiKey: string;           // SerpApi API 密钥
  cacheTtl?: number;        // 缓存 TTL (秒)
  rateLimit?: number;       // 速率限制 (次/小时)
  defaultLocation?: string; // 默认地区
  defaultLanguage?: string; // 默认语言
}
```

## 注意事项

### 速率限制
- SerpApi 免费层: 250 次搜索/月，50 次搜索/小时
- 插件内置速率限制保护
- 建议监控使用量

### 缓存策略
- 默认缓存 1 小时
- LRU 缓存，最大 100 条记录
- 缓存键基于查询参数

### 错误处理
- 网络错误自动重试
- API 错误详细日志
- 友好的错误消息

## 许可证

MIT

## 支持

- 问题报告: GitHub Issues
- 功能请求: GitHub Issues
- 文档: 本项目 README