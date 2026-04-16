const supabase = require('./config/supabase');
const bcrypt = require('bcryptjs');

// 初始化数据库表结构
async function initDatabase() {
  try {
    console.log('开始初始化数据库...');
    
    // 尝试直接插入管理员数据，如果表不存在会失败
    // 这是一个简单的测试方法，实际项目中应该使用Supabase控制台创建表
    console.log('测试数据库连接...');
    
    // 创建初始管理员账号
    console.log('清理旧的管理员账号...');
    await supabase.from('admins').delete().eq('username', 'admin');

    console.log('创建初始管理员账号...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const { data: admin, error: adminError } = await supabase
      .from('admins')
      .insert({
        username: 'admin',
        password: hashedPassword,
        name: '管理员'
      })
      .select()
      .single();
    
    if (adminError) {
      console.log('初始管理员账号创建失败:', adminError.message);
    } else {
      console.log('初始管理员账号创建成功:', admin);
    }

    // 创建测试顾客
    console.log('清理旧的测试顾客...');
    await supabase.from('customers').delete().eq('phone', '13800138000');

    console.log('创建测试顾客...');
    const customerPassword = await bcrypt.hash('123456', 10);
    const { data: customer, error: customerError } = await supabase 
      .from('customers')
      .insert({
        id: 'CUST001',
        name: '张三',
        phone: '13800138000',
        password: customerPassword,
        balance: 1000,
        status: '正常'
      })
      .select()
      .single();

    if (customerError) {
      console.log('测试顾客创建失败:', customerError.message);
    } else {
      console.log('测试顾客创建成功:', customer);
    }
    
    console.log('数据库初始化完成!');
  } catch (error) {
    console.error('数据库初始化失败:', error);
  }
}

// 运行初始化
initDatabase();
