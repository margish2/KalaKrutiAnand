/**
 * Debug Utilities
 * Advanced debugging and development tools
 */

export const Debug = {
  enabled: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',

  // Initialize debug mode
  init() {
    if (!this.enabled) return;

    console.log('%c🔧 DEBUG MODE ENABLED', 'color: #ff6b6b; font-size: 16px; font-weight: bold;');
    
    // Add debug panel to page
    this.createDebugPanel();
    
    // Monitor performance
    this.monitorPerformance();
    
    // Track module loading
    this.trackModuleLoading();
  },

  // Create floating debug panel
  createDebugPanel() {
    const panel = document.createElement('div');
    panel.id = 'debug-panel';
    panel.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: rgba(0, 0, 0, 0.9);
      color: #00ff00;
      padding: 15px;
      border-radius: 8px;
      font-family: 'Courier New', monospace;
      font-size: 12px;
      z-index: 999999;
      max-width: 300px;
      max-height: 400px;
      overflow-y: auto;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
    `;
    
    panel.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <strong style="color: #00ff00;">🔧 Debug Panel</strong>
        <button onclick="document.getElementById('debug-panel').style.display='none'" 
                style="background: #ff6b6b; color: white; border: none; padding: 2px 8px; border-radius: 4px; cursor: pointer;">
          ✕
        </button>
      </div>
      <div id="debug-content"></div>
    `;
    
    document.body.appendChild(panel);
    
    // Add toggle button
    const toggle = document.createElement('button');
    toggle.id = 'debug-toggle';
    toggle.innerHTML = '🔧';
    toggle.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #ff6b6b;
      color: white;
      border: none;
      padding: 10px 15px;
      border-radius: 50%;
      cursor: pointer;
      z-index: 999998;
      font-size: 20px;
      display: none;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
    `;
    toggle.onclick = () => {
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      toggle.style.display = 'none';
    };
    
    document.body.appendChild(toggle);
    
    // Show toggle when panel is hidden
    panel.addEventListener('DOMNodeInserted', () => {
      if (panel.style.display === 'none') {
        toggle.style.display = 'block';
      }
    });
  },

  // Log to debug panel
  log(message, type = 'info') {
    if (!this.enabled) return;
    
    const content = document.getElementById('debug-content');
    if (!content) return;
    
    const colors = {
      info: '#00ff00',
      warn: '#ffaa00',
      error: '#ff6b6b',
      success: '#51cf66',
    };
    
    const entry = document.createElement('div');
    entry.style.cssText = `
      margin: 5px 0;
      padding: 5px;
      border-left: 3px solid ${colors[type] || colors.info};
      padding-left: 8px;
    `;
    entry.innerHTML = `<span style="color: #888;">${new Date().toLocaleTimeString()}</span> ${message}`;
    
    content.appendChild(entry);
    content.scrollTop = content.scrollHeight;
  },

  // Monitor performance metrics
  monitorPerformance() {
    if (!this.enabled) return;
    
    // Monitor page load time
    window.addEventListener('load', () => {
      const perfData = performance.timing;
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
      const domReadyTime = perfData.domContentLoadedEventEnd - perfData.navigationStart;
      
      this.log(`📊 Page Load: ${pageLoadTime}ms`, 'info');
      this.log(`📊 DOM Ready: ${domReadyTime}ms`, 'info');
    });
    
    // Monitor long tasks
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.duration > 50) {
              this.log(`⚠️ Long Task: ${entry.duration.toFixed(2)}ms`, 'warn');
            }
          }
        });
        observer.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        console.warn('Long task monitoring not supported');
      }
    }
  },

  // Track module loading
  trackModuleLoading() {
    if (!this.enabled) return;
    
    const loadedModules = new Set();
    
    // Intercept console.log to track module initialization
    const originalLog = console.log;
    console.log = (...args) => {
      const message = args.join(' ');
      
      if (message.includes('initialized') || message.includes('✅')) {
        const match = message.match(/(\w+)\s+(module\s+)?initialized/i);
        if (match) {
          loadedModules.add(match[1]);
          this.log(`✅ Module: ${match[1]}`, 'success');
        }
      }
      
      originalLog.apply(console, args);
    };
  },

  // Check for common issues
  healthCheck() {
    const issues = [];
    
    // Check for missing elements
    const criticalElements = [
      { selector: '[data-section]', name: 'Navigation buttons' },
      { selector: '#cart', name: 'Cart section' },
      { selector: '#catalog', name: 'Catalog section' },
    ];
    
    criticalElements.forEach(({ selector, name }) => {
      const elements = document.querySelectorAll(selector);
      if (elements.length === 0) {
        issues.push(`⚠️ Missing: ${name}`);
      } else {
        console.log(`✅ Found ${elements.length} ${name}`);
      }
    });
    
    // Check for broken images
    const images = document.querySelectorAll('img');
    let brokenImages = 0;
    images.forEach((img) => {
      if (!img.complete || img.naturalHeight === 0) {
        brokenImages++;
      }
    });
    if (brokenImages > 0) {
      issues.push(`⚠️ ${brokenImages} broken images`);
    }
    
    // Check for console errors
    const errorCount = window.errorLog?.length || 0;
    if (errorCount > 0) {
      issues.push(`⚠️ ${errorCount} console errors`);
    }
    
    return {
      healthy: issues.length === 0,
      issues,
    };
  },

  // Export debug info
  exportDebugInfo() {
    const info = {
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
      localStorage: { ...localStorage },
      sessionStorage: { ...sessionStorage },
      errors: window.errorLog || [],
      performance: performance.timing,
    };
    
    console.log('🔍 Debug Info:', info);
    return JSON.stringify(info, null, 2);
  },
};

// Track errors globally
window.errorLog = [];
window.addEventListener('error', (event) => {
  window.errorLog.push({
    message: event.message,
    source: event.filename,
    line: event.lineno,
    column: event.colno,
    error: event.error?.stack,
    timestamp: new Date().toISOString(),
  });
});

window.addEventListener('unhandledrejection', (event) => {
  window.errorLog.push({
    message: 'Unhandled Promise Rejection',
    reason: event.reason,
    timestamp: new Date().toISOString(),
  });
});

// Expose to window for console access
window.Debug = Debug;
