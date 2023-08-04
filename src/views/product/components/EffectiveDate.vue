<template>
  <Modal
    v-model="visible"
    :title="$t('selectEffectiveDate')"
    size="md"
    :confirmText="$t('confirmBtn')"
    @confirm="updateFun"
    @cancel="visible = false"
  >
    <b-row class="my-40">
      <b-col lg="9" md="10" sm="12" class="mx-auto">
        <div class="mb-20">{{$t('effectiveDate')}}</div>
        <v-select
          v-model="effect"
          :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
          label="label"
          :options="options"
          :clearable="false"
          class="w-200"
        />
        <flat-pickr
          v-show="effect.value === 2"
          v-model="effectDate"
          class="form-control mt-20 w-200"
          :placeholder="$t('selectTime')"
          :config="pickrOption"
        />
        <div class="mt-20 color999">{{$t('publishTips')}}</div>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import {mapState} from 'vuex'
  import {publish_updates} from '@/api/modules/product'

  export default {
    data() {
      this.options = [
        {label: this.$t('ASAP'), value: 1},
        {label: this.$t('customDate'), value: 2},
      ]
      const today = new Date();
      const threeMonthsLater = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate(), today.getHours(), today.getMinutes(), today.getSeconds());
      this.pickrOption = {
        enableTime: true,
        dateFormat: 'm/d/Y h:i K',
        allowInput: true,
        defaultDate: Date.now(),
        minDate: Date.now(),
        //最大时间为当前时间 + 3个月
        maxDate: threeMonthsLater
      }
      return{
        visible: false,
        effect: {label: this.$t('ASAP'), value: 1},
        effectDate: Date.now()
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail'])
    },
    methods: {
      updateFun({hideModal,showSubmitLoading}) {
        publish_updates({
          merchantId: this.merchantDetail.merchantId,
          publishTime: new Date(this.effectDate).getTime(),
          //发布类型 1:立即发布 2:定时发布
          type: this.effect.value
        }).then(res => {
          hideModal()
          showSubmitLoading(false)
          this.$message.success()
          this.$bus.$emit('updatePublishTime')
        })
      }
    }
  }

</script>

<style>

</style>
