<template>
  <div class="pl-40 pr-40">
    <AppCollapse>
      <AppCollapseItem isVisible  @visible="visibleChange">
        <template slot="header">
          <div class="d-flex justify-content-between cursor-pointer">
            <div class="d-flex">
              <svg class="icon" :class="contraction ? '' : 'contraction'" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 14L4 6L16 6L10 14Z" fill="#CCCCCC"/>
              </svg>
              <span class="font-weight-bolder ml-8">菜单名称</span>
            </div>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="20" height="20" fill="white"/>
              <path fill-rule="evenodd" clip-rule="evenodd" d="M12 4C12 5.10457 11.1046 6 10 6C8.89543 6 8 5.10457 8 4C8 2.89543 8.89543 2 10 2C11.1046 2 12 2.89543 12 4ZM12 10C12 11.1046 11.1046 12 10 12C8.89543 12 8 11.1046 8 10C8 8.89543 8.89543 8 10 8C11.1046 8 12 8.89543 12 10ZM10 18C11.1046 18 12 17.1046 12 16C12 14.8954 11.1046 14 10 14C8.89543 14 8 14.8954 8 16C8 17.1046 8.89543 18 10 18Z" fill="#333333"/>
            </svg>
          </div>
        </template>
        <div
          class="group mt-16 pl-28 cursor-pointer user-select-none"
          :class="group.highlight ? 'highlight': ''"
          v-for="(group, index) in item.list"
          :key="index">{{group.text}}
        </div>
      </AppCollapseItem>
    </AppCollapse>
    <b-button
      size="md"
      class="w-100 mt-24 mb-40 d-flex align-items-center justify-content-center"
      variant="outline-primary"
      @click="">
      <feather-icon icon="PlusIcon" size="18"/>
      <span class="ml-12">添加分组</span>
    </b-button>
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
      return{
        //是否收缩
        contraction: true
      }
    },
    methods: {
      visibleChange(val) {
        this.contraction = val
      }
    }
  }

</script>

<style lang="scss" scoped>
  .group{
    width: 100%;
    line-height: 24px;
  }
  .highlight{
    color: #695AFF;
  }
  .icon{
    transform: rotate(0);
    transition: 500ms all;
  }
  .contraction{
    transform: rotate(-90deg);
  }
</style>
