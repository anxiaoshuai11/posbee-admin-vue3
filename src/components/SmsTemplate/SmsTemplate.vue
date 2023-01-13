<template>
  <div class="default-card p-40" :style="cardStyle">
    <div class="d-flex align-items-center mb-20">
      <div class="font-small-4 font-weight-bolder color333 mr-20">{{title}}</div>
      <b-form-checkbox
        v-show="showSwitch"
        v-model="switchChecked"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
    </div>
    <SmsEditor @change="editorChangeFun"></SmsEditor>
    <b-button v-show="showSaveBtn" class="w-95 mt-40" variant="primary" @click="saveFun">保存</b-button>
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
      //是否显示switch
      showSwitch: {
        type: Boolean,
        default: true
      },
      //是否显示保存按钮
      showSaveBtn: {
        type: Boolean,
        default: true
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
    computed: {
      cardStyle() {
        let obj = {
          paddingBottom: 0,
          paddingTop: 0
        }
        return this.showSaveBtn ? {} : obj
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
      },
      SMS: {
        handler(newVal) {
          this.$emit('change', newVal)
        },
        deep: true,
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
