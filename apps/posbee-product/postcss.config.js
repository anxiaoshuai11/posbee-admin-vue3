/**
 * 独立配置：避免使用仓库根目录指向的 posbee-h5-admin/postcss.config.js。
 * postcss-rtl@1.x 与 PostCSS 8（Vite 8）不兼容，会触发 unprefixed 报错。
 */
export default {
  plugins: []
}
