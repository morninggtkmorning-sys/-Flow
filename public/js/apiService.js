/**
 * ============================================================================
 * School Flow - Client API Service
 * File: apiService.js
 * Description: Network requests, Retry Mechanism, Base64 Uploader & Cache Manager
 * ============================================================================
 */

class ApiService {
  constructor() {
    this.baseUrl = window.APP_CONFIG.GAS_WEB_APP_URL;
    this.maxRetries = 3;
    this.retryDelayMs = 1500;
  }

  /**
   * Universal fetch wrapper with auto retry & error handling
   */
  async request(action, method = 'GET', data = null, attempt = 1) {
    // Update UI sync status to SYNCING
    this.emitSyncStatus('syncing');

    let url = `${this.baseUrl}?action=${encodeURIComponent(action)}`;
    if (method === 'GET' && data) {
      Object.keys(data).forEach(key => {
        url += `&${encodeURIComponent(key)}=${encodeURIComponent(data[key])}`;
      });
    }

    const fetchOptions = {
      method: method,
      mode: 'cors'
    };

    if (method === 'POST') {
      fetchOptions.body = JSON.stringify({ action, ...data });
      fetchOptions.headers = { 'Content-Type': 'text/plain;charset=utf-8' };
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout
      fetchOptions.signal = controller.signal;

      const response = await fetch(url, fetchOptions);
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const json = await response.json();
      if (!json.success && json.error) {
        throw new Error(json.error);
      }

      // Successful response
      this.emitSyncStatus('online');
      return json;

    } catch (err) {
      console.warn(`[ApiService] Request attempt ${attempt} failed for action '${action}':`, err.message);

      if (attempt < this.maxRetries && navigator.onLine) {
        await new Promise(res => setTimeout(res, this.retryDelayMs * attempt));
        return this.request(action, method, data, attempt + 1);
      }

      // If offline or retries exhausted
      if (!navigator.onLine) {
        this.emitSyncStatus('offline');
      } else {
        this.emitSyncStatus('online');
      }
      throw err;
    }
  }

  /**
   * Helper to convert File object to Base64 String
   */
  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  }

  /**
   * Upload file to Google Drive via GAS API
   */
  async uploadFileToDrive(file, folderType = 'images') {
    const base64Str = await this.fileToBase64(file);
    return await this.request('uploadFile', 'POST', {
      file_base64: base64Str,
      file_name: file.name,
      mime_type: file.type,
      folder_type: folderType
    });
  }

  /**
   * Broadcast sync status updates to UI
   */
  emitSyncStatus(status) {
    const event = new CustomEvent('syncStatusChange', { detail: { status } });
    window.dispatchEvent(event);
  }
}

window.apiService = new ApiService();
