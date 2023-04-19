<template>
  <div class="subMenu">
    <div class="headerWrp">菜单</div>
    <div class="contentWrp">
      <SubNav :menus="menus"></SubNav>
      <div class="modeWrp">
        <Card :class="posClass" v-for="(item) in options" :key="item.type" :data="item"></Card>
      </div>
    </div>
  </div>
</template>

<script>
  import Card from './componets/Card'
  import {pagePosition} from '@/mixins/pagePosition'
  export default {
    components: {
      Card
    },
    props: {
      options: {
        type: Array,
        default: () => []
      },
      //用于定位
      posClass: {
        required: true,
        type: String,
        default: ''
      }
    },
    mixins: [pagePosition],
    data(){
      return {
        
      }
    },
    computed: {
      menus() {
        return this.options?.map(item => {
          return item.menus
        }) || []
      },
    },
    mounted() {

    }
  }

</script>

<style lang="scss" scoped>
  .subMenu{
    width: 100%;
    color: #333333;
    padding-left: 118px;
    padding-right: 118px;
    box-sizing: border-box;
    position: relative;
    .headerWrp{
      width: inherit;
      font-weight: bold;
      font-size: 24px;
      line-height: 24px;
      margin-top: 20px;
      margin-bottom: 36px;
      border-bottom: 1px solid #E6E6E6;
      padding-bottom: 26px;
      box-sizing: border-box;
    }
    .contentWrp{
      width: 100%;
      display: flex;
      align-items: flex-start;
      justify-content: flex-start;
      .modeWrp{
        width: 100%;
        height: calc(100vh - 250px);
        overflow-x: inherit;
        overflow-y: scroll;
      }
    }
  }
</style>
