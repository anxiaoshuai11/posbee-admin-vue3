<template>
  <div>
    <b-form-group
      label="开始日期"
      label-for="input-default"
    >
      <flat-pickr
        v-model="beginDate"
        :config="dateConfig"
        placeholder="开始日期"
      />
    </b-form-group>
    <b-form-group
      label="结束日期"
      label-for="input-default"
    >
      <flat-pickr
        v-model="endDate"
        :config="dateConfig"
        placeholder="结束日期"
      />
    </b-form-group>
  </div>
</template>

<script>
  import 'flatpickr/dist/flatpickr.css';				//引入他的css样式
  import {Mandarin} from 'flatpickr/dist/l10n/zh.js';	//引入普通话语言包

  export default {
    data() {
      return {
        beginDate: '',
        endDate: '',
        dateConfig: {
          enableTime: true,
          dateFormat: 'Y-m-d h:i K',
          altInput: true,
          disable:[{from:'1970-01-01',to:'1970-01-01'}],
          // altInputClass: 'time-picker'
          locale: localStorage.getItem('lang') === 'zh-hans' ? Mandarin	: ''		//中文
        }
      }
    },
    watch: {
      beginDate() {

      },
      endDate() {

      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
