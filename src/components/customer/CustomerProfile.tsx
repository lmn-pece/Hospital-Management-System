import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Profile {
  id: string
  name: string
  phone: string
  balance: number
  status: string
  created_at: string
}

const CustomerProfile: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const { user, token } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return
      try {
        const data = await fetchApi(`/customers/${user.id}`, 'GET', null, token || undefined)
        setProfile(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取个人信息失败')
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [user, token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      await fetchApi(`/customers/${profile.id}`, 'PUT', {
        name: profile.name,
        phone: profile.phone
      }, token || undefined)
      setSuccess('个人信息更新成功')
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新个人信息失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div style={{ padding: '2rem' }}>加载中...</div>

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', gap: '1rem' }}>
        <button 
          onClick={() => navigate('/')}
          style={{ 
            padding: '0.6rem 1.2rem', 
            backgroundColor: 'white', 
            border: '1px solid #e2e8f0', 
            borderRadius: '8px', 
            cursor: 'pointer',
            color: '#475569',
            fontWeight: '500',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
        >
          ← 返回首页
        </button>
        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.875rem', fontWeight: 'bold' }}>个人资料</h2>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #fecaca' }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #bbf7d0' }}>
          {success}
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', padding: '3rem', border: '1px solid #f1f5f9' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem', marginBottom: '2.5rem' }}>
            <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <div style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                backgroundColor: '#646cff',
                color: 'white',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '3rem',
                fontWeight: 'bold',
                boxShadow: '0 10px 20px rgba(100, 108, 255, 0.2)',
                border: '4px solid white'
              }}>
                {profile?.name.charAt(0)}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600', color: '#475569', fontSize: '0.9rem' }}>顾客 ID</label>
              <input
                type="text"
                value={profile?.id || ''}
                readOnly
                style={{ width: '100%', padding: '0.875rem', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', color: '#64748b', outline: 'none', cursor: 'not-allowed' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600', color: '#475569', fontSize: '0.9rem' }}>账号状态</label>
              <div style={{ 
                display: 'inline-block',
                padding: '0.5rem 1rem',
                borderRadius: '9999px',
                backgroundColor: profile?.status === '正常' ? '#dcfce7' : '#fee2e2',
                color: profile?.status === '正常' ? '#166534' : '#991b1b',
                fontWeight: '600',
                fontSize: '0.875rem'
              }}>
                {profile?.status}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600', color: '#475569', fontSize: '0.9rem' }}>姓名</label>
              <input
                type="text"
                value={profile?.name || ''}
                onChange={(e) => setProfile(prev => prev ? { ...prev, name: e.target.value } : null)}
                style={{ width: '100%', padding: '0.875rem', borderRadius: '10px', border: '2px solid #e2e8f0', color: '#1e293b', fontWeight: '500', outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={(e) => e.target.style.borderColor = '#646cff'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600', color: '#475569', fontSize: '0.9rem' }}>手机号</label>
              <input
                type="text"
                value={profile?.phone || ''}
                onChange={(e) => setProfile(prev => prev ? { ...prev, phone: e.target.value } : null)}
                style={{ width: '100%', padding: '0.875rem', borderRadius: '10px', border: '2px solid #e2e8f0', color: '#1e293b', fontWeight: '500', outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={(e) => e.target.style.borderColor = '#646cff'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                required
              />
            </div>

            <div style={{ backgroundColor: '#f0fdf4', padding: '1.5rem', borderRadius: '12px', border: '1px solid #dcfce7' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#166534', fontSize: '0.9rem' }}>账户余额</label>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#15803d' }}>¥{Number(profile?.balance).toFixed(2)}</div>
            </div>

            <div style={{ backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#475569', fontSize: '0.9rem' }}>注册时间</label>
              <p style={{ margin: 0, color: '#1e293b', fontWeight: '500' }}>{profile ? new Date(profile.created_at).toLocaleString() : ''}</p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: '2rem' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '0.875rem 3rem',
                backgroundColor: '#646cff',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontWeight: 'bold',
                fontSize: '1rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 4px 6px -1px rgba(100, 108, 255, 0.4)'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#535bf2'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#646cff'}
            >
              {submitting ? '更新中...' : '保存更改'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CustomerProfile
