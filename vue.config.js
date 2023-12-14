const path = require('path')
const TerserPlugin = require("terser-webpack-plugin");
const isProduction = process.env.NODE_ENV === 'production'
const dayjs = require("dayjs");
const version = dayjs(new Date()).format("YYYYMMDDhhmm")

module.exports = {
  publicPath: './',
  lintOnSave: false,
  productionSourceMap: false,
  // 指定生成的 index.html 的输出路径(相对于 outputDir)也可以是一个绝对路径。
  // indexPath: 'index.html',
  outputDir: 'dist',
  assetsDir: 'static_' + version,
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
          'src/@core/utils/validations/validations.js',
        ),
        '@axios': path.resolve(__dirname, 'src/libs/axios'),
      },
    },
    devServer: {
      // 0.0.0.0配置，可以让loaclhost与本机ip地址都能访问项目
      host: '0.0.0.0',
      port: '80',
      hot:true,
      open : true,
      disableHostCheck: true, // 是否关闭用于 DNS 重绑定的 HTTP 请求的 HOST 检查。
      proxy: {
        '/api/': {
          target: process.env.VUE_APP_BASE_API,
          changeOrigin: true,
          secure: false,
          pathRewrite: { '^/api/': '/' },
        },
      },
    },
    // externals: {
    //   "vue": "Vue",
    //   "vuex": "Vuex",
    //   "vue-router": "VueRouter",
    //   "bootstrap-vue": "BootstrapVue",
    //   "element-ui": "ELEMENT",
    //   // "aws-sdk": "AWS",
    //   "lodash": "_",
    //   "axios": "axios",
    //   "vue-i18n": "VueI18n"
    // },
    optimization: {
      minimize: process.env.NODE_ENV === 'production',
      minimizer: [new TerserPlugin({
        minify: TerserPlugin.uglifyJsMinify,
        parallel: true
      })],
    },
    devtool:'inline-source-map'
  },
  chainWebpack: config => {
    config.optimization.minimizer('terser').tap((args) => {
      args[0].terserOptions.compress.drop_console = isProduction
      return args
    })
    config.optimization.splitChunks({
      // include all types of chunks
      chunks: 'all',
    })
    config.module
      .rule('vue')
      .use('vue-loader')
      .loader('vue-loader')
      .tap(options => {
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
