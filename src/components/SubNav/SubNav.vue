<template>
  <div class="navWrp">
    <div class="line"></div>
    <div class="contentWrp">
      <div
          v-for="(obj, index) in menusArr"
          :key="index">
        <div v-if="!obj.children" class="d-flex align-items-center" @click="changeMenuFun(obj)">
          <div class="itemWrp" :class="obj.active ? 'item-active' : ''">{{obj.label}}</div>
          <div v-if="obj.children" class="ml-8">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 9L12 15L18 9" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
        <AppCollapse v-if="obj.children">
          <AppCollapseItem isVisible  @visible="visibleChange">
            <template slot="header">
              <div class="d-flex align-items-center">
                <div class="itemWrp">{{obj.label}}</div>
                <div v-if="obj.children" class="ml-8 cursor-pointer user-select-none">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 9L12 15L18 9" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </div>
            </template>
            <div
              class="childrenWrp"
              :class="child.active ? 'item-active' : ''"
              :key="i"
              @click="childrenClickFun(obj, index, child)"
              v-for="(child, i) in obj.children">
              {{child.label}}
            </div>
          </AppCollapseItem>
        </AppCollapse>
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

              if(item.children?.length){
                item.children?.map(child => {
                  child.active = false
                  return child
                })
              }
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

          item.children?.map(child => {
            child.active = false
            return child
          })
          if(item.type === obj.type){
            // let ele = document.getElementById(obj.type)
            // containerEle.scrollTo({ top: ele.offsetTop - 100, behavior: "smooth" });
          }
          return item
        })
      },
      visibleChange() {

      },
      childrenClickFun(obj, index, child) {
        this.menusArr = this.menusArr.map((item) => {
          item.active = false
          return item
        })
        obj.children = obj.children.map(item => {
          item.active = item.type === child.type
          return item
        })
        this.$set(this.menusArr, index, obj)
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
      .itemWrp {
        /*height: 32px;*/
        padding: 16px 0;
        font-weight: 400;
        font-size: 16px;
        line-height: 24px;
        color: #333333;
        cursor: pointer;
        position: relative;
      }


      .childrenWrp{
        padding: 16px 0 16px 12px;
        font-weight: 400;
        line-height: 24px;
        cursor: pointer;
        position: relative;
        color: #666666;
      }
      .item-active {
        color: #695AFF;
        font-weight: bold;
        &::before{
          content: '';
          display: block;
          width: 2px;
          height: 52px;
          background-color: #695AFF;
          position: absolute;
          top: 0;
          left: -22px;
        }
      }
    }
  }
</style>
