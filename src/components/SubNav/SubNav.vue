<template>
  <div class="navWrp">
    <div class="line"></div>
    <div class="contentWrp">
      <div
          class="item"
          v-for="(obj, index) in menusArr"
          :class="obj.active ? 'item-active' : ''"
          @click="changeMenuFun(obj)"
          :key="index">{{obj.label}}
      </div>
    </div>
  </div>
</template>

<script>

  export default {
    props: {
      menus: {
        type: Array,
        default: () => []
      },
      //右侧容器的id，用于控制滚动
      scrollContainerId: {
        type: String,
        default: ''
      },
      positionId: {
        type: String,
        default: ''
      }
    },
    data() {
      return{
        menusArr: []
      }
    },
    watch: {
      menus: {
        handler(newVal) {
          if(newVal.length) {
            this.menusArr = newVal.map((item, index) => {
              item.active = index === 0
              return item
            })
          }
        },
        immediate: true
      },
      positionId(newVal) {
        this.menusArr = this.menusArr.map(item => {
          item.active = item.type === newVal
          return item
        })
      }
    },
    methods: {
      changeMenuFun(obj) {
        //滚动list的容器
        let containerEle = document.getElementById(this.scrollContainerId)
        this.menusArr = this.menusArr.map(item => {
          item.active = item.type === obj.type
          if(item.type === obj.type){
            let ele = document.getElementById(obj.type)
            containerEle.scrollTo({ top: ele.offsetTop - 100, behavior: "smooth" });
          }
          return item
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .navWrp {
    display: flex;
    justify-content: flex-start;
    .line {
      width: 2px;
      height: inherit;
      background-color: #E6E6E6;
    }

    .contentWrp {
      min-width: 144px;
      padding-left: 20px;
      box-sizing: border-box;
      .item {
        height: 32px;
        font-weight: 400;
        font-size: 16px;
        line-height: 24px;
        color: #333333;
        cursor: pointer;
        position: relative;
        display: flex;
        align-items: center;

        &:nth-child(n+2) {
          margin-top: 20px;
        }
      }

      .item-active {
        color: #695AFF;
        font-weight: bold;
        &::before{
          content: '';
          display: block;
          width: 2px;
          height: inherit;
          background-color: #695AFF;
          position: absolute;
          top: 0;
          left: -22px;
        }
      }
    }

  }
</style>
