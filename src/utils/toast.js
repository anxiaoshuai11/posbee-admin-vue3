import Vue from 'vue'
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue'

Vue.prototype.$message = function ({title, icon, text, variant}, position) {
  Vue.prototype.$toast(
    {
      component: ToastificationContent,
      props: {
        title: title || 'Error',
        icon: icon || 'InfoIcon',
        text: text,
        variant: variant || 'danger',
      },
    },
    {
      position: position || 'top-center',
    }
  )
}
