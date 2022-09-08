const path = require('path')

module.exports = {
  publicPath: process.env.NODE_ENV == 'production' ? '/' : '/',
  lintOnSave: false,
  css: {
    extract: true,
    loaderOptions: {
      sass: {
        sassOptions: {
          includePaths: ['./node_modules', './src/assets'],
        },
      },
    },
  },
  configureWebpack: {
    resolve: {
      alias: {
        '@themeConfig': path.resolve(__dirname, 'themeConfig.js'),
        '@core': path.resolve(__dirname, 'src/@core'),
        '@validations': path.resolve(
          __dirname,
          'src/@core/utils/validations/validations.js'
        ),
        '@axios': path.resolve(__dirname, 'src/libs/axios'),
      },
    },
    devServer: {
      //0.0.0.0配置，可以让loaclhost与本机ip地址都能访问项目
      host: '0.0.0.0',
      port: '80',
      disableHostCheck: true,
      proxy: {
        '/api/': {
          target: process.env.VUE_APP_BASE_API,
          changeOrigin: true,
          secure: false,
          pathRewrite: { '^/api/': '/' },
        },
      },
    },
  },
  chainWebpack: (config) => {
    config.module
      .rule('vue')
      .use('vue-loader')
      .loader('vue-loader')
      .tap((options) => {
        // eslint-disable-next-line no-param-reassign
        options.transformAssetUrls = {
          img: 'src',
          image: 'xlink:href',
          'b-avatar': 'src',
          'b-img': 'src',
          'b-img-lazy': ['src', 'blank-src'],
          'b-card': 'img-src',
          'b-card-img': 'src',
          'b-card-img-lazy': ['src', 'blank-src'],
          'b-carousel-slide': 'img-src',
          'b-embed': 'src',
        }
        return options
      })
  },
  transpileDependencies: ['vue-echarts', 'resize-detector'],
}
