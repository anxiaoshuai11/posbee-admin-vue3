<template>
  <div class="ws-noWrp">
    <span class="seatBtn" v-if="!showSeatBtn" @click="handleClick({type: 'detail', text: '详情'})">详情</span>
    <span class="seatBtn" v-if="showSeatBtn" @click="handleClick({type: 'seat', text: '入座'})">入座</span>
    <b-dropdown
      variant="link"
      no-caret
      :right="$store.state.appConfig.isRTL"
    >
      <template #button-content>
        <span>更多</span>
      </template>
      <b-dropdown-item  @click="handleClick(btn)" v-for="(btn, index) in otherBtn" :key="index">
        <!--<feather-icon icon="FileTextIcon"/>-->
        <span class="align-middle ml-50">{{btn.text}}</span>
      </b-dropdown-item>
    </b-dropdown>
  </div>
</template>

<script>

  export default {
    props: {
      item: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return {
        allBtn: [
          {type: 'seat', text: '入座'},
          {type: 'detail', text: '查看详情'},
          {type: 'remark', text: '编辑备注'},
          {type: 'arrivalState', text: '调整到达状态'},
          {type: 'waitTime', text: '预估等待时长'},
          {type: 'signIn', text: '签到'},
          {type: 'finish', text: '完成'},
          {type: 'restore', text: '恢复等位'},
          {type: 'signOver', text: '过号'},
          {type: 'delete', text: '删除'},
        ],
        statusBtn: {
          //申请中
          1: ['seat', 'detail', 'remark', 'arrivalState', 'waitTime', 'signOver', 'delete'],
          //已取消
          2: ['detail', 'remark','arrivalState','restore'],
          //手动过号
          3: ['detail', 'remark', 'arrivalState', 'restore', 'delete'],
          //自动过号
          10: ['detail', 'remark', 'arrivalState', 'restore', 'delete'],
          //已入座
          4: ['detail', 'remark', 'arrivalState', 'finish', 'restore', 'delete'],
          //部分到达
          5: ['seat', 'detail', 'remark', 'arrivalState', 'waitTime', 'signOver', 'delete'],
          //全部到达
          6: ['seat', 'detail', 'remark', 'arrivalState', 'waitTime', 'signOver', 'delete'],
          //准备入座
          7: ['seat', 'detail', 'remark', 'arrivalState', 'waitTime', 'signOver', 'delete'],
          //已结束
          8: ['detail', 'remark', 'arrivalState'],
          //已删除
          9: ['detail', 'remark', 'arrivalState', 'restore'],
        }
      }
    },
    computed: {
      otherBtn() {
        const {statusBtn} = this
        let curBtnArr = statusBtn[this.item.status]
        return this.allBtn.filter(btn => {
          if(curBtnArr.some(type => type === btn.type)) {
            //如果第一个按钮显示了入座，更多中就不显示
            if(this.showSeatBtn && btn.type === 'seat') {
              return false
            }
            //如果第一个按钮显示了详情，更多中就不显示
            if(!this.showSeatBtn && btn.type === 'detail') {
              return false
            }
            return true
          }
          return false
        })
      },
      showSeatBtn() {
        const {item} = this
        let showSeat = [1, 5, 6, 7]
        return showSeat.some(status => status === item.status)
      }
    },
    methods: {
      handleClick(btn) {
        this.$emit('action', btn, {...this.item})
      }
    }
  }

</script>

<style lang="scss">
.seatBtn{
  color: #695AFF;
  cursor: pointer;
}
</style>
