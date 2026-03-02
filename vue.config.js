const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');
// 导入gzip
const CompressionWebpackPlugin = require('compression-webpack-plugin');
const dayjs = require('dayjs');
const version = dayjs(new Date()).format('YYYYMMDDhhmm');
// 导入多线程
const HappyPack = require('happypack');
const os = require('os');
// 动态加载 code-inspector-plugin，避免在低版本 Node 环境中出错
// 由于jenkins node版本问题，不能做package.json中引入code-inspector-plugin，所以这里动态加载
let CodeInspectorPlugin = null;
try {
    CodeInspectorPlugin = require('code-inspector-plugin').CodeInspectorPlugin;
} catch (error) {
    console.warn('code-inspector-plugin 加载失败，可能是由于 Node 版本不兼容，将跳过此插件');
}

// 动态加载 webpack-bundle-analyzer，用于分析打包体积
let BundleAnalyzerPlugin = null;
try {
    BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;
} catch (error) {
    console.warn('webpack-bundle-analyzer 未安装，将跳过打包分析');
}

// 开辟一个线程池，拿到系统CPU的核数，happypack 将编译工作利用所有线程
const happyThreadPool = HappyPack.ThreadPool({ size: os.cpus().length });

let ENV = '';
let devtool = '';
const externals = {
    vue: 'Vue',
    'vue-router': 'VueRouter',
    vuex: 'Vuex',
    'vue-i18n': 'VueI18n',
    axios: 'axios',
    'element-ui': 'ELEMENT',
    'aws-sdk': 'AWS'
};
const cdn = {
    version: new Date().getTime(),
    js: [
        'https://cdnjs.cloudflare.com/ajax/libs/vue/2.6.12/vue.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/vue-router/3.2.0/vue-router.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/vuex/3.6.0/vuex.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/vue-i18n/8.22.2/vue-i18n.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/axios/0.21.1/axios.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/element-ui/2.15.13/index.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/aws-sdk/2.1413.0/aws-sdk.min.js'
    ],
    css: [
        'https://cdnjs.cloudflare.com/ajax/libs/element-ui/2.15.13/theme-chalk/index.min.css'
        // "https://cdnjs.cloudflare.com/ajax/libs/element-ui/2.15.13/theme-chalk/fonts/element-icons.ttf",
        // "https://cdnjs.cloudflare.com/ajax/libs/element-ui/2.15.13/theme-chalk/fonts/element-icons.woff"
    ],
    prefetch: []
};

switch (process.env.ENV) {
    case 'dev':
    case 'development':
        ENV = 'development';
        break;
    case 'test':
    case 'testing':
        ENV = 'test';
        process.env.NODE_ENV = 'development';
        break;
    case 'pre':
    case 'production':
        ENV = 'production';
        break;
}

if (ENV === 'production') {
    devtool = 'nosources-source-map';
} else {
    devtool = 'eval-cheap-module-source-map';
}

externals.xlsx = 'XLSX';
cdn.prefetch.push('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');

