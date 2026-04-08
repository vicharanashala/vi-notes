const { contextBridge } = require("electron");

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

async function request(path, options = {}) {
  const response = await fetch(http://localhost:4173${path}, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: Bearer ${options.token} } : {}),
      ...(options.headers || {})
    },
    method: options.method || "GET",
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  return parseResponse(response);
}

contextBridge.exposeInMainWorld("viNotes", {
  register: async (payload) =>
    request("/api/auth/register", {
      method: "POST",
      body: payload
    }),
  login: async (payload) =>
    request("/api/auth/login", {
      method: "POST",
      body: payload
    }),
  getCurrentUser: async (token) =>
    request("/api/auth/me", {
      token
    }),
  analyzeSession: async (payload) => {
    const data = await request("/api/analyze", {
      method: "POST",
      body: payload
    });
    return data;
  },
  saveSession: async (token, payload) =>
    request("/api/sessions", {
      method: "POST",
      token,
      body: payload
    }),
  listSessions: async (token) =>
    request("/api/sessions", {
      token
    })
});