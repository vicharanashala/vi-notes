const BASE_URL = 'http://localhost:5000/api/auth'

// call the register endpoint
export async function registerUser(email: string, password: string) {
  const res = await fetch(`${BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })

  const data = await res.json()
  return { ok: res.ok, message: data.message }
}

// call the login endpoint
export async function loginUser(email: string, password: string) {
  const res = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })

  const data = await res.json()

  // if login worked, save the token so user stays logged in
  if (res.ok && data.token) {
    localStorage.setItem('token', data.token)
  }

  return { ok: res.ok, message: data.message }
}