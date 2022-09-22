import Vue from 'vue'
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue'

//消息提示
Vue.prototype.$message = {
  show: function ({title, icon, text, variant}, position) {
    Vue.prototype.$toast(
      {
        component: ToastificationContent,
        props: {
          title: title || 'Success',
          icon: icon || 'SuccessIcon',
          text: text,
          variant: variant || 'success',
        },
      },
      {
        position: position || 'top-center',
      }
    )
  },
  success: function (text='', position='top-center') {
    console.log("====进入到message")
    Vue.prototype.$toast(
      {
        component: ToastificationContent,
        props: {
          title: 'Success',
          icon: 'SuccessIcon',
          text: text,
          variant: 'success',
        },
      },
      {
        position: position,
      }
    )
  },
  error: function (text='', position='top-center') {
    Vue.prototype.$toast(
      {
        component: ToastificationContent,
        props: {
          props: {
            title: 'Error',
            icon: 'InfoIcon',
            text: text,
            variant: 'danger',
          },
        },
      },
      {
        position: position,
      }
    )
  }
}
