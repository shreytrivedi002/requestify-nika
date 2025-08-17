// Background service worker for API request modification
class APIRequestModifier {
  constructor() {
    this.rules = [];
    this.isEnabled = true;
    this.capturedRequests = new Map(); // Store captured requests for selection
    this.init();
  }

  async init() {
    await this.loadRules();
    this.setupListeners();
  }

  async loadRules() {
    try {
      const result = await chrome.storage.local.get(['apiRules', 'isEnabled']);
      this.rules = result.apiRules || [];
      this.isEnabled = result.isEnabled !== false;
    } catch (error) {
      console.error('Error loading rules:', error);
    }
  }

  setupListeners() {
    // Listen for web requests
    chrome.webRequest.onBeforeRequest.addListener(
      this.handleRequest.bind(this),
      { urls: ["<all_urls>"] },
      ["blocking", "requestBody"]
    );

    // Listen for response modifications
    chrome.webRequest.onBeforeSendHeaders.addListener(
      this.handleRequestHeaders.bind(this),
      { urls: ["<all_urls>"] },
      ["blocking", "requestHeaders"]
    );

    // Listen for response modifications
    chrome.webRequest.onHeadersReceived.addListener(
      this.handleResponseHeaders.bind(this),
      { urls: ["<all_urls>"] },
      ["blocking", "responseHeaders"]
    );

    // Capture completed requests for network tab selection
    chrome.webRequest.onCompleted.addListener(
      this.captureRequest.bind(this),
      { urls: ["<all_urls>"] }
    );

    // Listen for storage changes
    chrome.storage.onChanged.addListener(this.handleStorageChange.bind(this));
  }

  captureRequest(details) {
    // Store request details for network tab selection
    this.capturedRequests.set(details.requestId, {
      id: details.requestId,
      url: details.url,
      method: details.method,
      type: details.type,
      timestamp: Date.now(),
      requestHeaders: details.requestHeaders || [],
      responseHeaders: details.responseHeaders || [],
      statusCode: details.statusCode,
      frameId: details.frameId,
      tabId: details.tabId
    });

    // Clean up old requests (keep last 100)
    if (this.capturedRequests.size > 100) {
      const oldestKey = this.capturedRequests.keys().next().value;
      this.capturedRequests.delete(oldestKey);
    }
  }

