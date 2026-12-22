// ИИ: Codex настроил сборку проекта. Запись №3 в README.
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
  // ИИ: Codex добавил отдельную точку входа для UI-кита. Запись №5 в README.
  entry: {
    index: './src/index.js',
    'ui-kit': './src/pages/ui-kit/ui-kit.js',
    styleguide: './src/pages/styleguide/styleguide.js'
  },
  output: {
    path: path.resolve(__dirname, '..'),
    filename: 'dev_build/[name].js',
    publicPath: ''
  },
  module: {
    rules: [
      {
        test: /\.html$/,
        include: [path.resolve('src/partials'), path.resolve('src/pages')],
        type: 'asset/source'
      },
      {
        test: /\.css$/,
        use: [
          { loader: MiniCssExtractPlugin.loader, options: { publicPath: '../' } },
          'css-loader'
        ]
      },
      // При открытии HTML с диска Chrome блокирует внешние маски в CSS.
      {
        test: /styleguide\/clip-(eggs|toast)\.svg$/,
        type: 'asset/inline'
      },
      {
        test: /\.(svg|jpg|png|woff2)$/,
        exclude: /styleguide\/clip-(eggs|toast)\.svg$/,
        type: 'asset/resource',
        generator: {
          filename: ({ filename }) => filename.replace(/^src\//, '')
        }
      }
    ]
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
      filename: 'index.html',
      chunks: ['index'],
      minify: false
    }),
    new HtmlWebpackPlugin({
      template: './src/ui-kit.html',
      filename: 'ui-kit.html',
      chunks: ['ui-kit'],
      minify: false
    }),
    new HtmlWebpackPlugin({
      template: './src/styleguide.html',
      filename: 'styleguide.html',
      chunks: ['styleguide'],
      minify: false
    }),
    new MiniCssExtractPlugin({ filename: 'dev_build/[name].css' }),
    new CopyPlugin({
      patterns: [
        { from: 'src/images', to: 'images' },
        { from: 'src/fonts', to: 'fonts' },
        { from: 'src/stylesheets/variables.css', to: 'dev_build/variables.css' }
      ]
    })
  ]
};
