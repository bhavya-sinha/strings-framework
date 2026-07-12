'use strict'

const path = require('path')

const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')
const TerserPlugin = require('terser-webpack-plugin')
const HtmlWebpackPlugin = require('html-webpack-plugin')

const { GenerateStringTypesPlugin } = require('../../packages/strings/webpack/GenerateStringTypesPlugin.cjs')

const isProd = process.env.NODE_ENV === 'production'

const WORKSPACE_ROOT = path.resolve(__dirname, '../..')

/** @type {import('webpack').Configuration} */
module.exports = {
  entry: './src/main.tsx',
  mode: isProd ? 'production' : 'development',
  devtool: isProd ? 'cheap-module-source-map' : 'eval-source-map',

  output: {
    filename: '[name].[contenthash:6].js',
    path: path.resolve(__dirname, 'dist'),
    publicPath: 'auto',
    clean: true
  },

  devServer: {
    port: 4200,
    hot: true,
    historyApiFallback: true,
    headers: { 'Access-Control-Allow-Origin': '*' }
  },

  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
    alias: {
      'react/jsx-dev-runtime': 'react/jsx-dev-runtime.js',
      'react/jsx-runtime': 'react/jsx-runtime.js',
      // Workspace packages resolve to source (mirrors tsconfig.app.json paths),
      // so webpack does not require the packages to be pre-built. The bare-import
      // packages use exact ($) aliases so they don't shadow sub-path imports like
      // `@poc/strings-common/strings/en/common.yaml`.
      '@poc/framework$': path.resolve(WORKSPACE_ROOT, 'packages/framework/src'),
      '@poc/strings$': path.resolve(WORKSPACE_ROOT, 'packages/strings/src'),
      '@poc/ui-kit$': path.resolve(WORKSPACE_ROOT, 'packages/ui-kit/src'),
      '@poc/strings-common': path.resolve(WORKSPACE_ROOT, 'packages/strings-common'),
      // App-internal aliases (mirror tsconfig.app.json paths).
      '@common': path.resolve(__dirname, 'src/common'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@context': path.resolve(__dirname, 'src/context'),
      '@features': path.resolve(__dirname, 'src/features')
    }
  },

  module: {
    rules: [
      {
        test: /\.m?js$/,
        resolve: { fullySpecified: false }
      },
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'swc-loader',
          options: {
            jsc: {
              parser: { syntax: 'typescript', tsx: true },
              transform: { react: { runtime: 'automatic' } }
            }
          }
        }
      },
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, 'css-loader', 'postcss-loader']
      },
      {
        test: /\.svg$/,
        type: 'asset/resource'
      },
      {
        test: /\.ya?ml$/,
        type: 'json',
        use: [{ loader: 'yaml-loader', options: { asJSON: true } }]
      }
    ]
  },

  plugins: [
    new GenerateStringTypesPlugin({ app: 'dashboard' }),
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'index.html')
    }),
    new MiniCssExtractPlugin({
      filename: '[name].[contenthash:6].css',
      chunkFilename: '[name].[contenthash:6].css'
    })
  ],

  optimization: {
    minimizer: [new TerserPlugin(), new CssMinimizerPlugin()]
  }
}
