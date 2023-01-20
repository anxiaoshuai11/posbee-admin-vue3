<template>
  <div>
    <b-button variant="flat-primary" class="p-0" @click="">编辑</b-button>
    <b-dropdown
      variant="link"
      no-caret
      :right="$store.state.appConfig.isRTL"
    >
      <template #button-content>
        <b-button variant="flat-primary" class="p-0" @click="">更多</b-button>
      </template>
      <b-dropdown-item  @click="$emit('detailBtn')">
        <!--<feather-icon icon="FileTextIcon"/>-->
        <span class="align-middle ml-50">删除</span>
      </b-dropdown-item>
      <b-dropdown-item>
        <span class="align-middle ml-50">解除绑定</span>
      </b-dropdown-item>
      <b-dropdown-item>
        <span class="align-middle ml-50">新建设备</span>
      </b-dropdown-item>
    </b-dropdown>
  </div>
</template>

<script>

  export default {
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
