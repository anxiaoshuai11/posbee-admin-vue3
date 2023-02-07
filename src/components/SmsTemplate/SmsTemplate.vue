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
    <SmsEditor @change="editorChangeFun" :variable="variableArr"></SmsEditor>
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
      //插入变量的数组
      defaultVariable: {
        type: Array,
        default: () => []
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
      this.allVariable = [
        {key: 'merchant_name', text: '客户名称'},
        {key: 'customer_name', text: '门店名称'},
        {key: 'wait_num', text: '等位号码'},
        {key: 'invite_url', text: '等位URL'},
        {key: '1', text: '反馈URL'},
        {key: '2', text: '桌号'},
        {key: '3', text: '就餐人数'},
        {key: '4', text: '时间'},
        {key: '5', text: '自动过号时间'},
        {key: '6', text: '预约到店时间'},
      ]
      return{
        switchChecked: false,
        SMS: {},
        variableArr: []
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
      },
    },
    watch: {
      defaultVariable: {
        handler(newVal){
          this.variableArr = newVal?.map(item => {
            let obj = this.allVariable.find(obj => item === obj.key)
            return obj
          })
        },
        immediate: true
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
      },
      switchChange(val) {
        this.$emit('switchChange', {id: this.id, switch: val})
      }
    }
  }

</script>

<style>

</style>
