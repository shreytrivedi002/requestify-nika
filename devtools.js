// DevTools script for API Request Modifier
chrome.devtools.panels.create(
  "Requestify Nika",
  "icons/icon16.png",
  "devtools-panel.html",
  (panel) => {
    console.log("API Modifier panel created");
  }
);
