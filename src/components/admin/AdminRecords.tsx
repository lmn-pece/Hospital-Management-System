import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Record {
  id: string
  customer_id: string
  visit_date: string
  doctor: string
  diagnosis: string
  treatment: string
  total_amount: number
  discount_amount: number
  actual_amount: number
  payment_method: string
  remark: string
  created_at: string
  customers?: {
    name: string
  }
}

const AdminRecords: React.FC = () => {
  const [records, setRecords] = useState<Record[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { token } = useAuth()
  const navigate = useNavigate()

  const loadRecords = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchApi('/records', 'GET', null, token || undefined)
      setRecords(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取就诊记录失败')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  if (loading) return <div style={{ padding: '2rem' }}>加载中...</div>
  if (error) return <div style={{ padding: '2rem', color: 'red' }}>{error}</div>

  return (
    <div className="hms-page">
      <div className="hms-pageHeader">
        <h2 style={{ margin: 0, color: '#1a202c', fontWeight: 'bold' }}>就诊记录管理</h2>
      </div>

      <div className="hms-tableView" style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>单号</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>顾客</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>日期</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>医生</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>诊断</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>实付金额</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>支付方式</th>
              <th style={{ padding: '1.25rem 1rem', color: '#475569', fontWeight: '600', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>备注</th>
            </tr>
          </thead>
          <tbody>
            {records.map(record => (
              <tr key={record.id} style={{
                borderBottom: '1px solid #f1f5f9',
                transition: 'background-color 0.2s ease',
                cursor: 'pointer'
              }}
              onClick={() => navigate(`/admin/records/${record.id}`)}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#f8fafc'
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = 'white'
              }}>
                <td style={{ padding: '1rem', color: '#1e293b', fontWeight: '500' }}>{record.id}</td>
                <td style={{ padding: '1rem', color: '#1e293b' }}>{record.customers?.name || '未知'}</td>
                <td style={{ padding: '1rem', color: '#475569' }}>{record.visit_date}</td>
                <td style={{ padding: '1rem', color: '#475569' }}>{record.doctor}</td>
                <td style={{ padding: '1rem', color: '#475569' }}>{record.diagnosis}</td>
                <td style={{ padding: '1rem', color: '#0f172a', fontWeight: 'bold' }}>¥{Number(record.actual_amount).toFixed(2)}</td>
                <td style={{ padding: '1rem' }}>
                  <span className="hms-pill hms-pill--neutral">{record.payment_method}</span>
                </td>
                <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.875rem' }}>{record.remark || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {records.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>暂无就诊数据</div>
        ) : null}
      </div>

      <div className="hms-cardListView">
        {records.length === 0 ? (
          <div style={{ padding: '1rem', textAlign: 'center', color: '#666' }}>暂无就诊数据</div>
        ) : (
          <div className="hms-cardList">
            {records.map(record => (
              <div
                key={record.id}
                className="hms-listCard"
                onClick={() => navigate(`/admin/records/${record.id}`)}
              >
                <div className="hms-cardTop">
                  <div className="hms-cardTitle">{record.customers?.name || '未知'}</div>
                  <div style={{ fontWeight: 900, color: '#0f172a' }}>¥{Number(record.actual_amount).toFixed(2)}</div>
                </div>
                <div className="hms-cardMeta">
                  <div>日期：{record.visit_date}</div>
                  <div>医生：{record.doctor || '-'}</div>
                  <div>诊断：{record.diagnosis || '-'}</div>
                  <div>支付：{record.payment_method || '-'}</div>
                  {record.remark ? <div>备注：{record.remark}</div> : null}
                </div>
                <div className="hms-cardActions">
                  <span className="hms-pill hms-pill--neutral">单号：{record.id}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminRecords
