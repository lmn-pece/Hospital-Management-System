require('dotenv').config();
const app = require('./app');
const PORT = process.env.PORT || 3002;

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
