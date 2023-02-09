<template>
  <div class="ws-noWrp">
    <span class="seatBtn" v-if="showDetailBtn" @click="handleClick({type: 'detail', text: '详情'})">详情</span>
    <span class="seatBtn" v-if="!showDetailBtn" @click="handleClick({type: 'seat', text: '入座'})">入座</span>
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
          {type: 'arrivalState', text: '到达状态'},
          {type: 'waitTime', text: '预估等待时长'},
          {type: 'signIn', text: '签到'},
          {type: 'finish', text: '完成'},
          {type: 'restore', text: '恢复等位'},
          {type: 'signOver', text: '过号'},
          {type: 'delete', text: '删除'},
        ]
      }
    },
    computed: {
      otherBtn() {
        const {item} = this
        // let signOver = [2, 3, 4, 7, 8, 9, 10]
        let seat = [1, 2,  10, 5, 6, 7]
        return this.allBtn.filter(obj => {
          const {type} = obj
          let arr = ['remark', 'arrivalState', 'waitTime', 'delete']
          if(arr.some(type => type === obj.type)) {
            return true
          }
          if(type === 'seat' && this.showDetailBtn && seat.some(status => status == item.status)){
            return true
          }
          if(type === 'detail' && !this.showDetailBtn){
            return true
          }
          if(type === 'signIn' && item.status === 1) {
            return true
          }
          if(type === 'signOver' && item.status === 1) {
            return true
          }
          if(type === 'finish' && item.status === 4) {
            return true
          }
          if(type === 'restore' && item.status !== 1) {
            return true
          }
          return false
        })
      },
      showDetailBtn() {
        const {item} = this
        return item.status === 4 || item.status === 8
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
