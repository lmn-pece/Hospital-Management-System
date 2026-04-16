import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { login as apiLogin } from '../services/api'

interface LoginProps {
  setUser: (user: {
    id: string
    role: 'admin' | 'customer'
    name: string
  } | null) => void
}

const Login: React.FC<LoginProps> = ({ setUser }) => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [isAdmin] = useState(true)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await apiLogin(phone, password, isAdmin)
      login(response.user, response.token)
      setUser(response.user)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      width: '100%',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '1rem'
    }}>
      <div style={{
        maxWidth: '420px',
        width: '100%',
        padding: '2.5rem',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
        backgroundColor: 'white',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        boxSizing: 'border-box'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{
            margin: 0,
            fontSize: '1.8rem',
            fontWeight: '600',
            color: '#333',
            marginBottom: '0.5rem'
          }}>
            请登录
          </h2>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem', display: 'none' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '0.75rem',
              fontSize: '0.9rem',
              fontWeight: '500',
              color: '#555'
            }}>
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={() => {}}
                style={{
                  marginRight: '0.75rem',
                  width: '16px',
                  height: '16px',
                  cursor: 'pointer'
                }}
              />
              店长登录
            </label>
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: '500',
              color: '#555'
            }}>
              账号
            </label>
            <div style={{
              position: 'relative',
              border: '2px solid #646cff',
              borderRadius: '8px',
              transition: 'all 0.3s ease',
              backgroundColor: 'white',
              boxShadow: '0 2px 8px rgba(100, 108, 255, 0.15)',
              overflow: 'hidden'
            }}>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{
                  width: '100%',
                  padding: '1rem 1.25rem',
                  border: 'none',
                  borderRadius: '0',
                  fontSize: '1rem',
                  outline: 'none',
                  backgroundColor: 'white',
                  color: '#333'
                }}
                placeholder="请输入店长账号"
                required
              />
            </div>
          </div>
          
          <div style={{ marginBottom: '2rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: '500',
              color: '#555'
            }}>
              密码
            </label>
            <div style={{
              position: 'relative',
              border: '2px solid #646cff',
              borderRadius: '8px',
              transition: 'all 0.3s ease',
              backgroundColor: 'white',
              boxShadow: '0 2px 8px rgba(100, 108, 255, 0.15)',
              overflow: 'hidden'
            }}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '1rem 1.25rem',
                  border: 'none',
                  borderRadius: '0',
                  fontSize: '1rem',
                  outline: 'none',
                  backgroundColor: 'white',
                  color: '#333'
                }}
                placeholder="请输入密码"
                required
              />
            </div>
          </div>
          
          {error && (
            <div style={{
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              padding: '0.75rem 1rem',
              borderRadius: '6px',
              marginBottom: '1.5rem',
              fontSize: '0.9rem',
              borderLeft: '4px solid #dc2626'
            }}>
              {error}
            </div>
          )}
          
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '1rem',
              backgroundColor: '#646cff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            {isLoading ? (
              <>
                <div style={{
                  width: '18px',
                  height: '18px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTop: '2px solid white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  marginRight: '0.75rem'
                }} />
                登录中...
              </>
            ) : (
              '登录'
            )}
          </button>
        </form>
        
        <div style={{
          marginTop: '2rem',
          textAlign: 'center',
          fontSize: '0.85rem',
          color: '#666'
        }}>
          {!isAdmin && (
            <p style={{ marginTop: '1rem' }}>
              没有账号？ <Link to="/register" style={{ color: '#646cff', textDecoration: 'none', fontWeight: 'bold' }}>立即注册</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Login
