import {formatAMPM} from '@/utils/time'

export const businessText = {
  data() {
    this.weekArr = [
      //星期一
      {dayNum: 1, label: this.$t('Monday')},
      //星期二
      {dayNum: 2, label: this.$t('Tuesday')},
      //星期三
      {dayNum: 3, label: this.$t('Wednesday')},
      //星期四
      {dayNum: 4, label: this.$t('Thursday')},
      //星期五
      {dayNum: 5, label: this.$t('Friday')},
      //星期六
      {dayNum: 6, label: this.$t('Saturday')},
      //星期日
      {dayNum: 7, label: this.$t('Sunday')},
    ]
    return {

    }
  },
  methods: {
    showBusinessTextFun(val) {
      const {businessTimeList, businessTimeType, businessTime} = val
       let timeList = []
      //按天
      if(businessTimeType === 1) {
        let business = ''
        JSON.parse(businessTime).map((obj, index) => {
          let time = formatAMPM(new Date(obj.startTime), 'hh:mm am')
          if(index === 0) {
            business = `${business} ${time} - ${formatAMPM(new Date(obj.endTime), 'hh:mm a')}`
          }else {
            business = ` / ${business} ${time} - ${formatAMPM(new Date(obj.endTime), 'hh:mm a')}`
          }
        })
        this.weekArr.map(item => {
          timeList.push(`${item.label}: ${business}`)
        })
      }else{
        //按周
        for (let key in businessTimeList) {
          let week = this.weekArr.find(obj => obj.dayNum === Number(key))
          let business = `${week.label}: `

          businessTimeList[key].map((obj, index) => {
            let time = formatAMPM(new Date(obj.startTime), 'hh:mm am')
            if(index === businessTimeList[key].length - 1) {
              business = `${business} ${time} - ${formatAMPM(new Date(obj.endTime), 'hh:mm a')}`
            }else{
              business = `${business} ${time} - ${formatAMPM(new Date(obj.endTime), 'hh:mm a')} /`
            }
          })
          timeList.push(business)
        }
      }
      return timeList
    }
  }
}
