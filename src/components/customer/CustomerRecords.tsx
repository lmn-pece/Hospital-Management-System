import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Record {
  id: string
  visit_date: string
  doctor: string
  diagnosis: string
  treatment: string
  actual_amount: number
  payment_method: string
  remark: string
}

const CustomerRecords: React.FC = () => {
  const [records, setRecords] = useState<Record[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user, token } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const loadRecords = async () => {
      if (!user) return
      try {
        const data = await fetchApi(`/records?customer_id=${user.id}`, 'GET', null, token || undefined)
        setRecords(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取就诊记录失败')
      } finally {
        setLoading(false)
      }
    }
    loadRecords()
  }, [user, token])

  if (loading) return <div style={{ padding: '2rem' }}>加载中...</div>

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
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
        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.875rem', fontWeight: 'bold' }}>我的就诊记录</h2>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #fecaca' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gap: '2rem' }}>
        {records.map(record => (
          <div key={record.id} style={{ 
            backgroundColor: 'white', 
            padding: '2rem', 
            borderRadius: '16px', 
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            border: '1px solid #f1f5f9'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '2px solid #f8fafc', paddingBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.875rem', color: '#64748b', display: 'block', marginBottom: '0.25rem' }}>就诊单号</span>
                <span style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.125rem' }}>{record.id}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.875rem', color: '#64748b', display: 'block', marginBottom: '0.25rem' }}>就诊日期</span>
                <span style={{ color: '#334155', fontWeight: '600' }}>{record.visit_date}</span>
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '12px' }}>
                <p style={{ margin: '0 0 0.5rem 0', color: '#64748b', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase' }}>主治医生</p>
                <p style={{ margin: 0, fontWeight: 'bold', color: '#0f172a', fontSize: '1.1rem' }}>{record.doctor}</p>
              </div>
              <div style={{ backgroundColor: '#fef2f2', padding: '1rem', borderRadius: '12px', border: '1px solid #fee2e2' }}>
                <p style={{ margin: '0 0 0.5rem 0', color: '#991b1b', fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase' }}>支付金额</p>
                <p style={{ margin: 0, fontWeight: 'bold', color: '#dc2626', fontSize: '1.25rem' }}>¥{Number(record.actual_amount).toFixed(2)}</p>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ margin: '0 0 0.75rem 0', color: '#475569', fontSize: '0.9rem', fontWeight: '600' }}>诊断结果</p>
              <div style={{ margin: 0, backgroundColor: '#f1f5f9', padding: '1.25rem', borderRadius: '12px', color: '#1e293b', lineHeight: '1.6', border: '1px solid #e2e8f0' }}>
                {record.diagnosis}
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ margin: '0 0 0.75rem 0', color: '#475569', fontSize: '0.9rem', fontWeight: '600' }}>治疗方案</p>
              <div style={{ margin: 0, backgroundColor: '#f1f5f9', padding: '1.25rem', borderRadius: '12px', color: '#1e293b', lineHeight: '1.6', border: '1px solid #e2e8f0' }}>
                {record.treatment}
              </div>
            </div>

            {record.remark && (
              <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '1rem' }}>
                <p style={{ margin: '0 0 0.5rem 0', color: '#64748b', fontSize: '0.875rem', fontWeight: '500' }}>备注说明</p>
                <p style={{ margin: 0, color: '#475569', fontSize: '0.875rem', fontStyle: 'italic' }}>{record.remark}</p>
              </div>
            )}
          </div>
        ))}

        {records.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', backgroundColor: 'white', borderRadius: '12px', color: '#666' }}>
            暂无就诊记录
          </div>
        )}
      </div>
    </div>
  )
}

export default CustomerRecords
