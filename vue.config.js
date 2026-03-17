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

const isServeCommand = process.argv.includes('serve');
const isCI = process.env.CI === 'true' || Boolean(process.env.JENKINS_URL);
const manualEnableInspector = process.env.ENABLE_CODE_INSPECTOR !== 'false';
// code-inspector 默认关闭；仅本地 serve 且显式开启时启用，避免 CI/build 卡住
const enableCodeInspector = ENV !== 'production' && isServeCommand && !isCI && CodeInspectorPlugin && manualEnableInspector;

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
                vue$: 'vue/dist/vue.runtime.esm.js', // 使用运行时版本，减少体积
                'bootstrap-vue$': 'bootstrap-vue/dist/bootstrap-vue.esm.min.js',
                '@themeConfig': path.resolve(__dirname, 'themeConfig.js'),
                '@core': path.resolve(__dirname, 'src/@core'),
                '@validations': path.resolve(__dirname, 'src/@core/utils/validations/validations.js'),
                '@axios': path.resolve(__dirname, 'src/libs/axios'),
                '@assets': path.resolve(__dirname, 'src/assets'),
                '@components': path.resolve(__dirname, 'src/components'),
                '@pages': path.resolve(__dirname, 'src/views')
            },
            // 优化模块解析，减少查找时间
            modules: ['node_modules', path.resolve(__dirname, 'src')]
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
            // code-inspector 仅本地 serve 显式开启时启用
            ...(enableCodeInspector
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
            usedExports: true, // 启用 Tree Shaking
            sideEffects: false, // 标记为无副作用，帮助 Tree Shaking
            minimize: ENV === 'production',
            minimizer: [
                new TerserPlugin({
                    minify: TerserPlugin.uglifyJsMinify,
                    parallel: true,
                    terserOptions: {
                        compress: {
                            drop_console: ENV === 'production', // 生产环境移除 console
                            drop_debugger: ENV === 'production', // 生产环境移除 debugger
                            pure_funcs: ['console.log', 'console.info', 'console.debug'], // 移除特定函数
                            passes: 2 // 多次压缩以获得更好的压缩效果
                        },
                        mangle: {
                            safari10: true // 兼容 Safari 10
                        },
                        output: {
                            comments: false, // 移除注释
                            beautify: false // 不美化代码
                        }
                    },
                    extractComments: false // 不提取注释到单独文件
                })
            ]
        }
    },
    chainWebpack: (config) => {
        // Terser 配置已在 configureWebpack 中优化，这里可以移除重复配置
        // 如果需要更细粒度的控制，可以在这里添加
        if (ENV === 'production') {
            // 生产环境优化
            config.optimization
                .minimize(true)
                .minimizer('terser')
                .tap((args) => {
                    // 确保压缩配置生效
                    if (!args[0].terserOptions) {
                        args[0].terserOptions = {};
                    }
                    if (!args[0].terserOptions.compress) {
                        args[0].terserOptions.compress = {};
                    }
                    // 合并压缩选项（如果 configureWebpack 中的配置未生效，这里作为备用）
                    Object.assign(args[0].terserOptions.compress, {
                        drop_console: true,
                        drop_debugger: true,
                        pure_funcs: ['console.log', 'console.info', 'console.debug'],
                        passes: 2
                    });
                    if (!args[0].terserOptions.output) {
                        args[0].terserOptions.output = {};
                    }
                    Object.assign(args[0].terserOptions.output, {
                        comments: false,
                        beautify: false
                    });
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

        // 优化代码分割配置
        config.optimization.splitChunks({
            chunks: 'all',
            // 最小 chunk 大小（字节），小于此值的模块不会被单独拆分
            // 降低到 15000，让更小的模块也能被拆分，提高缓存效率
            minSize: 15000,
            // 最大 chunk 大小（字节），超过此值会尝试拆分
            // 降低到 400000，让 chunk 更小，加载更快
            maxSize: 400000,
            // 最小被引用次数，超过此值才会被拆分
            minChunks: 1,
            // 最大异步请求数，用于控制并行加载的 chunk 数量
            maxAsyncRequests: 10,
            // 最大初始请求数，用于控制入口点的并行请求数
            maxInitialRequests: 10,
            // 自动命名分隔符
            automaticNameDelimiter: '~',
            // 缓存组配置
            cacheGroups: {
                // 默认组配置
                default: {
                    minChunks: 2,
                    priority: -20,
                    reuseExistingChunk: true
                },
                // 核心 Vue 生态库（vue、vue-router、vuex、vue-i18n）
                vue: {
                    name: 'chunk-vue',
                    test: /[\\/]node_modules[\\/](vue|vue-router|vuex|vue-i18n|@vue)[\\/]/,
                    priority: 30,
                    chunks: 'all',
                    reuseExistingChunk: true
                },
                // UI 组件库 - Element UI
                elementUI: {
                    name: 'chunk-element-ui',
                    test: /[\\/]node_modules[\\/]element-ui[\\/]/,
                    priority: 25,
                    chunks: 'all',
                    reuseExistingChunk: true
                },
                // UI 组件库 - Bootstrap Vue
                bootstrapVue: {
                    name: 'chunk-bootstrap-vue',
                    test: /[\\/]node_modules[\\/](bootstrap-vue|bootstrap)[\\/]/,
                    priority: 25,
                    chunks: 'all',
                    reuseExistingChunk: true
                },
                // UI 组件库 - Vant
                vant: {
                    name: 'chunk-vant',
                    test: /[\\/]node_modules[\\/]vant[\\/]/,
                    priority: 25,
                    chunks: 'all',
                    reuseExistingChunk: true
                },
                // UI 组件库 - Front UI Admin
                frontUI: {
                    name: 'chunk-front-ui',
                    test: /[\\/]node_modules[\\/]front-ui-admin[\\/]/,
                    priority: 25,
                    chunks: 'all',
                    reuseExistingChunk: true
                },
                // 图表库 - ECharts（包含 zrender）- 异步加载
                echarts: {
                    name: 'chunk-echarts',
                    test: /[\\/]node_modules[\\/](echarts|zrender|vue-echarts)[\\/]/,
                    priority: 20,
                    chunks: 'async', // 改为异步加载，不进入初始 bundle
                    reuseExistingChunk: true
                },
                // 图表库 - ApexCharts - 异步加载
                apexcharts: {
                    name: 'chunk-apexcharts',
                    test: /[\\/]node_modules[\\/](apexcharts|vue-apexcharts)[\\/]/,
                    priority: 20,
                    chunks: 'async', // 改为异步加载，不进入初始 bundle
                    reuseExistingChunk: true
                },
                // 图表库 - Chart.js - 异步加载
                chartjs: {
                    name: 'chunk-chartjs',
                    test: /[\\/]node_modules[\\/](chart\.js|vue-chartjs)[\\/]/,
                    priority: 20,
                    chunks: 'async', // 改为异步加载，不进入初始 bundle
                    reuseExistingChunk: true
                },
                // Excel 处理库 - 异步加载
                excel: {
                    name: 'chunk-excel',
                    test: /[\\/]node_modules[\\/](xlsx|exceljs)[\\/]/,
                    priority: 20,
                    chunks: 'async', // 改为异步加载，不进入初始 bundle
                    reuseExistingChunk: true
                },
                // 富文本编辑器 - 异步加载
                editor: {
                    name: 'chunk-editor',
                    test: /[\\/]node_modules[\\/](quill|vue-quill-editor)[\\/]/,
                    priority: 20,
                    chunks: 'async', // 改为异步加载，不进入初始 bundle
                    reuseExistingChunk: true
                },
                // 工具库 - Lodash - 异步加载
                lodash: {
                    name: 'chunk-lodash',
                    test: /[\\/]node_modules[\\/]lodash[\\/]/,
                    priority: 15,
                    chunks: 'async', // 改为异步加载，不进入初始 bundle
                    reuseExistingChunk: true
                },
                // 工具库 - Dayjs
                dayjs: {
                    name: 'chunk-dayjs',
                    test: /[\\/]node_modules[\\/]dayjs[\\/]/,
                    priority: 15,
                    chunks: 'all',
                    reuseExistingChunk: true
                },
                // 其他大型库 - 异步加载
                largeLibs: {
                    name: 'chunk-large-libs',
                    test: /[\\/]node_modules[\\/](mjml-browser|pinyin-pro|aws-sdk|leaflet|vue2-google-maps|vue2-leaflet)[\\/]/,
                    priority: 15,
                    chunks: 'async', // 改为异步加载，不进入初始 bundle
                    reuseExistingChunk: true
                },
                // 其他 Vue 插件和组件 - 部分异步加载
                vuePlugins: {
                    name: 'chunk-vue-plugins',
                    test: /[\\/]node_modules[\\/]vue-(print-nb|cropper|tour|slider-component|sweetalert2|toastification|good-table|color|select|form-wizard|tree-halower|clipboard2|context|ripple-directive|prism-component|perfect-scrollbar|autosuggest|awesome-swiper|cleave-component|flatpickr-component)[\\/]/,
                    priority: 10,
                    chunks: 'async', // 改为异步加载，不进入初始 bundle（如果某些插件必须在初始加载，可以在代码中同步导入）
                    reuseExistingChunk: true
                },
                // 其他第三方库
                vendors: {
                    name: 'chunk-vendors',
                    test: /[\\/]node_modules[\\/]/,
                    priority: 5,
                    chunks: 'all',
                    reuseExistingChunk: true,
                    // 如果某个库已经在其他组中，则不会进入此组
                    enforce: true
                }
            }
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
