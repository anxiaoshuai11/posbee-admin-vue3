/**
 * In monorepo mode this project shares dependency resolution with Vite apps
 * using PostCSS 8, while postcss-rtl@1.x is not compatible and crashes with
 * "Cannot read properties of undefined (reading 'unprefixed')".
 */
module.exports = {
    plugins: []
};
