// Minimal preload (safe bridge if needed later)
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {});