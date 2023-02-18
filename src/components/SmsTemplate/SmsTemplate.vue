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
      <slot name="switch-left"></slot>
    </div>
    <!--插槽-->
    <slot name="top"></slot>
    <SmsEditor
      :defaultHTML="defaultHTML"
      @change="editorChangeFun"
      :variable="variableArr"
      :previewRemark="previewRemark">
    </SmsEditor>
    <!--保存-->
    <b-button
      v-show="showSaveBtn"
      class="w-95 mt-40"
      variant="primary"
      @click="saveFun">
      {{$t('save')}}
    </b-button>
  </div>
</template>

<script>
  import SmsEditor from '@/components/SmsEditor/SmsEditor'
  export default {
    components: {
      SmsEditor
    },
    props: {
      smsId: {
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
      },
      previewRemark: {
        type: String,
        default: ''
      },
      defaultHTML: {
        type: String,
        default: ''
      }
    },
    data() {
      this.allVariable = [
        //客户名称
        {key: 'customer_name', text: this.$t('customerName')},
        //门店名称
        {key: 'merchant_name', text: this.$t('merchantName')},
        //等位号码
        {key: 'wait_num', text: this.$t('waitNumber')},
        //等位URL
        {key: 'invite_url', text: this.$t('waitUrl')},
        //反馈URL
        {key: 'feedback_url', text: this.$t('feedbackURL')},
        // {key: 'wait_num', text: '桌号'},
        //就餐人数
        {key: 'people_num', text: this.$t('numberDiners')},
        //时间
        {key: 'time', text: this.$t('dayTime')},
        //自动过号时间
        {key: 'noshow_time', text: this.$t('automaticTime')},
        //以下为预约的
        //预约时间
        {key: 'reservation_time', text: this.$t('reservationTime')},
        //预约URL
        {key: 'notice_url', text: this.$t('reservationURL')},
        //预约人数
        {key: 'customer_num', text: this.$t('reservationPeople')},
        //提醒时间
        {key: 'time', text: this.$t('reminderTime')}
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
        const {smsId, switchChecked} = this
        this.$emit('saveBtn', {smsId, switchChecked, ...this.SMS})
      },
      editorChangeFun(val) {
        this.SMS = val
      },
      switchChange(val) {
        this.$emit('switchChange', {smsId: this.smsId, switch: val})
      }
    }
  }

</script>

<style>

</style>
