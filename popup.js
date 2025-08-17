// Popup JavaScript
class Popup {
  constructor() {
    this.rules = [];
    this.isEnabled = true;
    this.stats = {
      activeRules: 0,
      modifiedRequests: 0
    };
    this.init();
  }

  async init() {
    this.setupEventListeners();
    await this.loadData();
    this.updateUI();
  }

  setupEventListeners() {
    // Enable/disable toggle
    document.getElementById('enableToggle').addEventListener('change', (e) => {
      this.toggleEnabled(e.target.checked);
    });

    // Open DevTools
    document.getElementById('openDevTools').addEventListener('click', (e) => {
      e.preventDefault();
      this.openDevTools();
    });

    // Open settings (could be expanded later)
    document.getElementById('openSettings').addEventListener('click', (e) => {
      e.preventDefault();
      this.openSettings();
    });
  }

  async loadData() {
    try {
      const response = await this.sendMessage({ action: 'getRules' });
      this.rules = response.rules || [];
      this.isEnabled = response.isEnabled !== false;
      
      // Get stats from storage
      const statsResponse = await chrome.storage.local.get(['stats']);
      this.stats = statsResponse.stats || { activeRules: 0, modifiedRequests: 0 };
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  async toggleEnabled(enabled) {
    try {
      await this.sendMessage({ action: 'toggleEnabled', enabled });
      this.isEnabled = enabled;
      this.updateUI();
    } catch (error) {
      console.error('Error toggling enabled state:', error);
    }
  }

  openDevTools() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'openDevTools' });
      }
    });
  }

  openSettings() {
    // For now, just open the DevTools panel
    // This could be expanded to open a separate settings page
    this.openDevTools();
  }

  updateUI() {
    // Update toggle state
    document.getElementById('enableToggle').checked = this.isEnabled;

    // Update status
    const statusContainer = document.getElementById('statusContainer');
    const statusText = document.getElementById('statusText');
    
    if (this.isEnabled) {
      statusContainer.className = 'status enabled';
      statusText.textContent = 'API Modifier is active';
    } else {
      statusContainer.className = 'status disabled';
      statusText.textContent = 'API Modifier is disabled';
    }

    // Update stats
    document.getElementById('activeRules').textContent = this.rules.filter(r => r.enabled).length;
    document.getElementById('modifiedRequests').textContent = this.stats.modifiedRequests || 0;

    // Update rules preview
    this.updateRulesPreview();
  }

  updateRulesPreview() {
    const rulesPreview = document.getElementById('rulesPreview');
    const rulesList = document.getElementById('rulesList');
    
    const activeRules = this.rules.filter(r => r.enabled);
    
    if (activeRules.length === 0) {
      rulesPreview.style.display = 'none';
      return;
    }

    rulesPreview.style.display = 'block';
    
    // Show only the first 3 rules to keep popup compact
    const previewRules = activeRules.slice(0, 3);
    
    rulesList.innerHTML = previewRules.map(rule => `
      <div class="rule-item">
        <div class="rule-name">${rule.name}</div>
        <div class="rule-pattern">${rule.urlPattern}</div>
      </div>
    `).join('');

    if (activeRules.length > 3) {
      rulesList.innerHTML += `
        <div class="rule-item" style="text-align: center; color: #666;">
          +${activeRules.length - 3} more rules
        </div>
      `;
    }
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

// Initialize the popup
const popup = new Popup();
