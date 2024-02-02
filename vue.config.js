const path = require('path')
const webpack = require("webpack");
const TerserPlugin = require("terser-webpack-plugin");
const OptimizeCssAssetsPlugin = require('optimize-css-assets-webpack-plugin');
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
  // "jquery": "jQuery",
  // "bootstrap": "Bootstrap",
  // "bootstrap-vue": "BootstrapVue",
  "element-ui": "ELEMENT",
  "aws-sdk": "AWS"
}
let cdn = {
  "version": new Date().getTime(),
  "js": [
    "https://cdnjs.cloudflare.com/ajax/libs/vue/2.6.12/vue.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/vue-router/3.2.0/vue-router.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/vuex/3.6.0/vuex.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/vue-i18n/8.22.2/vue-i18n.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/axios/0.21.1/axios.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/element-ui/2.15.13/index.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/aws-sdk/2.1413.0/aws-sdk.min.js"
  ],
  "css": [
    "https://cdnjs.cloudflare.com/ajax/libs/element-ui/2.15.13/theme-chalk/index.min.css",
    // "https://cdnjs.cloudflare.com/ajax/libs/element-ui/2.15.13/theme-chalk/fonts/element-icons.ttf",
    // "https://cdnjs.cloudflare.com/ajax/libs/element-ui/2.15.13/theme-chalk/fonts/element-icons.woff"
  ],
  "prefetch": []
}

switch (process.env.ENV) {
  case "dev":
  case "development":
    ENV = "development"
    break;
  case "test":
  case "testing":
    ENV = "test"
    // process.env.NODE_ENV = "development"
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

// externals["bn.js"] = "BN"
// cdn.js.push("https://cdn.jsdelivr.net/npm/bn.js@4.10.0/lib/bn.min.js");

// externals.lodash = {
//   commonjs: 'lodash',
//   amd: 'lodash',
//   root: '_',
// };
// cdn.prefetch.push("https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js")

externals.xlsx = "XLSX"
cdn.prefetch.push("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js")

externals.quill = "_Quill"
cdn.prefetch.push("https://cdnjs.cloudflare.com/ajax/libs/quill/1.3.7/quill.min.js")
cdn.prefetch.push("https://cdnjs.cloudflare.com/ajax/libs/quill/1.3.7/quill.snow.min.css")

// externals["vue-feather-icons"] = "icons"
// cdn.js.push("https://cdn.jsdelivr.net/npm/vue-feather-icons@5.1.0/dist/vue-feather-icons.min.js")

// externals.echarts = "echarts"
// cdn.prefetch.push("https://cdn.jsdelivr.net/npm/echarts@4.8.0/dist/echarts.min.js")

// externals["vue-tour"] = "VueTour"
// cdn.js.push("https://cdn.jsdelivr.net/npm/vue-tour@1.5.0/dist/vue-tour.common.min.js")
// cdn.js.push("https://cdn.jsdelivr.net/npm/vue-tour@1.5.0/dist/vue-tour.min.css")

// externals["sweetalert2"] = "Swal"
// externals["vue-sweetalert2"] = "VueSweetalert2"
// cdn.js.push("https://cdn.jsdelivr.net/npm/sweetalert2@10.16.11/dist/sweetalert2.all.min.js")
// cdn.js.push("https://cdn.jsdelivr.net/npm/sweetalert2@10.16.11/dist/sweetalert2.min.css")
// cdn.js.push("https://cdn.jsdelivr.net/npm/vue-sweetalert2@4.1.1/dist/index.min.js")


// webpackPlugins.push(new webpack.ProvidePlugin({}));
// webpackPlugins.push(new webpack.IgnorePlugin({
//   checkResource(resource) {

//     return true | false;
//   },
// }));

// webpackPlugins.push(
//   new webpack.IgnorePlugin({
//     resourceRegExp: /\/icons\//,
//     contextRegExp: /bootstrap-vue/,
//   })
// );
webpackPlugins.push(new webpack.IgnorePlugin(/^\.\/locale$/, /moment$/));

if (ENV !== "development") {
  webpackPlugins.push(
    new OptimizeCssAssetsPlugin({
      assetNameRegExp: /\.css$/g,
      cssProcessor: require('cssnano'),
      cssProcessorPluginOptions: {
        preset: ['default', { discardComments: { removeAll: true } }],
      },
      canPrint: true
    })
  );
}


module.exports = {
  publicPath: './',
  lintOnSave: false,
  productionSourceMap: false,
  // 指定生成的 index.html 的输出路径(相对于 outputDir)也可以是一个绝对路径。
  // indexPath: 'index.html',
  outputDir: 'dist',
  assetsDir: 'static_' + version,
  css: {
    // extract: true,
    extract: {
      ignoreOrder: true
    },
    loaderOptions: {
      sass: {
        sassOptions: {
          includePaths: ['./node_modules', './src/assets'],
        },
      },
    },
  },
  configureWebpack: {
    mode: ENV === "production" ? "production" : "development",
    devtool,
    externals,
    // module: {
    //   noParse: /jquery|lodash/
    // },
    resolve: {
      extensions: ['.js', '.json', '.jsx'],
      alias: {
        'vue$': 'vue/dist/vue.runtime.esm.js',
        'bootstrap-vue$': 'bootstrap-vue/dist/bootstrap-vue.esm.min.js',
        '@themeConfig': path.resolve(__dirname, 'themeConfig.js'),
        '@core': path.resolve(__dirname, 'src/@core'),
        '@validations': path.resolve(
          __dirname,
          'src/@core/utils/validations/validations.js',
        ),
        '@axios': path.resolve(__dirname, 'src/libs/axios'),
        '@assets': path.resolve(__dirname, 'src/assets'),
        '@components': path.resolve(__dirname, 'src/components'),
        '@pages': path.resolve(__dirname, 'src/views'),
      }
    },
    plugins: webpackPlugins,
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
      usedExports: true,
      minimize: ENV === 'production' || ENV === 'test',
      minimizer: [new TerserPlugin({
        minify: TerserPlugin.uglifyJsMinify,
        parallel: true
      })]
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

    config.plugin('preload').tap(() => [
      {
        rel: 'preload',
        fileBlacklist: [/\.map$/, /hot-update\.js$/, /runtime\..*\.js$/],
        include: 'initial'
      }
    ]);

    config.optimization.splitChunks({
      // include all types of chunks
      chunks: 'all',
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
      })
      config.plugin("html").tap(args => {
          args[0].cdn = cdn;
          return args;
      });
    config.module
      .rule('xlsx')
      .test(/\.(xlsx|xls)$/)
      .use('file-loader')
      .loader('file-loader')
      .options({
        name: '[name].[ext]',
      })
      .end();
  },
  transpileDependencies: ['vue-echarts', 'resize-detector'],
}
