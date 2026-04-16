import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { register as apiRegister } from '../services/api'

const Register: React.FC = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // 校验姓名：必须是中文
    const nameRegex = /^[\u4e00-\u9fa5]+$/
    if (!nameRegex.test(name)) {
      setError('姓名必须全部为中文')
      return
    }

    // 校验手机号：必须是11位数字
    const phoneRegex = /^\d{11}$/
    if (!phoneRegex.test(phone)) {
      setError('手机号必须是11位数字')
      return
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致')
      return
    }

    setIsLoading(true)

    try {
      const response = await apiRegister(name, phone, password)
      login(response.user, response.token)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败')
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
            顾客注册
          </h2>
          <p style={{ color: '#666', margin: 0 }}>
            创建您的账号以开始使用
          </p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500', color: '#555' }}>
              姓名
            </label>
            <div style={{ border: '2px solid #646cff', borderRadius: '8px', overflow: 'hidden' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', padding: '1rem', border: 'none', outline: 'none' }}
                placeholder="请输入您的姓名"
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500', color: '#555' }}>
              手机号
            </label>
            <div style={{ border: '2px solid #646cff', borderRadius: '8px', overflow: 'hidden' }}>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ width: '100%', padding: '1rem', border: 'none', outline: 'none' }}
                placeholder="请输入您的手机号"
                required
              />
            </div>
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500', color: '#555' }}>
              密码
            </label>
            <div style={{ border: '2px solid #646cff', borderRadius: '8px', overflow: 'hidden' }}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '1rem', border: 'none', outline: 'none' }}
                placeholder="请输入密码"
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500', color: '#555' }}>
              确认密码
            </label>
            <div style={{ border: '2px solid #646cff', borderRadius: '8px', overflow: 'hidden' }}>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{ width: '100%', padding: '1rem', border: 'none', outline: 'none' }}
                placeholder="请再次输入密码"
                required
              />
            </div>
          </div>
          
          {error && (
            <div style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.75rem', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.9rem', borderLeft: '4px solid #dc2626' }}>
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
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? '注册中...' : '注册'}
          </button>
        </form>
        
        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.85rem', color: '#666' }}>
          <p>
            已有账号？ <Link to="/login" style={{ color: '#646cff', textDecoration: 'none', fontWeight: 'bold' }}>立即登录</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
