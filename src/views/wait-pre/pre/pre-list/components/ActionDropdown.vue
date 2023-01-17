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
      <b-dropdown-item v-b-modal.wait-detail-modal @click="$emit('detailBtn')">
        <!--<feather-icon icon="FileTextIcon"/>-->
        <span class="align-middle ml-50">查看详情</span>
      </b-dropdown-item>
      <b-dropdown-item>
        <span class="align-middle ml-50">编辑备注</span>
      </b-dropdown-item>
      <b-dropdown-item>
        <span class="align-middle ml-50">调整到达状态</span>
      </b-dropdown-item>
      <b-dropdown-item>
        <span class="align-middle ml-50">预估等待时长</span>
      </b-dropdown-item>
      <b-dropdown-item>
        <span class="align-middle ml-50">签到</span>
      </b-dropdown-item>
      <b-dropdown-item>
        <span class="align-middle ml-50">过号</span>
      </b-dropdown-item>
      <b-dropdown-item>
        <span class="align-middle ml-50">删除</span>
      </b-dropdown-item>
    </b-dropdown>
  </div>
</template>

<script>

  export default {
    methods: {
      detailBtn() {
        // this.$emit('detailBtn')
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
