# Requestify Nika Chrome Extension

A powerful Chrome extension that allows you to modify API requests and responses in flight using custom rules. Perfect for testing, debugging, and API development.

## Features

- **Request/Response Modification**: Modify headers, body, and other request/response properties
- **Request Blocking**: Block specific API requests based on URL patterns
- **DevTools Integration**: Full integration with Chrome DevTools for easy rule management
- **Real-time Indicators**: Visual indicators when requests are modified or blocked
- **Rule Management**: Create, edit, enable/disable, and delete rules
- **Pattern Matching**: Support for wildcard patterns and regex-like URL matching

## Installation

### Development Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the `chrome-api-modifier` folder
5. The extension should now appear in your extensions list as "Requestify Nika"

### Icon Setup

The extension comes with professionally designed icons that represent API interception with a shield and arrows design. The icons are automatically generated and include:
- `icons/icon16.png` (16x16 pixels)
- `icons/icon48.png` (48x48 pixels)  
- `icons/icon128.png` (128x128 pixels)

The icons feature a blue gradient background with a green shield and white arrows representing request/response flow.

## Usage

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

## Architecture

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
└── README.md                  # This file
```

### Key Components

1. **Background Script** (`background.js`): Handles web request interception and modification
2. **DevTools Panel**: Provides UI for rule management within Chrome DevTools
3. **Popup**: Quick access to enable/disable and basic stats
4. **Content Script**: Injects visual indicators into web pages

### Request Flow

1. Web request is initiated
2. Background script intercepts the request
3. Rules are evaluated against the request URL
4. If a matching rule is found, modifications are applied
5. Modified request continues or is blocked
6. Visual indicators are shown if enabled

## Development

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

## Permissions

The extension requires the following permissions:

- `webRequest`: To intercept and modify network requests
- `webRequestBlocking`: To block requests
- `storage`: To save rules and settings
- `activeTab`: To interact with the current tab
- `scripting`: To inject content scripts
- `<all_urls>`: To work with all websites

## Limitations

- Only works with HTTP/HTTPS requests (not WebSocket or other protocols)
- Response body modification is not supported in Manifest V3
- Some complex request modifications may require additional handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or feature requests, please create an issue in the repository.
