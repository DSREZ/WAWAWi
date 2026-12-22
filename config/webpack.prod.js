// ИИ: Codex настроил сборку для публикации. Запись №3 в README.
const common = require('./webpack.common.js');

module.exports = {
  ...common,
  mode: 'production',
  optimization: { minimize: false },
  performance: { maxAssetSize: 650000 }
};
