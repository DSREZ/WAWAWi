// ИИ: Codex настроил сборку проекта. Запись №3 в README.
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, '..'),
    filename: 'dev_build/index.js',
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
      {
        test: /\.(svg|jpg|png|woff2)$/,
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
      minify: false
    }),
    new MiniCssExtractPlugin({ filename: 'dev_build/index.css' }),
    new CopyPlugin({
      patterns: [
        { from: 'src/images', to: 'images' },
        { from: 'src/fonts', to: 'fonts' }
      ]
    })
  ]
};
