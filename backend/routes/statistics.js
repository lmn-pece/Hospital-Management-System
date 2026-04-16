const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const auth = require('../middleware/auth');
const { requireAdmin } = require('../middleware/authorization');

// 获取经营概况
router.get('/overview', auth, requireAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    // 计算充值总额
    let rechargeQuery = supabase
      .from('transactions')
      .select('amount')
      .eq('transaction_type', '充值');
    
    if (start_date) {
      rechargeQuery = rechargeQuery.gte('transaction_time', start_date);
    }
    
    if (end_date) {
      rechargeQuery = rechargeQuery.lte('transaction_time', end_date);
    }
    
    const { data: rechargeData, error: rechargeError } = await rechargeQuery;
    if (rechargeError) {
      return res.status(500).json({ error: '获取充值数据失败' });
    }
    
    const rechargeTotal = rechargeData.reduce((sum, item) => sum + item.amount, 0);
    
    // 计算消费总额
    let consumeQuery = supabase
      .from('transactions')
      .select('amount')
      .eq('transaction_type', '消费');
    
    if (start_date) {
      consumeQuery = consumeQuery.gte('transaction_time', start_date);
    }
    
    if (end_date) {
      consumeQuery = consumeQuery.lte('transaction_time', end_date);
    }
    
    const { data: consumeData, error: consumeError } = await consumeQuery;
    if (consumeError) {
      return res.status(500).json({ error: '获取消费数据失败' });
    }
    
    const consumeTotal = consumeData.reduce((sum, item) => sum + item.amount, 0);
    
    // 计算就诊人次
    let recordQuery = supabase.from('records').select('id');
    
    if (start_date) {
      recordQuery = recordQuery.gte('visit_date', start_date);
    }
    
    if (end_date) {
      recordQuery = recordQuery.lte('visit_date', end_date);
    }
    
    const { data: recordData, error: recordError } = await recordQuery;
    if (recordError) {
      return res.status(500).json({ error: '获取就诊记录失败' });
    }
    
    const visitCount = recordData.length;
    
    res.json({
      recharge_total: rechargeTotal,
      consume_total: consumeTotal,
      visit_count: visitCount
    });
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取消费趋势
router.get('/trend', auth, requireAdmin, async (req, res) => {
  try {
    const { start_date, end_date, interval = 'day' } = req.query;
    
    let recordQuery = supabase
      .from('records')
      .select('visit_date, actual_amount');
    
    if (start_date) {
      recordQuery = recordQuery.gte('visit_date', start_date);
    }
    
    if (end_date) {
      recordQuery = recordQuery.lte('visit_date', end_date);
    }
    
    const { data: records, error } = await recordQuery;
    if (error) {
      return res.status(500).json({ error: '获取消费趋势失败' });
    }
    
    // 按日期分组
    const trendData = {};
    records.forEach(record => {
      let dateKey;
      if (interval === 'day') {
        dateKey = record.visit_date.slice(0, 10);
      } else if (interval === 'month') {
        dateKey = record.visit_date.slice(0, 7);
      }
      
      if (!trendData[dateKey]) {
        trendData[dateKey] = 0;
      }
      trendData[dateKey] += record.actual_amount;
    });
    
    // 转换为数组格式
    const result = Object.entries(trendData).map(([date, amount]) => ({
      date,
      amount
    }));
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取顾客消费排行
router.get('/customer-rank', auth, requireAdmin, async (req, res) => {
  try {
    const { limit = 10, start_date, end_date } = req.query;
    
    // 获取所有顾客
    const { data: customers, error: customerError } = await supabase
      .from('customers')
      .select('id, name, phone');
    
    if (customerError) {
      return res.status(500).json({ error: '获取顾客数据失败' });
    }
    
    // 获取消费记录
    let transactionQuery = supabase
      .from('transactions')
      .select('customer_id, amount')
      .eq('transaction_type', '消费');
    
    if (start_date) {
      transactionQuery = transactionQuery.gte('transaction_time', start_date);
    }
    
    if (end_date) {
      transactionQuery = transactionQuery.lte('transaction_time', end_date);
    }
    
    const { data: transactions, error: transactionError } = await transactionQuery;
    if (transactionError) {
      return res.status(500).json({ error: '获取交易记录失败' });
    }
    
    // 计算每个顾客的消费总额
    const customerSpending = {};
    transactions.forEach(transaction => {
      if (!customerSpending[transaction.customer_id]) {
        customerSpending[transaction.customer_id] = 0;
      }
      customerSpending[transaction.customer_id] += transaction.amount;
    });
    
    // 合并顾客信息和消费金额
    const rankData = customers
      .map(customer => ({
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        total_spending: customerSpending[customer.id] || 0
      }))
      .sort((a, b) => b.total_spending - a.total_spending)
      .slice(0, parseInt(limit));
    
    res.json(rankData);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 获取医生工作量统计
router.get('/doctor-workload', auth, requireAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    let recordQuery = supabase
      .from('records')
      .select('doctor');
    
    if (start_date) {
      recordQuery = recordQuery.gte('visit_date', start_date);
    }
    
    if (end_date) {
      recordQuery = recordQuery.lte('visit_date', end_date);
    }
    
    const { data: records, error } = await recordQuery;
    if (error) {
      return res.status(500).json({ error: '获取就诊记录失败' });
    }
    
    // 统计每个医生的接诊次数
    const workload = {};
    records.forEach(record => {
      if (record.doctor) {
        if (!workload[record.doctor]) {
          workload[record.doctor] = 0;
        }
        workload[record.doctor]++;
      }
    });
    
    // 转换为数组格式
    const result = Object.entries(workload).map(([doctor, count]) => ({
      doctor,
      count
    })).sort((a, b) => b.count - a.count);
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;
