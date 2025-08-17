# Requestify Nika Chrome Extension

A powerful Chrome extension that allows you to modify API requests and responses in flight using custom rules. Perfect for testing, debugging, and API development.

## 🌐 Live Demo

Visit our landing page: **[Requestify Nika](https://yourusername.github.io/requestify-nika/)**

## ✨ Features

- **Request/Response Modification**: Modify headers, body, and other request/response properties
- **Request Blocking**: Block specific API requests based on URL patterns
- **DevTools Integration**: Full integration with Chrome DevTools for easy rule management
- **Real-time Indicators**: Visual indicators when requests are modified or blocked
- **Rule Management**: Create, edit, enable/disable, and delete rules
- **Pattern Matching**: Support for wildcard patterns and regex-like URL matching

## 🚀 Quick Start

### Option 1: Install from Landing Page (Recommended)
1. Visit our [landing page](https://yourusername.github.io/requestify-nika/)
2. Click "Install Extension"
3. Follow the installation instructions

### Option 2: Install from Chrome Web Store
1. Search for "Requestify Nika" in the Chrome Web Store
2. Click "Add to Chrome"
3. Start using immediately

### Option 3: Manual Installation
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `chrome-api-modifier` folder
5. The extension should now appear in your extensions list as "Requestify Nika"

## 📖 Usage

### Basic Usage

1. **Enable the Extension**: Click the extension icon in your browser toolbar and toggle the switch to enable
2. **Open DevTools**: Click "Open DevTools" in the popup or press F12 and look for the "Requestify Nika" tab
3. **Create Rules**: Use the DevTools panel to create modification rules

### Creating Rules

#### Rule Types
- **Request Only**: Modify outgoing requests
- **Response Only**: Modify incoming responses  
- **Both**: Modify both requests and responses

#### Actions
- **Modify**: Change request/response properties
- **Block**: Completely block the request

#### URL Patterns
- Use `*://api.example.com/*` for all protocols and paths
- Use `https://api.example.com/users` for specific endpoints
- Use `*://*.example.com/api/*` for subdomain matching

#### Modifications

**Request Modifications:**
- Headers: JSON object of header name-value pairs
- Body: JSON object to merge with request body

**Response Modifications:**
- Headers: JSON object of header name-value pairs

### Example Rules

#### 1. Add Authentication Header
```json
{
  "name": "Add Auth Header",
  "urlPattern": "*://api.example.com/*",
  "type": "request",
  "action": "modify",
  "requestModifications": {
    "headers": {
      "Authorization": "Bearer your-token-here"
    }
  }
}
```

#### 2. Block Specific Endpoint
```json
{
  "name": "Block Analytics",
  "urlPattern": "*://analytics.example.com/*",
  "type": "request",
  "action": "block"
}
```

#### 3. Modify Response Headers
```json
{
  "name": "Add CORS Headers",
  "urlPattern": "*://api.example.com/*",
  "type": "response",
  "action": "modify",
  "responseModifications": {
    "headers": {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE"
    }
  }
}
```

## 🏗️ Architecture

### Files Structure
```
chrome-api-modifier/
├── manifest.json              # Extension manifest
├── background.js              # Service worker for request interception
├── content.js                 # Content script for page injection
├── popup.html                 # Extension popup UI
├── popup.js                   # Popup functionality
├── devtools.html              # DevTools page
├── devtools.js                # DevTools script
├── devtools-panel.html        # DevTools panel UI
├── devtools-panel.js          # DevTools panel functionality
├── icons/                     # Extension icons
├── index.html                 # Landing page
├── example-rules.json         # Example configurations
├── README.md                  # This file
├── INSTALLATION.md            # Quick setup guide
├── PUBLISHING.md              # Chrome Web Store publishing guide
├── DEPLOYMENT.md              # Landing page deployment guide
└── PRIVACY_POLICY.md          # Privacy policy
```

### Key Components

1. **Background Script** (`background.js`): Handles web request interception and modification
2. **DevTools Panel**: Provides UI for rule management within Chrome DevTools
3. **Popup**: Quick access to enable/disable and basic stats
4. **Content Script**: Injects visual indicators into web pages
5. **Landing Page** (`index.html`): Professional website for extension distribution

### Request Flow

1. Web request is initiated
2. Background script intercepts the request
3. Rules are evaluated against the request URL
4. If a matching rule is found, modifications are applied
5. Modified request continues or is blocked
6. Visual indicators are shown if enabled

## 🌐 Landing Page

The project includes a professional landing page (`index.html`) that serves as an alternative to the Chrome Web Store. Features include:

- **Professional Design**: Modern, responsive layout
- **Direct Download**: Users can download the extension package directly
- **Installation Guide**: Step-by-step installation instructions
- **Feature Showcase**: Highlights all extension capabilities
- **SEO Optimized**: Proper meta tags and structure

### Deployment Options
- **GitHub Pages**: Free hosting with custom domain support
- **Netlify**: Free tier with automatic deployments
- **Vercel**: Free tier with excellent performance
- **Firebase Hosting**: Google's hosting solution

See `DEPLOYMENT.md` for detailed deployment instructions.

## 🛠️ Development

### Adding New Features

1. **New Rule Types**: Modify the `APIRequestModifier` class in `background.js`
2. **UI Enhancements**: Update the DevTools panel HTML/CSS/JS
3. **Additional Modifications**: Extend the modification logic in the background script

### Testing

1. Load the extension in development mode
2. Create test rules for known API endpoints
3. Use browser DevTools to monitor network requests
4. Verify modifications are applied correctly

### Debugging

- Check the browser console for extension logs
- Use Chrome DevTools to inspect the background script
- Monitor the Network tab to see modified requests

## 📦 Distribution

### Chrome Web Store
Follow the guide in `PUBLISHING.md` to publish to the Chrome Web Store.

### Direct Distribution
Use the landing page for direct distribution:
1. Deploy the landing page (see `DEPLOYMENT.md`)
2. Share the URL with users
3. Users can download and install directly

## 🔒 Permissions

The extension requires the following permissions:

- `webRequest`: To intercept and modify network requests
- `webRequestBlocking`: To block requests
- `storage`: To save rules and settings
- `activeTab`: To interact with the current tab
- `scripting`: To inject content scripts
- `<all_urls>`: To work with all websites

## 🛡️ Privacy

- **No Data Collection**: We don't collect, store, or transmit any personal data
- **Local Processing**: All functionality runs locally in your browser
- **Open Source**: Transparent codebase for security review
- **Privacy Policy**: Available in `PRIVACY_POLICY.md`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

- **Documentation**: Check the guides in this repository
- **Issues**: Report bugs on GitHub
- **Discussions**: Join community discussions
- **Email**: Contact us at support@requestify-nika.com

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=yourusername/requestify-nika&type=Date)](https://star-history.com/#yourusername/requestify-nika&Date)

---

**Made with ❤️ for developers who love to tinker with APIs!**
