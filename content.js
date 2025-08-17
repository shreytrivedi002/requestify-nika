// Content script for API Request Modifier
class ContentScript {
  constructor() {
    this.isEnabled = true;
    this.rules = [];
    this.init();
  }

  async init() {
    await this.loadData();
    this.setupMessageListener();
    this.injectNetworkIndicators();
  }

  async loadData() {
    try {
      const response = await this.sendMessage({ action: 'getRules' });
      this.rules = response.rules || [];
      this.isEnabled = response.isEnabled !== false;
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      switch (message.action) {
        case 'openDevTools':
          // This could be used to highlight network requests in DevTools
          console.log('DevTools should be opened');
          break;
      }
    });
  }

  injectNetworkIndicators() {
    // Create a style element to inject CSS for network indicators
    const style = document.createElement('style');
    style.textContent = `
      .api-modifier-indicator {
        position: fixed;
        top: 10px;
        right: 10px;
        background: #4285f4;
        color: white;
        padding: 8px 12px;
        border-radius: 4px;
        font-size: 12px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        z-index: 10000;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        display: none;
      }
      
      .api-modifier-indicator.show {
        display: block;
      }
      
      .api-modifier-indicator.modified {
        background: #f57c00;
      }
      
      .api-modifier-indicator.blocked {
        background: #d32f2f;
      }
    `;
    document.head.appendChild(style);

    // Create the indicator element
    const indicator = document.createElement('div');
    indicator.className = 'api-modifier-indicator';
    indicator.id = 'api-modifier-indicator';
    indicator.textContent = 'API Modifier Active';
    document.body.appendChild(indicator);

    // Show indicator if extension is enabled
    if (this.isEnabled) {
      this.showIndicator();
    }
  }

  showIndicator(type = 'active') {
    const indicator = document.getElementById('api-modifier-indicator');
    if (indicator) {
      indicator.className = `api-modifier-indicator show ${type}`;
      
      // Hide after 3 seconds
      setTimeout(() => {
        indicator.className = 'api-modifier-indicator';
      }, 3000);
    }
  }

  // Method to be called when a request is modified
  onRequestModified(url, rule) {
    console.log('Request modified:', url, rule);
    this.showIndicator('modified');
  }

  // Method to be called when a request is blocked
  onRequestBlocked(url, rule) {
    console.log('Request blocked:', url, rule);
    this.showIndicator('blocked');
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

// Initialize the content script
const contentScript = new ContentScript();

// Expose methods for potential use by other scripts
window.apiModifier = {
  onRequestModified: (url, rule) => contentScript.onRequestModified(url, rule),
  onRequestBlocked: (url, rule) => contentScript.onRequestBlocked(url, rule)
};
