<template>
  <div class="default-card timeWrp w-100 d-flex align-items-center">
    <div class="title">Hi，{{userInfo.username}}</div>
    <div class="time ml-65 d-flex align-items-center">
      <div class="time--item">{{timeObj.hours}}</div>
      <div class="time--roundWrp">
        <div class="round"></div>
        <div class="round"></div>
      </div>
      <div class="time--item">{{timeObj.min}}</div>
      <div class="time--roundWrp">
        <div class="round"></div>
        <div class="round"></div>
      </div>
      <div class="time--item">{{timeObj.seconds}}</div>
      <div class="time-date">
        <span class="color333">{{setWeekText(timeObj.week)}}</span>
        <span class="color333 ml-24">{{timeObj.day}}</span>
      </div>
    </div>
  </div>
</template>

<script>
  import {getweekday, dateFormate} from '@/utils/time'
  import {mapState} from 'vuex'

  export default {
    data() {
      this.weekArr = [
        {week: '一', label: this.$t('Monday')},
        {week: '二', label: this.$t('Tuesday')},
        {week: '三', label: this.$t('Wednesday')},
        {week: '四', label: this.$t('Thursday')},
        {week: '五', label: this.$t('Friday')},
        {week: '六', label: this.$t('Saturday')},
        {week: '日', label: this.$t('Sunday')},
      ]
      return{
        timeObj: {
          week: '',
          day: '',
          hours: '00',
          min: '00',
          seconds: '00'
        }
      }
    },
    computed: {
      ...mapState('user', ['userInfo'])
    },
    mounted() {
      let date = new Date()
      this.timeObj.day = dateFormate(date, 'yyyy-MM-dd')
      this.timeObj.week = getweekday(date)

      clearInterval(this.timeInterval)
      this.timeInterval = setInterval(() => {
        this.timeObj.hours = dateFormate(new Date(), 'hh')
        this.timeObj.min = dateFormate(new Date(), 'mm')
        this.timeObj.seconds = dateFormate(new Date(), 'ss')
      }, 1000)
    },
    methods: {
      setWeekText(week) {
        let obj = this.weekArr.find(obj => week  === obj.week)
        return obj ? obj.label : ''
      }
    }
  }
</script>

<style lang="scss" scoped>
  .timeWrp{
    display: flex;
    justify-content: center;
    padding: 4.28rem 0;
    .time{
      &--item{
        width: 4rem;
        height: 4rem;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #695AFF;
        font-size: 2rem;
        font-weight: bolder;
        background-color: #f9f7fe;
      }
      &--roundWrp{
        width: 1.4rem;
        height: inherit;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        .round{
          width: 0.28rem;
          height: 0.28rem;
          background-color: #CCCCCC;
          border-radius: 50%;
        }
        .round ~ .round{
          margin-top: 0.4rem;
        }
      }
      &-date{
        color: #999999;
        font-size: 1.42rem;
        margin-left: 1.57rem;
      }
    }
  }
  .title{
    color: #333333;
    font-weight: bolder;
    font-size: 2rem;
  }
  .ml-65{
    margin-left: 4.64rem;
  }
</style>
