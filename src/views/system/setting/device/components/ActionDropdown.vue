<template>
  <div>
    <b-button variant="flat-primary" class="p-0" @click="$emit('click')">编辑</b-button>
    <b-dropdown
      variant="link"
      no-caret
      :right="$store.state.appConfig.isRTL"
    >
      <template #button-content>
        <b-button variant="flat-primary" class="p-0" @click="">更多</b-button>
      </template>
      <b-dropdown-item  @click="$emit('click', item)" v-for="(item, index) in btnArr" :key="index">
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
        btnArr: [
          {type: 'deleteBtn', text: '删除'},
          {type: 'rescindBtn', text: '解除绑定'},
          {type: 'addBtn', text: '新建设备'},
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
