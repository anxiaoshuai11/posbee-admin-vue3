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
          {type: 'addPre', text: '新建预约'},
          {type: 'editPre', text: '编辑预约'},
          {type: 'remark', text: '编辑备注'},
          {type: 'signIn', text: '签到'},
          {type: 'arrivalState', text: '到达状态'},
          {type: 'remindTime', text: '就餐到时提醒'},
          {type: 'cancel', text: '取消'},
          {type: 'finish', text: '完成'},
          {type: 'restore', text: '恢复预约'},
          {type: 'delete', text: '删除'},
        ],
        statusBtn: {
          //预约中
          1: ['seat', 'detail', 'addPre', 'editPre', 'remark','arrivalState', 'remindTime', 'cancel', 'signIn', 'delete'],
          //商家取消
          2: ['detail', 'addPre', 'editPre', 'remark', 'arrivalState','restore'],
          //客户取消
          3: ['detail', 'addPre', 'editPre', 'remark', 'arrivalState','restore'],
          //部分到达
          4: ['seat', 'detail', 'addPre', 'editPre', 'remark','arrivalState', 'remindTime', 'cancel', 'signIn', 'delete'],
          //全部到达
          5: ['seat', 'detail', 'addPre', 'editPre', 'remark','arrivalState', 'remindTime', 'cancel', 'signIn', 'delete'],
          //已入座
          6: ['detail', 'addPre', 'editPre', 'remark', 'arrivalState', 'finish', 'restore', 'delete'],
          //已删除
          7: ['detail', 'addPre', 'editPre', 'remark', 'arrivalState', 'restore'],
          //准备入座
          8: ['detail', 'addPre', 'editPre', 'remark', 'arrivalState']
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
        let showSeat = [1, 4,5,8]
        return showSeat.some(status => item.status == status)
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
