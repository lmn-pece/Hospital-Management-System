import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface RecordDetail {
  id: string
  customer_id: string
  visit_date: string
  doctor?: string
  diagnosis?: string
  treatment?: string
  total_amount?: number
  discount_amount?: number
  actual_amount?: number
  payment_method?: string
  remark?: string
  follow_up_date?: string
  created_at?: string
  services?: string[]
  customers?: {
    id?: string
    name?: string
    phone?: string
  }
}

const sectionStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.05)',
  overflow: 'hidden'
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '0.5rem',
  fontWeight: '600',
  color: '#4a5568'
}

const fieldStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.75rem',
  borderRadius: '8px',
  border: '1px solid #e2e8f0',
  backgroundColor: '#f8fafc',
  color: '#1e293b',
  boxSizing: 'border-box'
}

const formatCurrency = (value?: number) => `¥${Number(value || 0).toFixed(2)}`

const AdminRecordDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { token } = useAuth()

  const [record, setRecord] = useState<RecordDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return

    const loadRecord = async () => {
      setLoading(true)
      setError('')
      try {
        const data = await fetchApi(`/records/${id}`, 'GET', null, token || undefined)
        setRecord(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取就诊记录详情失败')
      } finally {
        setLoading(false)
      }
    }

    loadRecord()
  }, [id, token])

  const servicesText = useMemo(() => {
    if (!record?.services || record.services.length === 0) return '-'
    return record.services.join('、')
  }, [record])

  if (loading) return <div style={{ padding: '2rem' }}>加载中...</div>
  if (error) return <div style={{ padding: '2rem', color: 'red' }}>{error}</div>
  if (!record) return <div style={{ padding: '2rem', color: 'red' }}>就诊记录不存在</div>

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: '0 0 0.35rem 0', color: '#1a202c' }}>就诊记录详情</h2>
          <div style={{ color: '#64748b' }}>记录单号：{record.id}</div>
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
        >
          返回列表
        </button>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        <div style={sectionStyle}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800', color: '#0f172a' }}>
            顾客信息
          </div>
          <div style={{ padding: '1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>顾客姓名</label>
              <div style={fieldStyle}>{record.customers?.name || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>手机号</label>
              <div style={fieldStyle}>{record.customers?.phone || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>顾客编号</label>
              <div style={fieldStyle}>{record.customers?.id || record.customer_id || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>创建时间</label>
              <div style={fieldStyle}>{record.created_at ? new Date(record.created_at).toLocaleString() : '-'}</div>
            </div>
          </div>
        </div>

        <div style={sectionStyle}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800', color: '#0f172a' }}>
            就诊信息
          </div>
          <div style={{ padding: '1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem 1.5rem' }}>
            <div>
              <label style={labelStyle}>就诊日期</label>
              <div style={fieldStyle}>{record.visit_date || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>主治医生</label>
              <div style={fieldStyle}>{record.doctor || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>支付方式</label>
              <div style={fieldStyle}>{record.payment_method || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>复诊日期</label>
              <div style={fieldStyle}>{record.follow_up_date || '-'}</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>服务项目</label>
              <div style={fieldStyle}>{servicesText}</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>诊断结果</label>
              <textarea readOnly value={record.diagnosis || '-'} style={{ ...fieldStyle, minHeight: '110px', resize: 'vertical' }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>治疗方案</label>
              <textarea readOnly value={record.treatment || '-'} style={{ ...fieldStyle, minHeight: '110px', resize: 'vertical' }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>备注</label>
              <textarea readOnly value={record.remark || '-'} style={{ ...fieldStyle, minHeight: '80px', resize: 'vertical' }} />
            </div>
          </div>
        </div>

        <div style={sectionStyle}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontWeight: '800', color: '#0f172a' }}>
            金额信息
          </div>
          <div style={{ padding: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>总金额</label>
              <div style={{ ...fieldStyle, fontWeight: '700' }}>{formatCurrency(record.total_amount)}</div>
            </div>
            <div>
              <label style={labelStyle}>优惠金额</label>
              <div style={{ ...fieldStyle, fontWeight: '700' }}>{formatCurrency(record.discount_amount)}</div>
            </div>
            <div>
              <label style={labelStyle}>实付金额</label>
              <div style={{ ...fieldStyle, fontWeight: '700', color: '#0f172a' }}>{formatCurrency(record.actual_amount)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminRecordDetail
