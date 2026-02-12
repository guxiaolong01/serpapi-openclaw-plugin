# 📦 SerpApi Search Plugin - Complete Installation Guide

## 🎯 Overview

This guide provides step-by-step instructions for installing and configuring the SerpApi Search Plugin for OpenClaw. Based on extensive testing and real-world deployment experience.

## 📋 Prerequisites

### 1. System Requirements
- **OpenClaw**: Version 2026.2.9 or later
- **Node.js**: 18.0.0 or later
- **npm**: 8.0.0 or later
- **SerpApi API Key**: [Get one here](https://serpapi.com/manage-api-key)

### 2. OpenClaw Status Check
Before installation, verify your OpenClaw is working:
```bash
openclaw gateway status
openclaw plugins list
```

## 🚀 Installation Methods

### Method 1: From ClawHub (Recommended)
```bash
# Install from ClawHub
clawhub install serpapi-search

# The plugin will be installed to:
# ~/.openclaw/extensions/serpapi-search/
```

### Method 2: Manual Installation
```bash
# 1. Clone or download the plugin
cd ~/.openclaw/extensions
git clone https://github.com/gomelong/serpapi-openclaw-plugin serpapi-search

# 2. Install dependencies
cd serpapi-search
npm install

# 3. Build the plugin
npm run build
```

## ⚙️ Configuration

### Step 1: Update OpenClaw Configuration

Edit your OpenClaw configuration file (`~/.openclaw/openclaw.json`):

```json
{
  "plugins": {
    "load": {
      "paths": [
        "~/.openclaw/extensions/serpapi-search"  // ⚠️ UPDATE THIS PATH!
      ]
    },
    "entries": {
      "serpapi-search": {
        "enabled": true,
        "config": {
          "apiKey": "your-serpapi-api-key-here",  // ⚠️ REQUIRED!
          "cacheTtl": 3600,
          "rateLimit": 50,
          "defaultLocation": "cn",
          "defaultLanguage": "zh-cn"
        }
      }
    }
  },
  "agents": {
    "defaults": {
      "tools": {
        "allow": [
          "serpapi_search",
          "serpapi_stats", 
          "serpapi_clear_cache"
        ]
      }
    }
  }
}
```

### Step 2: Critical Configuration Notes

#### 1. **Plugin Path (MOST IMPORTANT)**
- **ClawHub installation**: `~/.openclaw/extensions/serpapi-search`
- **Manual installation**: Path where you installed the plugin
- **Verification**: Plugin won't load without correct path

#### 2. **API Key (REQUIRED)**
- Get from: https://serpapi.com/manage-api-key
- Free tier: 100 searches/month
- Paid plans available for higher usage

#### 3. **Tool Allow List (REQUIRED)**
- All tools are `optional: true` (security feature)
- Must be explicitly allowed in configuration
- Without this, tools won't be available to agents

### Step 3: Restart OpenClaw
```bash
openclaw gateway restart
```

## ✅ Verification

### 1. Check Plugin Loading
```bash
# Look for these messages in logs
tail -f /tmp/openclaw/openclaw-*.log

# Expected output:
# [plugins] 正在注册 SerpApi 搜索插件...
# [plugins] SerpApi 搜索工具已注册
# [plugins] SerpApi 搜索插件注册完成
```

### 2. Verify Plugin List
```bash
openclaw plugins list | grep serpapi

# Expected output:
# │ SerpApi      │ serpapi- │ loaded   │ ~/.openclaw/extensions/serpapi-search/dist/index.js │ 1.0.0    │
# │ Search       │ search   │          │ SerpApi web search provider plugin for OpenClaw     │          │
```

### 3. Test Functionality
```bash
# Test search
openclaw serpapi:test "OpenClaw documentation" -n 2

# Check statistics
openclaw serpapi:stats

# Verify service status
openclaw gateway status
```

## 🚨 Troubleshooting

### Common Issues and Solutions

#### Issue 1: Plugin Not Loading
**Symptoms**: No SerpApi messages in logs
**Solutions**:
1. Check `plugins.load.paths` is correct
2. Verify plugin directory exists and has `dist/index.js`
3. Restart OpenClaw: `openclaw gateway restart`
4. Check logs: `tail -50 /tmp/openclaw/openclaw-*.log`

#### Issue 2: Tools Not Available
**Symptoms**: Tools don't appear in agent tool list
**Solutions**:
1. Verify `agents.defaults.tools.allow` includes all three tools
2. Check plugin is enabled: `openclaw plugins list`
3. Remember: Tools are optional, must be explicitly allowed

#### Issue 3: Search Errors
**Symptoms**: Search returns errors
**Solutions**:
1. Verify API key is valid: https://serpapi.com/manage-api-key
2. Check rate limit: `openclaw serpapi:stats`
3. Test with simple query: `openclaw serpapi:test "test"`

#### Issue 4: Configuration Errors
**Symptoms**: OpenClaw fails to start
**Solutions**:
1. Validate JSON: `python3 -m json.tool ~/.openclaw/openclaw.json`
2. Check config ranges:
   - `cacheTtl`: 60-86400 seconds
   - `rateLimit`: 1-1000 per hour
3. Temporarily disable plugin to isolate issue

### Quick Diagnostic Script
Run the verification script included with the plugin:
```bash
cd ~/.openclaw/extensions/serpapi-search
./verify-installation.sh
```

## 🔧 Advanced Configuration

### Custom Cache Settings
```json
"cacheTtl": 1800,      // 30 minutes cache
"rateLimit": 100       // 100 searches/hour
```

### Regional Settings
```json
"defaultLocation": "us",      // United States
"defaultLanguage": "en"       // English
```

### Available Locations and Languages
- **Locations**: `us`, `uk`, `ca`, `au`, `de`, `fr`, `jp`, `kr`, `cn`, etc.
- **Languages**: `en`, `zh-cn`, `zh-tw`, `ja`, `ko`, `de`, `fr`, `es`, etc.

## 📊 Performance Optimization

### 1. Cache Optimization
- Default: 3600 seconds (1 hour)
- For frequent searches: 1800 seconds (30 minutes)
- For stable data: 86400 seconds (24 hours)

### 2. Rate Limit Management
- Free tier: 100 searches/hour maximum
- Monitor usage: `openclaw serpapi:stats`
- Adjust based on your API plan

### 3. Error Handling
- Automatic retry with exponential backoff
- 3 retry attempts by default
- Detailed error messages for debugging

## 🔒 Security Features

### 1. Optional Tools
- All tools marked as `optional: true`
- Requires explicit enable in configuration
- Follows OpenClaw security best practices

### 2. Configuration Validation
- Range validation prevents misconfiguration
- Required fields enforced
- Sensitive data (API key) marked appropriately

### 3. Rate Limiting
- Built-in rate limit protection
- Prevents accidental API overuse
- Configurable based on API plan

## 📝 Support

### Getting Help
1. **Check logs**: `tail -f /tmp/openclaw/openclaw-*.log`
2. **Verify configuration**: Use `verify-installation.sh`
3. **Test basic functionality**: Use test commands above

### Resources
- **Plugin Documentation**: README.md
- **OpenClaw Docs**: https://docs.openclaw.ai/plugins
- **SerpApi API Docs**: https://serpapi.com/search-api
- **GitHub Issues**: https://github.com/gomelong/serpapi-openclaw-plugin/issues

### Contact
- **Email**: gomelong@gmail.com
- **GitHub**: @gomelong

## 🔄 Updates

To update the plugin:

```bash
# If installed via ClawHub
clawhub update serpapi-search

# If manual installation
cd ~/.openclaw/extensions/serpapi-search
git pull
npm install
npm run build
openclaw gateway restart
```

---

**Enjoy powerful web search in your OpenClaw assistant!** 🔍🚀

*Based on extensive testing and real-world deployment experience. All optimizations verified in production environment.*