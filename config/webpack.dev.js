// ИИ: Codex настроил локальный запуск. Запись №3 в README.
const common = require('./webpack.common.js');

module.exports = {
  ...common,
  mode: 'development',
  devtool: 'eval-source-map',
  devServer: {
    host: '127.0.0.1',
    static: false,
    port: 'auto'
  }
};