  parseCurlCommand(curlCommand) {
    try {
      // Basic cURL parsing
      const lines = curlCommand.split('\n').map(line => line.trim()).filter(line => line);
      const result = {
        url: '',
        method: 'GET',
        headers: {},
        body: null
      };

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        if (line.startsWith('curl ')) {
          // Extract URL from curl command
          const urlMatch = line.match(/curl\s+['"]?([^'"\s]+)['"]?/);
          if (urlMatch) {
            result.url = urlMatch[1];
          }
        } else if (line.startsWith('-X ') || line.startsWith('--request ')) {
          // Extract method
          const methodMatch = line.match(/-X\s+(\w+)|--request\s+(\w+)/);
          if (methodMatch) {
            result.method = methodMatch[1] || methodMatch[2];
          }
        } else if (line.startsWith('-H ') || line.startsWith('--header ')) {
          // Extract headers
          const headerMatch = line.match(/-H\s+['"]([^:]+):\s*([^'"]+)['"]|--header\s+['"]([^:]+):\s*([^'"]+)['"]/);
          if (headerMatch) {
            const key = headerMatch[1] || headerMatch[3];
            const value = headerMatch[2] || headerMatch[4];
            result.headers[key] = value;
          }
        } else if (line.startsWith('-d ') || line.startsWith('--data ')) {
          // Extract body data
          const dataMatch = line.match(/-d\s+['"]([^'"]+)['"]|--data\s+['"]([^'"]+)['"]/);
          if (dataMatch) {
            result.body = dataMatch[1] || dataMatch[2];
          }
        } else if (line.startsWith('--data-binary ')) {
          // Extract binary data
          const dataMatch = line.match(/--data-binary\s+['"]([^'"]+)['"]/);
          if (dataMatch) {
            result.body = dataMatch[1];
          }
        }
      }

      return result;
    } catch (error) {
      console.error('Error parsing cURL command:', error);
      return null;
    }
  }

  handleRequest(details) {
    if (!this.isEnabled) return { cancel: false };

    const matchingRule = this.findMatchingRule(details.url, 'request');
    if (!matchingRule) return { cancel: false };

    console.log('Modifying request:', details.url, matchingRule);

    if (matchingRule.action === 'block') {
      return { cancel: true };
    }

    if (matchingRule.action === 'modify' && matchingRule.requestModifications) {
      const modifications = matchingRule.requestModifications;
      
      if (modifications.body && details.requestBody) {
        // Modify request body
        const newBody = this.modifyRequestBody(details.requestBody, modifications.body);
        return {
          requestBody: newBody
        };
      }
    }

    return { cancel: false };
  }

  handleRequestHeaders(details) {
    if (!this.isEnabled) return { requestHeaders: details.requestHeaders };

    const matchingRule = this.findMatchingRule(details.url, 'request');
    if (!matchingRule || !matchingRule.requestModifications?.headers) {
      return { requestHeaders: details.requestHeaders };
    }

    const modifiedHeaders = [...details.requestHeaders];
    const headerModifications = matchingRule.requestModifications.headers;

    // Apply header modifications
    Object.entries(headerModifications).forEach(([name, value]) => {
      const existingIndex = modifiedHeaders.findIndex(h => h.name.toLowerCase() === name.toLowerCase());
      if (existingIndex >= 0) {
        modifiedHeaders[existingIndex].value = value;
      } else {
        modifiedHeaders.push({ name, value });
      }
    });

    return { requestHeaders: modifiedHeaders };
  }

  handleResponseHeaders(details) {
    if (!this.isEnabled) return { responseHeaders: details.responseHeaders };

    const matchingRule = this.findMatchingRule(details.url, 'response');
    if (!matchingRule || !matchingRule.responseModifications?.headers) {
      return { responseHeaders: details.responseHeaders };
    }

    const modifiedHeaders = [...details.responseHeaders];
    const headerModifications = matchingRule.responseModifications.headers;

    // Apply header modifications
    Object.entries(headerModifications).forEach(([name, value]) => {
      const existingIndex = modifiedHeaders.findIndex(h => h.name.toLowerCase() === name.toLowerCase());
      if (existingIndex >= 0) {
        modifiedHeaders[existingIndex].value = value;
      } else {
        modifiedHeaders.push({ name, value });
      }
    });

    return { responseHeaders: modifiedHeaders };
  }

  findMatchingRule(url, type) {
    return this.rules.find(rule => {
      const urlMatches = this.matchesUrl(url, rule.urlPattern);
      const typeMatches = rule.type === type || rule.type === 'both';
      return urlMatches && typeMatches && rule.enabled;
    });
  }

  matchesUrl(url, pattern) {
    if (pattern.startsWith('*://')) {
      const regex = new RegExp(pattern.replace('*://', 'https?://').replace(/\*/g, '.*'));
      return regex.test(url);
    }
    return url.includes(pattern);
  }

  modifyRequestBody(requestBody, modifications) {
    if (!requestBody) return requestBody;

    if (requestBody.raw) {
      // Handle raw body data
      const decoder = new TextDecoder('utf-8');
      const bodyText = decoder.decode(requestBody.raw[0].bytes);
      const modifiedBody = this.modifyBodyContent(bodyText, modifications);
      const encoder = new TextEncoder();
      return {
        raw: [{ bytes: encoder.encode(modifiedBody) }]
      };
    }

    if (requestBody.formData) {
      // Handle form data
      const modifiedFormData = { ...requestBody.formData };
      Object.entries(modifications).forEach(([key, value]) => {
        modifiedFormData[key] = [value];
      });
      return { formData: modifiedFormData };
    }

    return requestBody;
  }

  modifyBodyContent(bodyText, modifications) {
    try {
      const body = JSON.parse(bodyText);
      const modifiedBody = { ...body, ...modifications };
      return JSON.stringify(modifiedBody);
    } catch {
      // If not JSON, return as is
      return bodyText;
    }
  }

  handleStorageChange(changes) {
    if (changes.apiRules) {
      this.rules = changes.apiRules.newValue || [];
    }
    if (changes.isEnabled) {
      this.isEnabled = changes.isEnabled.newValue !== false;
    }
  }

  async addRule(rule) {
    this.rules.push({
      id: Date.now().toString(),
      enabled: true,
      ...rule
    });
    await this.saveRules();
  }

  async updateRule(ruleId, updates) {
    const index = this.rules.findIndex(r => r.id === ruleId);
    if (index >= 0) {
      this.rules[index] = { ...this.rules[index], ...updates };
      await this.saveRules();
    }
  }

  async deleteRule(ruleId) {
    this.rules = this.rules.filter(r => r.id !== ruleId);
    await this.saveRules();
  }

  async saveRules() {
    await chrome.storage.local.set({ apiRules: this.rules });
  }

  async toggleEnabled(enabled) {
    this.isEnabled = enabled;
    await chrome.storage.local.set({ isEnabled: enabled });
  }

  getCapturedRequests() {
    return Array.from(this.capturedRequests.values());
  }

  getRequestById(requestId) {
    return this.capturedRequests.get(requestId);
  }
}

// Initialize the API request modifier
const apiModifier = new APIRequestModifier();

// Listen for messages from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'getRules':
      sendResponse({ rules: apiModifier.rules, isEnabled: apiModifier.isEnabled });
      break;
    case 'addRule':
      apiModifier.addRule(message.rule).then(() => {
        sendResponse({ success: true });
      });
      return true; // Keep message channel open for async response
    case 'updateRule':
      apiModifier.updateRule(message.ruleId, message.updates).then(() => {
        sendResponse({ success: true });
      });
      return true;
    case 'deleteRule':
      apiModifier.deleteRule(message.ruleId).then(() => {
        sendResponse({ success: true });
      });
      return true;
    case 'toggleEnabled':
      apiModifier.toggleEnabled(message.enabled).then(() => {
        sendResponse({ success: true });
      });
      return true;
    case 'getCapturedRequests':
      sendResponse({ requests: apiModifier.getCapturedRequests() });
      break;
    case 'getRequestById':
      sendResponse({ request: apiModifier.getRequestById(message.requestId) });
      break;
    case 'parseCurl':
      const parsedCurl = apiModifier.parseCurlCommand(message.curlCommand);
      sendResponse({ parsed: parsedCurl });
      break;
  }
});
