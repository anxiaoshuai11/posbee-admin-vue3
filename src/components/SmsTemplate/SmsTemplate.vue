<template>
  <div class="default-card" :class="cardClass">
    <div class="d-flex align-items-center mb-20" v-if="title">
      <div class="font-small-4 font-weight-bolder color333 mr-20">{{title}}</div>
      <b-form-checkbox
        v-show="showSwitch"
        v-model="switchChecked"
        name="check-button"
        switch
        inline
        @change="switchChange"
      >
      </b-form-checkbox>
    </div>
    <!--插槽-->
    <slot name="top"></slot>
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
      //是否需要padding
      noPadding: {
        type: Boolean,
        default: false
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
      cardClass() {
        if(this.noPadding) {
          return ''
        }
        if(!this.showSaveBtn) {
          return 'pl-40 pr-40'
        }
        return 'p-40'
      }
    },
    watch: {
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
      },
      switchChange(val) {
        this.$emit('switchChange', {id: this.id, switch: val})
      }
    }
  }

</script>

<style>

</style>
