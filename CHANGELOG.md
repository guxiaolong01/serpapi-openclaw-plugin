# Changelog

All notable changes to the SerpApi Search Plugin for OpenClaw will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-02-13

### Added
- Initial release of SerpApi Search Plugin for OpenClaw
- Real-time web search using SerpApi API
- Chinese language and location optimization (zh-cn, cn)
- LRU caching with configurable TTL
- Rate limiting protection
- Search statistics and cache monitoring
- Automatic retry with exponential backoff

### Security & Optimizations (Verified in Production)
1. **Security Optimization**: All tools marked as `optional: true` (require explicit enable)
2. **Configuration Validation**: Range validation for cacheTtl (60-86400 seconds) and rateLimit (1-1000 per hour)
3. **Error Handling**: Retry mechanism with exponential backoff (1s, 2s, 4s...)

### Features
- 🔍 **Real-time Search**: Google search via SerpApi with rich result parsing
- 🌏 **Chinese Optimization**: Default Chinese language and China location
- 💾 **Smart Caching**: LRU cache with configurable TTL
- ⚡ **Rate Limiting**: Built-in rate limit protection
- 📊 **Statistics**: Real-time cache hit rate and usage statistics
- 🔄 **Automatic Retry**: Exponential backoff retry mechanism
- 🔒 **Security First**: All tools marked as optional (require explicit enable)

### Tools Provided
- `serpapi_search`: Execute web searches with customizable parameters
- `serpapi_stats`: View plugin statistics (cache, rate limit)
- `serpapi_clear_cache`: Clear search cache

### CLI Commands
- `openclaw serpapi:test`: Test search functionality
- `openclaw serpapi:stats`: View plugin statistics

### Configuration
```json
{
  "apiKey": "your-serpapi-key",
  "cacheTtl": 3600,
  "rateLimit": 50,
  "defaultLocation": "cn",
  "defaultLanguage": "zh-cn"
}
```

### Installation
```bash
# From ClawHub
clawhub install serpapi-search

# Or manual installation
cd ~/.openclaw/extensions
git clone https://github.com/gomelong/serpapi-openclaw-plugin serpapi-search
cd serpapi-search
npm install
npm run build
```

### Documentation
- Complete installation guide: `INSTALLATION_GUIDE.md`
- Troubleshooting guide in README
- Verification script: `verify-installation.sh`

### Tested & Verified
- ✅ OpenClaw 2026.2.9 compatibility
- ✅ All optimizations working in production
- ✅ Chinese language search optimization
- ✅ Error handling and retry mechanism
- ✅ Security configuration (optional tools)

### Known Issues
- None - all issues resolved during extensive testing

### Dependencies
- Node.js >= 18.0.0
- OpenClaw >= 2026.2.9
- SerpApi API key (free tier available)

---

**Based on extensive testing and real-world deployment experience. All optimizations verified in production environment.**