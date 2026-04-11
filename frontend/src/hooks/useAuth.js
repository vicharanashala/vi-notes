import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { authAPI } from '../services/api'

export function useAuth() {
  const { user, token, loading, login, logout } = useContext(AuthContext)

  const register = async (email, password) => {
    try {
      const response = await authAPI.register(email, password)
      login(response.data)
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Registration failed')
    }
  }

  const loginUser = async (email, password) => {
    try {
      const response = await authAPI.login(email, password)
      login(response.data)
      return response.data
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Login failed')
    }
  }

  return {
    user,
    token,
    loading,
    register,
    login: loginUser,
    logout
  }
}
