import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { registerUser } from '../api/auth'

function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  async function handleRegister() {
    if (!email || !password) {
      setMessage('Please fill in all fields')
      return
    }

    const result = await registerUser(email, password)

    if (result.ok) {
      setMessage('Registered successfully! Redirecting...')
      // wait 1 second then go to login
      setTimeout(() => navigate('/login'), 1000)
    } else {
      setMessage(result.message)
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '100px auto', padding: '20px' }}>
      <h2>Create an Account</h2>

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

      {message && <p style={{ color: 'green' }}>{message}</p>}

      <button
        onClick={handleRegister}
        style={{ width: '100%', padding: '10px', cursor: 'pointer' }}
      >
        Register
      </button>

      <p style={{ marginTop: '15px' }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  )
}

export default Register