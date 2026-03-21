import { contextBridge, ipcRenderer } from 'electron';

/**
 * Electron IPC Preload Script
 * Safely expose native functionality to renderer process
 */

contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * Send keyboard event data to main process
   */
  sendKeystrokeData: (data: any) =>
    ipcRenderer.invoke('keystroke:data', data),

  /**
   * Listen for keyboard events
   */
  onKeystroke: (callback: any) =>
    ipcRenderer.on('keyboard:event', (event, data) => callback(data)),

  /**
   * Get system information
   */
  getSystemInfo: () => ipcRenderer.invoke('system:info'),

  /**
   * Send data to React app
   */
  sendToApp: (channel: string, data: any) =>
    ipcRenderer.send(channel, data),

  /**
   * Listen for messages from main process
   */
  onFromMain: (channel: string, callback: any) =>
    ipcRenderer.on(channel, (event, data) => callback(data)),
});

/**
 * Extend window interface for TypeScript
 */
declare global {
  interface Window {
    electronAPI: {
      sendKeystrokeData: (data: any) => Promise<any>;
      onKeystroke: (callback: any) => void;
      getSystemInfo: () => Promise<any>;
      sendToApp: (channel: string, data: any) => void;
      onFromMain: (channel: string, callback: any) => void;
    };
  }
}
