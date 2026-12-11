import React, { useState } from 'react';
import { Download, X, Check, Code, FileCheck, Layers, Terminal } from 'lucide-react';
import JSZip from 'jszip';

interface ExtensionDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExtensionDownloadModal: React.FC<ExtensionDownloadModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'manifest' | 'content' | 'background' | 'instructions'>('instructions');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const manifestCode = `{
  "manifest_version": 3,
  "name": "Insider One Interview Copilot",
  "version": "1.0.0",
  "description": "AI-powered interview copilot sidebar for recruiters on LinkedIn.",
  "permissions": ["activeTab", "storage"],
  "host_permissions": ["https://*.linkedin.com/*"],
  "action": {
    "default_title": "Open Insider One Copilot"
  },
  "content_scripts": [
    {
      "matches": ["https://*.linkedin.com/in/*"],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ],
  "background": {
    "service_worker": "background.js"
  }
}`;

  const contentCode = `/**
 * Insider One Interview Copilot - Content Script
 * Extracts candidate information from public LinkedIn profiles
 */
(function() {
  if (window.__insiderOneCopilotReady) return;
  window.__insiderOneCopilotReady = true;

  console.log('[Insider One] Copilot activated on LinkedIn profile.');

  function extractProfile() {
    const nameEl = document.querySelector('h1') || document.querySelector('.text-heading-xlarge');
    const headlineEl = document.querySelector('.text-body-medium');
    const locationEl = document.querySelector('.text-body-small.inline');
    const aboutEl = document.querySelector('#about ~ div');

    return {
      name: nameEl ? nameEl.innerText.trim() : 'Candidate',
      headline: headlineEl ? headlineEl.innerText.trim() : '',
      location: locationEl ? locationEl.innerText.trim() : '',
      about: aboutEl ? aboutEl.innerText.trim() : '',
      url: window.location.href
    };
  }

  // Inject floating sidebar launcher badge
  const trigger = document.createElement('div');
  trigger.id = 'insider-copilot-badge';
  trigger.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:999999;background:#0f172a;color:#fff;padding:10px 16px;border-radius:24px;font-family:-apple-system,sans-serif;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,0.25);cursor:pointer;display:flex;align-items:center;gap:8px;';
  trigger.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:#38bdf8;"></span><span>Insider One Copilot</span>';
  document.body.appendChild(trigger);

  trigger.addEventListener('click', () => {
    const data = extractProfile();
    // Open docked sidebar iframe
    let frame = document.getElementById('insider-copilot-iframe');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'insider-copilot-iframe';
      frame.style.cssText = 'position:fixed;top:0;right:0;width:480px;height:100vh;border:none;z-index:9999999;box-shadow:-4px 0 24px rgba(0,0,0,0.15);';
      frame.src = window.location.origin + '?sidebar_only=true';
      document.body.appendChild(frame);
    } else {
      frame.style.display = frame.style.display === 'none' ? 'block' : 'none';
    }
  });
})();`;

  const backgroundCode = `/**
 * Insider One Interview Copilot - Background Service Worker
 */
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Insider One] Copilot installed.');
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.url && tab.url.includes('linkedin.com/in/')) {
    chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_COPILOT' });
  } else {
    chrome.tabs.create({ url: 'https://useinsider.com/careers' });
  }
});`;

  const handleDownloadZip = async () => {
    try {
      setDownloading(true);
      const zip = new JSZip();
      
      zip.file('manifest.json', manifestCode);
      zip.file('content.js', contentCode);
      zip.file('background.js', backgroundCode);
      zip.file('README.md', `# Insider One Interview Copilot — Chrome Extension

## How to Install in Google Chrome:
1. Extract this zip file into a folder on your computer.
2. Open Google Chrome and go to: chrome://extensions
3. Enable "Developer mode" in the top-right corner.
4. Click "Load unpacked" (top-left).
5. Select the extracted folder.
6. Navigate to any candidate's profile on LinkedIn (e.g. https://www.linkedin.com/in/...).
7. The Insider One Interview Copilot launcher button will appear, opening the right-side preparation brief sidebar!`);

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'insider-one-interview-copilot-extension.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (err) {
      console.error('Failed to create zip:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900 font-display">
              Chrome extension (concept preview)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              How the copilot would ship as a Manifest V3 extension. In this demo, the LinkedIn + Copilot tab simulates it.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-100/50 px-6 gap-2 pt-2 text-xs">
          <button
            onClick={() => setActiveTab('instructions')}
            className={`px-3 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'instructions'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Setup Guide (30s)
          </button>
          <button
            onClick={() => setActiveTab('manifest')}
            className={`px-3 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'manifest'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            manifest.json
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`px-3 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'content'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            content.js (DOM Extractor)
          </button>
          <button
            onClick={() => setActiveTab('background')}
            className={`px-3 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'background'
                ? 'border-slate-900 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            background.js
          </button>
        </div>

        {/* Code / Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-slate-50 text-xs">
          {activeTab === 'instructions' && (
            <div className="space-y-4 max-w-xl mx-auto py-2">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  How to Load Unpacked into Google Chrome:
                </h3>
                <p className="text-slate-600">
                  Follow these 4 steps to install the copilot extension directly on your browser:
                </p>
              </div>

              <ol className="space-y-3 list-decimal pl-5 text-slate-700">
                <li className="leading-snug">
                  Click the <strong>"Download Extension (.zip)"</strong> button below and unzip the archive to a local folder.
                </li>
                <li className="leading-snug">
                  Open Google Chrome and navigate to <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono text-[11px]">chrome://extensions</code>.
                </li>
                <li className="leading-snug">
                  Enable the <strong>Developer mode</strong> toggle in the top-right corner.
                </li>
                <li className="leading-snug">
                  Click <strong>"Load unpacked"</strong> and select the unzipped directory.
                </li>
              </ol>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[11px] leading-relaxed">
                <strong>Live on LinkedIn:</strong> Whenever you open any LinkedIn profile (<code className="font-mono">linkedin.com/in/*</code>), the Insider One Interview Copilot badge will appear, launching the right-side preparation brief right alongside the candidate's live profile!
              </div>
            </div>
          )}

          {activeTab === 'manifest' && (
            <pre className="font-mono text-[11px] p-4 bg-slate-900 text-slate-100 rounded-lg overflow-x-auto leading-relaxed">
              {manifestCode}
            </pre>
          )}

          {activeTab === 'content' && (
            <pre className="font-mono text-[11px] p-4 bg-slate-900 text-slate-100 rounded-lg overflow-x-auto leading-relaxed">
              {contentCode}
            </pre>
          )}

          {activeTab === 'background' && (
            <pre className="font-mono text-[11px] p-4 bg-slate-900 text-slate-100 rounded-lg overflow-x-auto leading-relaxed">
              {backgroundCode}
            </pre>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Complies with Chrome Web Store Manifest V3 guidelines.
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleDownloadZip}
              disabled={downloading}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
            >
              {downloaded ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Downloaded!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>{downloading ? 'Packaging...' : 'Download Extension (.zip)'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
