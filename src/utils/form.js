import Vue from 'vue';
import i18n from '@/libs/i18n';
import { ValidationObserver, ValidationProvider, extend, localize } from 'vee-validate';
// import { required, email } from '@validations'
import zh from 'vee-validate/dist/locale/zh_CN.json';
import { required, email, integer, min_value } from 'vee-validate/dist/rules'; // 按需引入已有的规则// 设置语言为中文，默认为英文

Vue.component('validation-provider', ValidationProvider);
Vue.component('validation-observer', ValidationObserver);

// 自定义校验规则
Vue.prototype.$extend = extend;

const curLocale = localStorage.getItem('posbee_lang');
if (curLocale === 'zh-hans') {
    localize('zh', zh);
}

// 单个校验 可以只使用就可以完成 ValidationProvider
// 如果涉及整个表单块的校验，一般是需要 ValidationObserver 和 ValidationProvider结合
// ValidationProvider 主要是单个表单项的基础校验
// ValidationObserverl类似于整个表单的监听这，在表单整体提交时可以对表单内每一个设置校验规则的检测
// extend 是我们可以自定义或者扩展校验规则
// 添加内置规则

// input必填校验
extend('inputRequired', {
    ...required,
    message: i18n.t('writePlease') + '{_field_}'
});
//select必选校验
extend('selectRequired', {
    ...required,
    message: i18n.t('selectPlease') + '{_field_}'
});

// 手机号校验
// extend('phone', {
//   validate(value) {
//     return (/^1[123456789]\d{9}$/.test(value))
//   },
//   message: '请输入正确的手机号码'
// })
