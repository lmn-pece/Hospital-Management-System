import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Customer {
  id: string
  name: string
  phone: string
  balance: number
  status: string
  remark?: string
  created_at: string
}

interface RecordItem {
  id: string
  customer_id: string
  visit_date: string
  doctor?: string
  diagnosis?: string
  treatment?: string
  services?: string[]
  total_amount?: number
  discount_amount?: number
  actual_amount?: number
  payment_method?: string
  follow_up_date?: string
  remark?: string
  created_at?: string
}

const AdminCustomerDetail: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { token } = useAuth()

  const [customer, setCustomer] = useState<Customer | null>(null)
  const [records, setRecords] = useState<RecordItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [recordsLoading, setRecordsLoading] = useState(true)
  const [recordsError, setRecordsError] = useState('')
  const [balanceInput, setBalanceInput] = useState('')
  const [adjustRemark, setAdjustRemark] = useState('')
  const [saving, setSaving] = useState(false)

  const loadCustomer = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError('')
    try {
      const data = await fetchApi(`/customers/${id}`, 'GET', null, token || undefined)
      setCustomer(data)
      setBalanceInput(String(Number(data.balance)))
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取顾客信息失败')
    } finally {
      setLoading(false)
    }
  }, [id, token])

  useEffect(() => {
    loadCustomer()
  }, [loadCustomer])

  const loadRecords = useCallback(async () => {
    if (!id) return
    setRecordsLoading(true)
    setRecordsError('')
    try {
      const data = await fetchApi(`/records?customer_id=${encodeURIComponent(id)}`, 'GET', null, token || undefined)
      setRecords(Array.isArray(data) ? data : [])
    } catch (err) {
      setRecordsError(err instanceof Error ? err.message : '获取就诊记录失败')
    } finally {
      setRecordsLoading(false)
    }
  }, [id, token])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  const normalizedBalance = useMemo(() => {
    const n = Number(balanceInput)
    return Number.isFinite(n) ? n : null
  }, [balanceInput])

  const handleSaveBalance = async () => {
    if (!id) return
    if (normalizedBalance === null) {
      alert('请输入正确的余额数值')
      return
    }

    setSaving(true)
    try {
      const updated = await fetchApi(
        `/customers/${id}/balance`,
        'POST',
        { balance: normalizedBalance, remark: adjustRemark.trim() || undefined },
        token || undefined
      )
      setCustomer(updated)
      setBalanceInput(String(Number(updated.balance)))
      setAdjustRemark('')
      alert('余额已更新')
      loadRecords()
    } catch (err) {
      alert(err instanceof Error ? err.message : '更新余额失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div>加载中...</div>
  if (error) return <div style={{ color: 'red' }}>{error}</div>
  if (!customer) return <div>顾客不存在</div>

  return (
    <div style={{ maxWidth: '980px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, color: '#0f172a', fontWeight: '800' }}>{customer.name}</h2>
            <span style={{ color: '#64748b', fontWeight: '600' }}>{customer.phone}</span>
          </div>
          <div style={{ marginTop: '0.25rem', color: '#64748b', fontSize: '0.9rem' }}>顾客编号：{customer.id}</div>
        </div>
        <button
          onClick={() => navigate(-1)}
          style={{
            padding: '0.65rem 1rem',
            backgroundColor: '#f1f5f9',
            color: '#334155',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '700'
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#e2e8f0')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
        >
          返回
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '1rem' }}>
        <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.05)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800', color: '#0f172a' }}>顾客信息</div>
          <div style={{ padding: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: '0.9rem', columnGap: '0.75rem' }}>
              <div style={{ color: '#64748b', fontWeight: '700' }}>姓名</div>
              <div style={{ color: '#0f172a', fontWeight: '700' }}>{customer.name}</div>
              <div style={{ color: '#64748b', fontWeight: '700' }}>手机号</div>
              <div style={{ color: '#0f172a', fontWeight: '700' }}>{customer.phone}</div>
              <div style={{ color: '#64748b', fontWeight: '700' }}>状态</div>
              <div style={{ color: '#0f172a', fontWeight: '700' }}>{customer.status}</div>
              <div style={{ color: '#64748b', fontWeight: '700' }}>注册时间</div>
              <div style={{ color: '#0f172a', fontWeight: '700' }}>{new Date(customer.created_at).toLocaleString()}</div>
              <div style={{ color: '#64748b', fontWeight: '700' }}>备注</div>
              <div style={{ color: '#0f172a', fontWeight: '700' }}>{customer.remark || '-'}</div>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.05)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800', color: '#0f172a' }}>余额调整</div>
          <div style={{ padding: '1.25rem' }}>
            <div style={{ color: '#64748b', fontWeight: '700', marginBottom: '0.5rem' }}>当前余额</div>
            <div style={{ fontSize: '2rem', fontWeight: '900', color: Number(customer.balance) >= 0 ? '#10b981' : '#ef4444', marginBottom: '1.25rem' }}>
              ¥{Number(customer.balance).toFixed(2)}
            </div>

            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#334155', fontWeight: '700' }}>设置为余额（¥）</label>
                <input
                  value={balanceInput}
                  onChange={(e) => setBalanceInput(e.target.value)}
                  type="number"
                  step="0.01"
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '10px',
                    border: '2px solid #e2e8f0',
                    outline: 'none',
                    fontSize: '1rem',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#334155', fontWeight: '700' }}>备注（可选）</label>
                <input
                  value={adjustRemark}
                  onChange={(e) => setAdjustRemark(e.target.value)}
                  placeholder="例如：对账修正/手工调整"
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '10px',
                    border: '2px solid #e2e8f0',
                    outline: 'none',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <button
                onClick={handleSaveBalance}
                disabled={saving}
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  backgroundColor: '#646cff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  fontWeight: '900',
                  opacity: saving ? 0.8 : 1
                }}
                onMouseOver={(e) => {
                  if (!saving) e.currentTarget.style.backgroundColor = '#535bf2'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#646cff'
                }}
              >
                {saving ? '保存中...' : '保存余额'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1rem', backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.05)', overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ fontWeight: '800', color: '#0f172a' }}>就诊记录</div>
          <button
            onClick={() => navigate(`/admin/add-record/${customer.id}`)}
            style={{
              padding: '0.55rem 0.9rem',
              backgroundColor: '#646cff',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: '800'
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#535bf2')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#646cff')}
          >
            添加就诊
          </button>
        </div>

        {recordsLoading ? (
          <div style={{ padding: '1.25rem', color: '#475569' }}>加载中...</div>
        ) : recordsError ? (
          <div style={{ padding: '1.25rem', color: 'red' }}>{recordsError}</div>
        ) : (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '1rem 1rem', color: '#475569', fontWeight: '700', fontSize: '0.85rem' }}>单号</th>
                  <th style={{ padding: '1rem 1rem', color: '#475569', fontWeight: '700', fontSize: '0.85rem' }}>日期</th>
                  <th style={{ padding: '1rem 1rem', color: '#475569', fontWeight: '700', fontSize: '0.85rem' }}>医生</th>
                  <th style={{ padding: '1rem 1rem', color: '#475569', fontWeight: '700', fontSize: '0.85rem' }}>诊断</th>
                  <th style={{ padding: '1rem 1rem', color: '#475569', fontWeight: '700', fontSize: '0.85rem' }}>实付</th>
                  <th style={{ padding: '1rem 1rem', color: '#475569', fontWeight: '700', fontSize: '0.85rem' }}>支付方式</th>
                  <th style={{ padding: '1rem 1rem', color: '#475569', fontWeight: '700', fontSize: '0.85rem' }}>备注</th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '1rem', color: '#0f172a', fontWeight: '700', fontFamily: 'monospace', fontSize: '0.85rem' }}>{r.id}</td>
                    <td style={{ padding: '1rem', color: '#475569' }}>{r.visit_date ? new Date(r.visit_date).toLocaleDateString() : '-'}</td>
                    <td style={{ padding: '1rem', color: '#475569' }}>{r.doctor || '-'}</td>
                    <td style={{ padding: '1rem', color: '#475569', maxWidth: '260px' }}>{r.diagnosis || '-'}</td>
                    <td style={{ padding: '1rem', color: '#0f172a', fontWeight: '800' }}>
                      {typeof r.actual_amount === 'number' ? `¥${Number(r.actual_amount).toFixed(2)}` : '-'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        padding: '0.3rem 0.65rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        backgroundColor: '#f1f5f9',
                        color: '#475569'
                      }}>
                        {r.payment_method || '-'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.875rem', maxWidth: '260px' }}>{r.remark || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {records.length === 0 && (
              <div style={{ padding: '1.25rem', textAlign: 'center', color: '#64748b' }}>暂无就诊记录</div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default AdminCustomerDetail
