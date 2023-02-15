<template>
  <div>
    <b-button variant="flat-primary" class="p-0" @click="$emit('click', {type: 'editBtn'})">编辑</b-button>
    <b-button v-if="isBind === 0" variant="flat-primary" class="p-0 ml-12" @click="$emit('click', {type: 'deleteBtn'})">删除</b-button>
    <b-dropdown
      v-if="isBind === 1"
      variant="link"
      no-caret
      :right="$store.state.appConfig.isRTL"
    >
      <template #button-content>
        <b-button variant="flat-primary" class="p-0" @click="">更多</b-button>
      </template>
      <b-dropdown-item  @click="$emit('click', item)" v-for="(item, index) in allBtn" :key="index">
        <!--<feather-icon icon="FileTextIcon"/>-->
        <span class="align-middle ml-50">{{item.text}}</span>
      </b-dropdown-item>
    </b-dropdown>
  </div>
</template>

<script>

  export default {
    props: {
      isBind: {
        type: [String, Number],
        default: 0
      }
    },
    data() {
      return {
        allBtn: [
          {type: 'deleteBtn', text: '删除'},
          {type: 'unbindBtn', text: '解除绑定'},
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
