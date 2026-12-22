// ИИ: Codex. Сервер разработки и ответ 404. Записи №3 и №8 в README.
const path = require('node:path');
const common = require('./webpack.common.js');

module.exports = {
  ...common,
  mode: 'development',
  devtool: 'eval-source-map',
  devServer: {
    host: '127.0.0.1',
    static: false,
    port: 'auto',
    setupMiddlewares(middlewares, server) {
      // Как на GitHub Pages, возвращаем страницу ошибки по исходному адресу.
      middlewares.push({
        name: 'not-found',
        middleware(req, res, next) {
          if (!['GET', 'HEAD'].includes(req.method) || !req.accepts('html')) return next();
          const file = path.join(server.compiler.outputPath, '404.html');
          server.compiler.outputFileSystem.readFile(file, (error, data) => {
            if (error) return next();
            res.status(404).type('html').send(data);
          });
        }
      });
      return middlewares;
    }
  }
};
