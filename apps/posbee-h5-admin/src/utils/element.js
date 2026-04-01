import Vue from 'vue';
import ElementUI from 'element-ui';
import langEN from 'element-ui/lib/locale/lang/en'; // 引入英文语言包
import localezhhans from 'element-ui/lib/locale/lang/zh-CN'; // 引入中文语言包
import locale from 'element-ui/lib/locale';
import i18n from '@/libs/i18n';

// 中英文切换
const curLocale = localStorage.getItem('posbee_lang');
if (!curLocale || curLocale === 'en') {
    locale.use(langEN);
}

Vue.use(ElementUI, {
    i18n: (key, value) => i18n.t(key, value)
});
