const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const allowCustomerSelfRegister = process.env.ALLOW_CUSTOMER_SELF_REGISTER === 'true';

const issueToken = (user) => jwt.sign(
  { id: user.id, role: user.role, name: user.name },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

// 注册路由
router.post('/register', async (req, res) => {
  try {
    if (!allowCustomerSelfRegister) {
      return res.status(403).json({ error: '当前环境已关闭顾客自助注册' });
    }

    const { name, phone, password } = req.body;
    
    if (!name || !phone || !password) {
      return res.status(400).json({ error: '请提供姓名、手机号和密码' });
    }

    // 校验姓名：必须是中文
    const nameRegex = /^[\u4e00-\u9fa5]+$/;
    if (!nameRegex.test(name)) {
      return res.status(400).json({ error: '姓名必须全部为中文' });
    }

    // 校验手机号：必须是11位数字
    const phoneRegex = /^\d{11}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ error: '手机号必须是11位数字' });
    }

    // 检查是否已存在该手机号的顾客（包括已软删除的）
    const { data: existingCustomer, error: findError } = await supabase
      .from('customers')
      .select('id, name, status')
      .eq('phone', phone)
      .maybeSingle();

    if (findError) {
      return res.status(500).json({ error: '查询顾客信息失败' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (existingCustomer) {
      if (existingCustomer.status === '已删除') {
        // 如果顾客已删除，则恢复该账号并更新信息
        const { data: recoveredCustomer, error: recoverError } = await supabase
          .from('customers')
          .update({
            name,
            password: hashedPassword,
            status: '正常',
            updated_at: new Date()
          })
          .eq('id', existingCustomer.id)
          .select()
          .single();

        if (recoverError) {
          return res.status(500).json({ error: '恢复账号失败' });
        }

        const token = issueToken({
          id: recoveredCustomer.id,
          role: 'customer',
          name: recoveredCustomer.name
        });

        return res.json({ 
          message: '账号已恢复', 
          token, 
          user: { id: recoveredCustomer.id, role: 'customer', name: recoveredCustomer.name } 
        });
      } else {
        return res.status(400).json({ error: '该手机号已注册' });
      }
    }

    // 创建新顾客
    const customerId = 'C' + Math.random().toString(36).substring(2, 10).toUpperCase();
    const { data: newCustomer, error: insertError } = await supabase
      .from('customers')
      .insert({
        id: customerId,
        name,
        phone,
        password: hashedPassword,
        balance: 0,
        status: '正常'
      })
      .select()
      .single();

    if (insertError) {
      return res.status(500).json({ error: '注册失败' });
    }

    const token = issueToken({
      id: newCustomer.id,
      role: 'customer',
      name: newCustomer.name
    });

    res.status(201).json({ 
      token, 
      user: { id: newCustomer.id, role: 'customer', name: newCustomer.name } 
    });
  } catch {
    res.status(500).json({ error: '服务器错误' });
  }
});

// 登录路由
router.post('/login', async (req, res) => {
  try {
    const { phone, password, isAdmin } = req.body;
    
    if (!phone || !password) {
      return res.status(400).json({ error: '请输入账号和密码' });
    }

    if (isAdmin) {
      // 管理员登录
      try {
        const { data: admin, error } = await supabase
          .from('admins')
          .select('id, username, name, password')
          .eq('username', phone)
          .maybeSingle();
        
        if (error || !admin) {
          return res.status(401).json({ error: '管理员账号或密码错误' });
        }
        
        // 验证密码
        const isMatch = await bcrypt.compare(password, admin.password);
        
        if (!isMatch) {
          return res.status(401).json({ error: '管理员账号或密码错误' });
        }
        
        const token = issueToken({
          id: admin.id,
          role: 'admin',
          name: admin.name
        });

        res.json({ token, user: { id: admin.id, role: 'admin', name: admin.name } });
      } catch {
        return res.status(500).json({ error: '服务器错误' });
      }
    } else {
      // 顾客登录
      try {
        const { data: customer, error } = await supabase
          .from('customers')
          .select('id, name, phone, password, status')
          .eq('phone', phone)
          .maybeSingle();
        
        if (error || !customer) {
          return res.status(401).json({ error: '顾客账号或密码错误' });
        }

        if (customer.status === '已删除') {
          return res.status(403).json({ error: '账号已停用，请联系管理员' });
        }
        
        const isMatch = await bcrypt.compare(password, customer.password);
        
        if (!isMatch) {
          return res.status(401).json({ error: '顾客账号或密码错误' });
        }
        
        const token = issueToken({
          id: customer.id,
          role: 'customer',
          name: customer.name
        });

        res.json({ token, user: { id: customer.id, role: 'customer', name: customer.name } });
      } catch {
        return res.status(500).json({ error: '服务器错误' });
      }
    }
  } catch {
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;
