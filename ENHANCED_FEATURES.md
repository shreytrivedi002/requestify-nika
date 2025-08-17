# 🚀 Enhanced Features - Network Selection & cURL Import

## 📋 Overview

Requestify Nika now includes powerful new features that make it even easier to create API modification rules:

1. **Network Tab Selection**: Select API requests directly from the Network tab
2. **cURL Import**: Paste cURL commands to automatically create rules

## 🎯 Network Tab Selection

### How It Works

The extension automatically captures all network requests and displays them in a user-friendly interface within the DevTools panel.

#### **Features:**
- ✅ **Real-time Capture**: Automatically captures all network requests
- ✅ **Visual Selection**: Click to select any request from the list
- ✅ **Request Details**: View URL, method, status code, and headers
- ✅ **Auto-population**: Automatically fills rule details from selected request
- ✅ **Refresh**: Update the list with latest requests

#### **Usage Steps:**

1. **Open DevTools**
   - Press F12 or right-click → "Inspect"
   - Go to the "Requestify Nika" tab

2. **Switch to Network Tab**
   - Click the "From Network Tab" button
   - Click "Refresh Requests" to load latest requests

3. **Select a Request**
   - Browse through the captured requests
   - Click on any request to select it
   - View request details (URL, method, status)

4. **Create Rule**
   - Rule name is auto-populated
   - Choose rule type and action
   - Add modifications if needed
   - Click "Add Rule from Network Request"

#### **Request Information Displayed:**
- **Method**: GET, POST, PUT, DELETE, PATCH (color-coded)
- **URL**: Full request URL (truncated for display)
- **Status**: HTTP status code
- **Timestamp**: When the request was made

## 🔗 cURL Import

### How It Works

Paste any cURL command and the extension will automatically parse it to extract URL, method, headers, and body data.

#### **Features:**
- ✅ **Smart Parsing**: Automatically extracts all cURL components
- ✅ **Header Support**: Parses `-H` and `--header` options
- ✅ **Body Support**: Parses `-d`, `--data`, and `--data-binary`
- ✅ **Method Detection**: Extracts `-X` and `--request` options
- ✅ **Auto-population**: Fills rule details from parsed cURL

#### **Supported cURL Options:**

| Option | Description | Example |
|--------|-------------|---------|
| `-X`, `--request` | HTTP method | `-X POST` |
| `-H`, `--header` | Request headers | `-H "Content-Type: application/json"` |
| `-d`, `--data` | Request body | `-d '{"name": "John"}'` |
| `--data-binary` | Binary data | `--data-binary @file.json` |

#### **Usage Steps:**

1. **Open DevTools**
   - Press F12 or right-click → "Inspect"
   - Go to the "Requestify Nika" tab

2. **Switch to cURL Tab**
   - Click the "From cURL" button

3. **Paste cURL Command**
   - Paste your cURL command in the text area
   - Click "Parse cURL"

4. **Review Parsed Results**
   - Check the extracted URL, method, headers, and body
   - Verify the parsing is correct

5. **Create Rule**
   - Rule name is auto-populated
   - Choose rule type and action
   - Add additional modifications if needed
   - Click "Add Rule from cURL"

#### **Example cURL Commands:**

**Simple GET Request:**
```bash
curl https://api.example.com/users
```

**POST with Headers and Body:**
```bash
curl -X POST https://api.example.com/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token123" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

**PUT Request with File:**
```bash
curl -X PUT https://api.example.com/users/123 \
  -H "Content-Type: application/json" \
  --data-binary @user-data.json
```

## 🎨 User Interface

### **Tab System**

The DevTools panel now features three tabs for different rule creation methods:

1. **Manual Rule**: Traditional form-based rule creation
2. **From Network Tab**: Select from captured requests
3. **From cURL**: Import from cURL commands

### **Visual Enhancements**

#### **Network Requests List:**
- Color-coded HTTP methods
- Truncated URLs for readability
- Status codes displayed
- Hover effects for better UX
- Selection highlighting

#### **cURL Parsing:**
- Real-time parsing feedback
- Structured display of parsed data
- Error handling for invalid commands
- Auto-population of form fields

## 🔧 Technical Implementation

### **Request Capture**

The extension uses Chrome's `webRequest.onCompleted` API to capture all network requests:

```javascript
chrome.webRequest.onCompleted.addListener(
  this.captureRequest.bind(this),
  { urls: ["<all_urls>"] }
);
```

### **cURL Parsing**

The cURL parser handles multiple formats and options:

```javascript
parseCurlCommand(curlCommand) {
  // Parse URL, method, headers, and body
  // Handle various cURL options
  // Return structured data
}
```

### **Data Storage**

- **Captured Requests**: Stored in memory (last 100 requests)
- **Rules**: Persisted in Chrome storage
- **Settings**: User preferences and configurations

## 📊 Performance Considerations

### **Memory Management**
- Only last 100 requests are kept in memory
- Automatic cleanup of old requests
- Efficient data structures for quick access

### **Parsing Performance**
- Fast cURL parsing with regex optimization
- Minimal impact on browser performance
- Asynchronous processing for large commands

## 🛠️ Advanced Usage

### **Combining Features**

You can combine network selection and cURL import:

1. **Capture a request** from the network tab
2. **Copy the cURL** from browser DevTools
3. **Import via cURL** for more detailed parsing
4. **Add modifications** as needed

### **Bulk Rule Creation**

For multiple similar requests:

1. **Select requests** from network tab
2. **Create rules** for each one
3. **Modify patterns** to match similar URLs
4. **Enable/disable** rules as needed

### **Testing Workflow**

1. **Make API calls** in your application
2. **Capture requests** in network tab
3. **Create modification rules**
4. **Test modifications** with new requests
5. **Refine rules** based on results

## 🔍 Troubleshooting

### **Common Issues**

#### **No Network Requests Showing**
- Ensure the extension is enabled
- Refresh the page and make some API calls
- Click "Refresh Requests" button
- Check if requests are being made to the current tab

#### **cURL Parsing Errors**
- Check cURL command format
- Ensure proper quoting of values
- Verify URL is valid
- Try simpler cURL commands first

#### **Rule Not Working**
- Check if rule is enabled
- Verify URL pattern matches
- Ensure proper JSON format in modifications
- Check browser console for errors

### **Debug Tips**

1. **Use Browser DevTools** to verify request capture
2. **Check Extension Storage** for saved rules
3. **Monitor Network Tab** for modified requests
4. **Review Console Logs** for error messages

## 🎯 Best Practices

### **Network Selection**
- Refresh requests after making API calls
- Use descriptive rule names
- Test rules with similar requests
- Clean up old rules regularly

### **cURL Import**
- Use well-formatted cURL commands
- Test parsing before creating rules
- Verify extracted data is correct
- Add modifications incrementally

### **Rule Management**
- Use descriptive names for rules
- Group related rules together
- Test rules thoroughly
- Document complex modifications

---

**These enhanced features make Requestify Nika even more powerful and user-friendly for API testing and modification! 🚀**
