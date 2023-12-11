const path = require('path')
const webpack = require("webpack");
const TerserPlugin = require("terser-webpack-plugin");
const dayjs = require("dayjs");
const version = dayjs(new Date()).format("YYYYMMDDhhmm");

let ENV = ""
let devtool = ""
let webpackPlugins = [];
let externals = {
  "vue": "Vue",
  "vue-router": "VueRouter",
  "vuex": "Vuex",
  "vue-i18n": "VueI18n",
  "axios": "axios",
  "lodash": "_",
  // "bootstrap-vue": "BootstrapVue",
  "element-ui": "ELEMENT",
  "aws-sdk": "AWS",
}
let cdn = {
  "version": new Date().getTime(),
  "js": [
    "https://cdn.bootcss.com/vue/2.6.11/vue.min.js",
    "https://cdn.jsdelivr.net/npm/vue-router@3.2.0/dist/vue-router.min.js",
    "https://cdn.jsdelivr.net/npm/vuex@3.6.0/dist/vuex.min.js",
    "https://cdn.jsdelivr.net/npm/vue-i18n@8.22.2/dist/vue-i18n.min.js",
    "https://cdn.jsdelivr.net/npm/axios@0.21.1/dist/axios.min.js",
    "https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js",
    // "https://cdn.jsdelivr.net/npm/bootstrap-vue@2.21.1/dist/bootstrap-vue.min.js",
    // "https://unpkg.com/bootstrap-vue@2.21.1/dist/bootstrap-vue.min.js",
    // "https://unpkg.com/bootstrap-vue@2.21.1/dist/bootstrap-vue-icons.min.js",
    "https://cdn.jsdelivr.net/npm/element-ui@2.15.13/lib/index.min.js",
    "https://sdk.amazonaws.com/js/aws-sdk-2.1413.0.min.js"
  ],
  "css": [
    // "https://unpkg.com/bootstrap@4.6.0/dist/css/bootstrap.min.css",
    // "https://unpkg.com/bootstrap-vue@2.21.1/dist/bootstrap-vue.min.css",
    "https://unpkg.com/element-ui/lib/theme-chalk/index.css"
  ]
}

switch (process.env.NODE_ENV) {
  case "dev":
  case "development":
    ENV = "development"
    break;
  case "test":
  case "testing":
    ENV = "test"
    break;
  case "pre":
  case "production":
    ENV = "production"
    break;
}

if (ENV === "production") {
  devtool = "nosources-source-map"
} else {
  devtool = "eval-cheap-module-source-map"
}

console.log("ENV: " + ENV)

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
    devtool,
    externals,
    resolve: {
      alias: {
        '@themeConfig': path.resolve(__dirname, 'themeConfig.js'),
        '@core': path.resolve(__dirname, 'src/@core'),
        '@validations': path.resolve(
          __dirname,
          'src/@core/utils/validations/validations.js',
        ),
        '@axios': path.resolve(__dirname, 'src/libs/axios'),
      }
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
    optimization: {
      minimize: process.env.NODE_ENV === 'production',
      minimizer: [new TerserPlugin({
        minify: TerserPlugin.uglifyJsMinify,
        parallel: true
      })],
    }
  },
  chainWebpack: config => {
    if (ENV === "production") {
      config.optimization.minimizer('terser').tap((args) => {
        args[0].terserOptions.compress.drop_console = true
        args[0].terserOptions.compress.drop_debugger = true
        args[0].terserOptions.output = {
          comments: false
        }
        return args
      });
    }
    
    config.optimization.splitChunks({
      // include all types of chunks
      chunks: 'all'
    });
    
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
      });
    config.plugin("html").tap(args => {
      args[0].cdn = cdn;
      return args;
    });
    
  },
  transpileDependencies: ['vue-echarts', 'resize-detector'],
}
