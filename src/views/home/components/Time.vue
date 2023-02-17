<template>
  <div class="pb-24 h-100">
    <div class="cardWrp d-flex flex-column align-items-center">
      <div class="cardWrp-title color333 font-weight-bolder">{{$t('hello')}}，{{userInfo.username}}</div>
      <div class="timeWrp mt-30 d-flex">
        <div class="wrapper">{{timeObj.hours}}</div>
        <div class="timeWrp--roundWrp mr-12 ml-12">
          <div class="round"></div>
          <div class="round"></div>
        </div>
        <div class="wrapper">{{timeObj.min}}</div>
        <div class="timeWrp--roundWrp mr-12 ml-12">
          <div class="round"></div>
          <div class="round"></div>
        </div>
        <div class="wrapper">{{timeObj.seconds}}</div>
      </div>
      <div class="mt-24">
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
  .cardWrp {
    width: 100%;
    height: 100%;
    background-color: #ffffff;
    padding-top: 5.71rem;
    padding-bottom: 5.71rem;
    box-sizing: border-box;
    background-image: url("../../../assets/image/home/time_bg.png");
    background-position: right bottom;
    background-repeat: no-repeat;

    &-title {
      font-size: 1.28rem;
    }
  }

  .timeWrp {
    .wrapper{
      width: 2.85rem;
      height: 3.42rem;
      background-color:#f5f2fe;
      border-radius: 0.28rem;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #695AFF;
      font-weight: bold;
    }

    &--roundWrp{
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      .round{
        width: 0.28rem;
        height: 0.28rem;
        background-color: #695AFF;
        border-radius: 50%;
        &:last-child{
          margin-top: 0.28rem;
        }
      }
    }
  }

</style>
