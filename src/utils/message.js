import Vue from 'vue';
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue';

// 消息提示 secondary
Vue.prototype.$message = {
    show({ title, icon, text, variant }, position) {
        Vue.prototype.$toast(
            {
                component: ToastificationContent,
                props: {
                    title: title || 'Success',
                    icon: icon || 'SuccessIcon',
                    text,
                    variant: variant || 'success'
                }
            },
            {
                position: position || 'top-center'
            }
        );
    },
    success(text = '', position = 'top-center') {
        Vue.prototype.$toast(
            {
                component: ToastificationContent,
                props: {
                    title: 'Success',
                    icon: 'SuccessIcon',
                    text,
                    variant: 'success'
                }
            },
            {
                position
            }
        );
    },
    error(text = '', position = 'top-center') {
        Vue.prototype.$toast(
            {
                component: ToastificationContent,
                props: {
                    title: 'Error',
                    icon: 'InfoIcon',
                    text,
                    variant: 'danger'
                }
            },
            {
                position: 'top-center'
            }
        );
    }
};
