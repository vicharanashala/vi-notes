import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { loginUser } from '../api/auth'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleLogin() {
    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    const result = await loginUser(email, password)

    if (result.ok) {
      navigate('/editor')  // go to editor on success
    } else {
      setError(result.message)
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '100px auto', padding: '20px' }}>
      <h2>Login to Vi-Notes</h2>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ display: 'block', width: '100%', marginBottom: '10px', padding: '8px' }}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ display: 'block', width: '100%', marginBottom: '10px', padding: '8px' }}
      />

      {/* show error if any */}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <button
        onClick={handleLogin}
        style={{ width: '100%', padding: '10px', cursor: 'pointer' }}
      >
        Login
      </button>

      <p style={{ marginTop: '15px' }}>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  )
}

export default Login