/* webpackPlugins.push(new webpack.IgnorePlugin(/^\.\/locale$/, /moment$/));

if (ENV === "production") {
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
}*/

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
                    includePaths: ['./node_modules', './src/assets']
                }
            }
        }
    },
    configureWebpack: {
        mode: ENV === 'production' ? 'production' : 'development',
        devtool,
        externals: ENV === 'production' ? externals : {},
        // module: {
        //   noParse: /jquery|lodash/
        // },
        resolve: {
            extensions: ['.js', '.json', '.jsx'],
            alias: {
                vue$: 'vue/dist/vue.runtime.esm.js',
                'bootstrap-vue$': 'bootstrap-vue/dist/bootstrap-vue.esm.min.js',
                '@themeConfig': path.resolve(__dirname, 'themeConfig.js'),
                '@core': path.resolve(__dirname, 'src/@core'),
                '@validations': path.resolve(__dirname, 'src/@core/utils/validations/validations.js'),
                '@axios': path.resolve(__dirname, 'src/libs/axios'),
                '@assets': path.resolve(__dirname, 'src/assets'),
                '@components': path.resolve(__dirname, 'src/components'),
                '@pages': path.resolve(__dirname, 'src/views')
            }
        },
        plugins: [
            // gzip，压缩js
            new CompressionWebpackPlugin({
                filename: '[path].gz[query]', // 压缩文件的输入路径和名称
                algorithm: 'gzip', // 表示使用gzip算法进行压缩
                test: /\.(js|css|html)?$/i, // 正则匹配文件名
                threshold: 10240, // 文件大小阀值，大于或者等于10240字节(10kb)
                minRatio: 0.8, // 最小压缩比例，只有压缩后大小与原始大小的比例大于等于该值时，才会保留压缩后的文件。这里设置为 0.8，表示压缩后的文件大小至少为原始文件大小的 80%。
                deleteOriginalAssets: false, // 保留原始文件
                cache: false // 不启用文件缓存
            }),
            new HappyPack({
                id: 'happybabel',
                loaders: ['babel-loader'],
                threadPool: happyThreadPool
            }),
            // code-inspector-plugin 仅在本地开发服务器（npm run serve）时启用，构建时禁用
            ...(ENV === 'development' && CodeInspectorPlugin
                ? [
                      new CodeInspectorPlugin({
                          bundler: 'webpack'
                      })
                  ]
                : []),
            // webpack-bundle-analyzer 仅在设置 ANALYZE=true 时启用
            ...(process.env.ANALYZE === 'true' && BundleAnalyzerPlugin
                ? [
                      new BundleAnalyzerPlugin({
                          analyzerMode: 'server', // 可选值: 'server', 'static', 'json', 'disabled'
                          openAnalyzer: true, // 是否自动打开浏览器
                          reportFilename: 'bundle-report.html', // 报告文件名
                          defaultSizes: 'parsed', // 显示方式: 'stat', 'parsed', 'gzip'
                          generateStatsFile: true, // 是否生成 stats.json 文件
                          statsFilename: 'bundle-stats.json' // stats.json 文件名
                      })
                  ]
                : [])
        ],
        devServer: {
            // 0.0.0.0配置，可以让loaclhost与本机ip地址都能访问项目
            host: '0.0.0.0',
            port: '80',
            hot: true,
            open: true,
            disableHostCheck: true, // 是否关闭用于 DNS 重绑定的 HTTP 请求的 HOST 检查。
            proxy: {
                '/api/': {
                    target: process.env.VUE_APP_BASE_API,
                    changeOrigin: true,
                    secure: false,
                    pathRewrite: { '^/api/': '/' }
                },
                '/aaa': {
                    target: 'http://192.168.0.169:7188/',
                    changeOrigin: true,
                    pathRewrite: { '^/aaa': '' }
                }
            }
        },
        optimization: {
            usedExports: true,
            minimize: ENV === 'production',
            minimizer: [
                new TerserPlugin({
                    minify: TerserPlugin.uglifyJsMinify,
                    parallel: true
                })
            ]
        }
    },
    chainWebpack: (config) => {
        if (ENV === 'production') {
            config.optimization.minimizer('terser').tap((args) => {
                args[0].terserOptions.compress.drop_console = true;
                args[0].terserOptions.compress.drop_debugger = true;
                args[0].terserOptions.output = {
                    comments: false
                };
                return args;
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
            chunks: 'all'
        });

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
                    'b-embed': 'src'
                };
                return options;
            });
        config.plugin('html').tap((args) => {
            if (ENV === 'production') {
                args[0].cdn = cdn;
            } else {
                args[0].cdn = {
                    js: [],
                    css: [],
                    prefetch: []
                };
            }
            return args;
        });
        config.module
            .rule('xlsx')
            .test(/\.(xlsx|xls)$/)
            .use('file-loader')
            .loader('file-loader')
            .options({
                name: '[name].[ext]'
            })
            .end();
    },
    transpileDependencies: ['vue-echarts', 'resize-detector']
};
