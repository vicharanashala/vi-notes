import { contextBridge } from "electron";

contextBridge.exposeInMainWorld("viNotes", {
  platform: process.platform
});
