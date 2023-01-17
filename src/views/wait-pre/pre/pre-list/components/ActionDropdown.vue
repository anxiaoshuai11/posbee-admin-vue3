<template>
  <div>
    <span class="seatBtn">入座</span>
    <b-dropdown
      variant="link"
      no-caret
      :right="$store.state.appConfig.isRTL"
    >
      <template #button-content>
        <span>更多</span>
      </template>
      <b-dropdown-item v-for="(item, index) in actionArr" :key="index" @click="$emit('actionsBtn', item)">
        <!--<feather-icon icon="FileTextIcon"/>-->
        <span class="align-middle ml-50">{{item.text}}</span>
      </b-dropdown-item>
    </b-dropdown>
  </div>
</template>

<script>

  export default {
    data() {
      return {
        actionArr: [
          {type: 'detail', text: '查看详情'},
          {type: 'add', text: '新建预约'},
          {type: 'edit', text: '编辑预约'},
          {type: 'arrival', text: '调整到达状态'},
          {type: 'remind', text: '就餐提醒'},
          {type: 'cancel', text: '取消'},
          {type: 'sign', text: '签到'},
          {type: 'delete', text: '删除'},
        ]
      }
    },
    methods: {

    }
  }

</script>

<style lang="scss">
.seatBtn{
  color: #695AFF;
  cursor: pointer;
}
</style>
