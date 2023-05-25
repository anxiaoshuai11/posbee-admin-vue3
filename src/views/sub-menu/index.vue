<template>
  <div class="subMenu">
    <div class="headerWrp">{{title}}</div>
    <div class="contentWrp">
      <SubNav :menus="menus" :scrollContainerId="scrollContainerId" :positionId="positionId"></SubNav>
      <div class="modeWrp" :id="scrollContainerId">
        <Card
          :class="posClass"
          v-for="(item) in options"
          :key="item.type"
          :data="item"
          @clickItem="clickItemFun"
        >
        </Card>
      </div>
    </div>

  </div>
</template>

<script>
  import Card from './componets/Card'
  import {pagePosition} from '@/mixins/pagePosition'
  import {waitPreOptions} from "./config/wait-pre"
  import {orderOption} from "./config/order"
  import {customerOption} from "./config/customer"
  import {payOption} from "./config/pay"
  import {systemOption} from "./config/system"

  export default {
    components: {
      Card,
    },
    mixins: [pagePosition],
    data(){
      this.routerArr = [
        {
          title: '等位&预约',
          name: 'wait-pre',
          options: JSON.parse(JSON.stringify(waitPreOptions))
        },
        {
          title: '订单',
          name: 'order',
          options: JSON.parse(JSON.stringify(orderOption))
        },
        {
          title: '客户',
          name: 'customer',
          options: JSON.parse(JSON.stringify(customerOption))
        },
        {
          title: '支付',
          name: 'pay',
          options: JSON.parse(JSON.stringify(payOption))
        },
        {
          title: '系统',
          name: 'system',
          options: JSON.parse(JSON.stringify(systemOption))
        },
      ]
      return {
        posClass: 'menuPos',
        scrollContainerId: 'menuPosContainer',
        options: [],
        title: '',
        positionId: ''
      }
    },
    computed: {
      menus() {
        return this.options?.map(item => {
          return item.menus
        }) || []
      },
    },
    watch: {
      '$route': {
        handler(newVal) {
          let obj = this.routerArr.find(item => item.name === newVal.name)
          if(obj){
            this.title = obj.title
            this.options = obj.options
          }
        },
        immediate: true
      }
    },
    methods: {
      clickItemFun(item) {
        if(item.name){
          this.$router.push({
            name: item.name,
          })
        }else if(item.popupRef) {
          this.$refs[item.popupRef].visible = true
        }
      }
    }
  }

</script>

<style lang="scss" scoped>
  .subMenu{
    width: 100%;
    color: #333333;
    padding-left: 90px;
    padding-right: 90px;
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
        height: calc(100vh - 22rem);
        overflow-x: inherit;
        overflow-y: scroll;
        -ms-overflow-style: none;
        scrollbar-width: none;
        &::-webkit-scrollbar {
          display: none;
        }
      }
    }
  }
</style>
