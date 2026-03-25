// Register.tsx - simple registration form

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

function Register() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleRegister = async () => {
        // basic validation
        if (!email || !password) {
            setError('Please fill in all fields')
            return
        }

        try {
            await axios.post('http://localhost:5000/api/auth/register', {
                email,
                password
            })

            // registration successful, go to login
            navigate('/login')

        } catch (err: any) {
            setError(err.response?.data?.message || 'Something went wrong')
        }
    }

    return (
        <div className="form-container">
            <h2>Create Account</h2>

            <div className="form-group">
                <label>Email</label>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            <div className="form-group">
                <label>Password</label>
                <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            {error && <p className="error-msg">{error}</p>}

            <button className="btn" onClick={handleRegister}>
                Register
            </button>

            <p className="link-text">
                Already have an account? <Link to="/login">Login</Link>
            </p>
        </div>
    )
}

export default Register