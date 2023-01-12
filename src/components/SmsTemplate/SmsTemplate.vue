<template>
  <div class="default-card p-40">
    <div class="d-flex align-items-center mb-20">
      <div class="font-small-4 font-weight-bolder color333 mr-20">排队取号成功后，自动发送该信息</div>
      <b-form-checkbox
        v-model="switchChecked"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
    </div>
    <SmsEditor @change="editorChangeFun"></SmsEditor>
    <b-button class="w-95 mt-40" variant="primary" @click="saveFun">保存</b-button>
  </div>
</template>

<script>
  import SmsEditor from '@/components/SmsEditor/SmsEditor'
  export default {
    components: {
      SmsEditor
    },
    props: {
      id: {
        type: String,
        default: ''
      },
      title: {
        type: String,
        default: ''
      },
      defaultSwitch: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return{
        switchChecked: false,
        SMS: {}
      }
    },
    watch: {
      switchChecked(newVal) {
        this.$emit('switchChange', {id: this.id, newVal})
      },
      defaultSwitch: {
        handler(newVal) {
          this.switchChecked = newVal
        },
        immediate: true
      }
    },
    methods: {
      saveFun() {
        const {id, switchChecked} = this
        this.$emit('saveBtn', {id, switchChecked, ...this.SMS})
      },
      editorChangeFun(val) {
        this.SMS = val
      }
    }
  }

</script>

<style>

</style>
