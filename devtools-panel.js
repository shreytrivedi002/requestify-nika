// DevTools panel JavaScript
class DevToolsPanel {
  constructor() {
    this.rules = [];
    this.isEnabled = true;
    this.init();
  }

  async init() {
    this.setupEventListeners();
    await this.loadData();
    this.renderRules();
  }

  setupEventListeners() {
    // Enable/disable toggle
    document.getElementById('enableToggle').addEventListener('change', (e) => {
      this.toggleEnabled(e.target.checked);
    });

    // Rule form submission
    document.getElementById('ruleForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.addRule();
    });

    // Show/hide modification fields based on action
    document.getElementById('ruleAction').addEventListener('change', (e) => {
      const modificationFields = document.getElementById('modificationFields');
      modificationFields.style.display = e.target.value === 'modify' ? 'block' : 'none';
    });

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchTab(e.target.dataset.tab);
      });
    });

    // Network request selection
    document.getElementById('refreshNetworkRequests').addEventListener('click', () => {
      this.loadNetworkRequests();
    });

    // Network rule form
    document.getElementById('addNetworkRule').addEventListener('click', () => {
      this.addNetworkRule();
    });

    // cURL parsing
    document.getElementById('parseCurl').addEventListener('click', () => {
      this.parseCurlCommand();
    });

    // cURL rule form
    document.getElementById('addCurlRule').addEventListener('click', () => {
      this.addCurlRule();
    });

    // Show/hide modification fields for network rules
    document.getElementById('networkRuleAction').addEventListener('change', (e) => {
      const modificationFields = document.getElementById('networkModificationFields');
      modificationFields.style.display = e.target.value === 'modify' ? 'block' : 'none';
    });

    // Show/hide modification fields for cURL rules
    document.getElementById('curlRuleAction').addEventListener('change', (e) => {
      const modificationFields = document.getElementById('curlModificationFields');
      modificationFields.style.display = e.target.value === 'modify' ? 'block' : 'none';
    });
  }

  async loadData() {
    try {
      const response = await this.sendMessage({ action: 'getRules' });
      this.rules = response.rules || [];
      this.isEnabled = response.isEnabled !== false;
      
      // Update UI
      document.getElementById('enableToggle').checked = this.isEnabled;
      this.updateStatusIndicator();
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');

    // Load data for specific tabs
    if (tabName === 'network') {
      this.loadNetworkRequests();
    }
  }

  async loadNetworkRequests() {
    const networkRequests = document.getElementById('networkRequests');
    networkRequests.innerHTML = '<div class="loading">Loading network requests...</div>';

    try {
      const response = await this.sendMessage({ action: 'getCapturedRequests' });
      const requests = response.requests || [];

      if (requests.length === 0) {
        networkRequests.innerHTML = '<div class="loading">No network requests captured yet. Try refreshing the page and making some API calls.</div>';
        return;
      }

      // Sort requests by timestamp (newest first)
      requests.sort((a, b) => b.timestamp - a.timestamp);

      networkRequests.innerHTML = requests.map(request => `
        <div class="network-request-item" data-request-id="${request.id}">
          <span class="request-method ${request.method.toLowerCase()}">${request.method}</span>
          <span class="request-url">${this.truncateUrl(request.url)}</span>
          <span class="request-status">${request.statusCode}</span>
        </div>
      `).join('');

      // Add click handlers
      document.querySelectorAll('.network-request-item').forEach(item => {
        item.addEventListener('click', () => {
          this.selectNetworkRequest(item.dataset.requestId);
        });
      });
    } catch (error) {
      console.error('Error loading network requests:', error);
      networkRequests.innerHTML = '<div class="loading">Error loading network requests.</div>';
    }
  }

  async selectNetworkRequest(requestId) {
    // Update selection UI
    document.querySelectorAll('.network-request-item').forEach(item => {
      item.classList.remove('selected');
    });
    document.querySelector(`[data-request-id="${requestId}"]`).classList.add('selected');

    try {
      const response = await this.sendMessage({ action: 'getRequestById', requestId });
      const request = response.request;

      if (request) {
        // Populate selected request details
        document.getElementById('selectedUrl').textContent = request.url;
        document.getElementById('selectedMethod').textContent = request.method;
        document.getElementById('selectedStatus').textContent = request.statusCode;

        // Auto-populate rule name
        const url = new URL(request.url);
        const domain = url.hostname;
        const path = url.pathname.split('/').pop() || 'api';
        document.getElementById('networkRuleName').value = `${request.method} ${domain} ${path}`;

        // Show selected request section
        document.getElementById('selectedRequest').style.display = 'block';
      }
    } catch (error) {
      console.error('Error selecting network request:', error);
    }
  }

  async parseCurlCommand() {
    const curlInput = document.getElementById('curlInput').value.trim();
    
    if (!curlInput) {
      alert('Please paste a cURL command first.');
      return;
    }

    try {
      const response = await this.sendMessage({ action: 'parseCurl', curlCommand: curlInput });
      const parsed = response.parsed;

      if (parsed) {
        // Display parsed results
        document.getElementById('curlUrl').textContent = parsed.url;
        document.getElementById('curlMethod').textContent = parsed.method;
        document.getElementById('curlHeaders').textContent = Object.keys(parsed.headers).length > 0 
          ? Object.entries(parsed.headers).map(([k, v]) => `${k}: ${v}`).join(', ')
          : 'None';

        if (parsed.body) {
          document.getElementById('curlBody').textContent = parsed.body;
          document.getElementById('curlBodyItem').style.display = 'block';
        } else {
          document.getElementById('curlBodyItem').style.display = 'none';
        }

        // Auto-populate rule name
        const url = new URL(parsed.url);
        const domain = url.hostname;
        const path = url.pathname.split('/').pop() || 'api';
        document.getElementById('curlRuleName').value = `${parsed.method} ${domain} ${path}`;

        // Show parsed results
        document.getElementById('parsedCurl').style.display = 'block';
      } else {
        alert('Could not parse the cURL command. Please check the format.');
      }
    } catch (error) {
      console.error('Error parsing cURL:', error);
      alert('Error parsing cURL command.');
    }
  }

  async addNetworkRule() {
    const selectedRequest = document.querySelector('.network-request-item.selected');
    if (!selectedRequest) {
      alert('Please select a network request first.');
      return;
    }

    const requestId = selectedRequest.dataset.requestId;
    const ruleName = document.getElementById('networkRuleName').value;
    const ruleType = document.getElementById('networkRuleType').value;
    const ruleAction = document.getElementById('networkRuleAction').value;

    if (!ruleName) {
      alert('Please enter a rule name.');
      return;
    }

    try {
      const response = await this.sendMessage({ action: 'getRequestById', requestId });
      const request = response.request;

      if (request) {
        const rule = {
          name: ruleName,
          urlPattern: request.url,
          type: ruleType,
          action: ruleAction
        };

        if (ruleAction === 'modify') {
          rule.requestModifications = {};
          rule.responseModifications = {};

          const requestHeaders = document.getElementById('networkRequestHeaders').value;
          if (requestHeaders.trim()) {
            try {
              rule.requestModifications.headers = JSON.parse(requestHeaders);
            } catch (error) {
              alert('Invalid JSON in request headers');
              return;
            }
          }

          const requestBody = document.getElementById('networkRequestBody').value;
          if (requestBody.trim()) {
            try {
              rule.requestModifications.body = JSON.parse(requestBody);
            } catch (error) {
              alert('Invalid JSON in request body');
              return;
            }
          }

          const responseHeaders = document.getElementById('networkResponseHeaders').value;
          if (responseHeaders.trim()) {
            try {
              rule.responseModifications.headers = JSON.parse(responseHeaders);
            } catch (error) {
              alert('Invalid JSON in response headers');
              return;
            }
          }
        }

        await this.sendMessage({ action: 'addRule', rule });
        await this.loadData();
        this.renderRules();
        
        // Reset form
        document.getElementById('selectedRequest').style.display = 'none';
        document.getElementById('networkRuleName').value = '';
        alert('Rule added successfully!');
      }
    } catch (error) {
      console.error('Error adding network rule:', error);
      alert('Error adding rule');
    }
  }

  async addCurlRule() {
    const curlInput = document.getElementById('curlInput').value.trim();
    const ruleName = document.getElementById('curlRuleName').value;
    const ruleType = document.getElementById('curlRuleType').value;
    const ruleAction = document.getElementById('curlRuleAction').value;

    if (!curlInput || !ruleName) {
      alert('Please paste a cURL command and enter a rule name.');
      return;
    }

    try {
      const response = await this.sendMessage({ action: 'parseCurl', curlCommand: curlInput });
      const parsed = response.parsed;

      if (parsed) {
        const rule = {
          name: ruleName,
          urlPattern: parsed.url,
          type: ruleType,
          action: ruleAction
        };

        if (ruleAction === 'modify') {
          rule.requestModifications = {};
          rule.responseModifications = {};

          // Add parsed headers
          if (Object.keys(parsed.headers).length > 0) {
            rule.requestModifications.headers = parsed.headers;
          }

          // Add parsed body
          if (parsed.body) {
            try {
              rule.requestModifications.body = JSON.parse(parsed.body);
            } catch (error) {
              // If not JSON, store as string
              rule.requestModifications.body = parsed.body;
            }
          }

          // Add user modifications
          const requestHeaders = document.getElementById('curlRequestHeaders').value;
          if (requestHeaders.trim()) {
            try {
              const userHeaders = JSON.parse(requestHeaders);
              rule.requestModifications.headers = { ...rule.requestModifications.headers, ...userHeaders };
            } catch (error) {
              alert('Invalid JSON in request headers');
              return;
            }
          }

          const requestBody = document.getElementById('curlRequestBody').value;
          if (requestBody.trim()) {
            try {
              const userBody = JSON.parse(requestBody);
              rule.requestModifications.body = { ...rule.requestModifications.body, ...userBody };
            } catch (error) {
              alert('Invalid JSON in request body');
              return;
            }
          }

          const responseHeaders = document.getElementById('curlResponseHeaders').value;
          if (responseHeaders.trim()) {
            try {
              rule.responseModifications.headers = JSON.parse(responseHeaders);
            } catch (error) {
              alert('Invalid JSON in response headers');
              return;
            }
          }
        }

        await this.sendMessage({ action: 'addRule', rule });
        await this.loadData();
        this.renderRules();
        
        // Reset form
        document.getElementById('parsedCurl').style.display = 'none';
        document.getElementById('curlInput').value = '';
        document.getElementById('curlRuleName').value = '';
        alert('Rule added successfully!');
      } else {
        alert('Could not parse the cURL command.');
      }
    } catch (error) {
      console.error('Error adding cURL rule:', error);
      alert('Error adding rule');
    }
  }

  truncateUrl(url) {
    if (url.length > 60) {
      return url.substring(0, 60) + '...';
    }
    return url;
  }

  async toggleEnabled(enabled) {
    try {
      await this.sendMessage({ action: 'toggleEnabled', enabled });
      this.isEnabled = enabled;
      this.updateStatusIndicator();
    } catch (error) {
      console.error('Error toggling enabled state:', error);
    }
  }

  async addRule() {
    const formData = this.getFormData();
    
    if (!formData.name || !formData.urlPattern) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await this.sendMessage({ action: 'addRule', rule: formData });
      await this.loadData();
      this.renderRules();
      this.resetForm();
    } catch (error) {
      console.error('Error adding rule:', error);
      alert('Error adding rule');
    }
  }

  async deleteRule(ruleId) {
    if (!confirm('Are you sure you want to delete this rule?')) {
      return;
    }

    try {
      await this.sendMessage({ action: 'deleteRule', ruleId });
      await this.loadData();
      this.renderRules();
    } catch (error) {
      console.error('Error deleting rule:', error);
      alert('Error deleting rule');
    }
  }

  async toggleRule(ruleId, enabled) {
    try {
      await this.sendMessage({ action: 'updateRule', ruleId, updates: { enabled } });
      await this.loadData();
      this.renderRules();
    } catch (error) {
      console.error('Error updating rule:', error);
    }
  }

  getFormData() {
    const rule = {
      name: document.getElementById('ruleName').value,
      urlPattern: document.getElementById('urlPattern').value,
      type: document.getElementById('ruleType').value,
      action: document.getElementById('ruleAction').value
    };

    if (rule.action === 'modify') {
      rule.requestModifications = {};
      rule.responseModifications = {};

      // Parse request headers
      const requestHeaders = document.getElementById('requestHeaders').value;
      if (requestHeaders.trim()) {
        try {
          rule.requestModifications.headers = JSON.parse(requestHeaders);
        } catch (error) {
          alert('Invalid JSON in request headers');
          return null;
        }
      }

      // Parse request body
      const requestBody = document.getElementById('requestBody').value;
      if (requestBody.trim()) {
        try {
          rule.requestModifications.body = JSON.parse(requestBody);
        } catch (error) {
          alert('Invalid JSON in request body');
          return null;
        }
      }

      // Parse response headers
      const responseHeaders = document.getElementById('responseHeaders').value;
      if (responseHeaders.trim()) {
        try {
          rule.responseModifications.headers = JSON.parse(responseHeaders);
        } catch (error) {
          alert('Invalid JSON in response headers');
          return null;
        }
      }
    }

    return rule;
  }

  resetForm() {
    document.getElementById('ruleForm').reset();
    document.getElementById('modificationFields').style.display = 'none';
  }

  renderRules() {
    const rulesList = document.getElementById('rulesList');
    
    if (this.rules.length === 0) {
      rulesList.innerHTML = `
        <div class="empty-state">
          <p>No rules configured yet.</p>
          <p>Add a rule above to start modifying API requests.</p>
        </div>
      `;
      return;
    }

    rulesList.innerHTML = this.rules.map(rule => `
      <div class="rule-item">
        <div class="rule-info">
          <div class="rule-name">${rule.name}</div>
          <div class="rule-pattern">${rule.urlPattern} (${rule.type})</div>
        </div>
        <div class="rule-actions">
          <label class="toggle-switch">
            <input type="checkbox" ${rule.enabled ? 'checked' : ''} 
                   onchange="devToolsPanel.toggleRule('${rule.id}', this.checked)">
            <span class="slider"></span>
          </label>
          <button class="btn btn-danger" onclick="devToolsPanel.deleteRule('${rule.id}')">
            Delete
          </button>
        </div>
      </div>
    `).join('');
  }

  updateStatusIndicator() {
    const indicator = document.getElementById('statusIndicator');
    indicator.className = `network-indicator ${this.isEnabled ? '' : 'inactive'}`;
  }

  sendMessage(message) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(response);
        }
      });
    });
  }
}

// Initialize the DevTools panel
const devToolsPanel = new DevToolsPanel();
