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
