<template>
  <div class="header">
    <div class="header--tabs">
      <div
        class="header--tabs-item"
        :class="item.active ? 'active' : ''"
        @click="changeTab(index)"
        :key="index"
        v-for="(item, index) in tabsArr">{{item.title}}
      </div>
    </div>
    <b-button class="header-urlBtn" variant="outline-primary">等位URL</b-button>
  </div>
</template>

<script>
  export default {
    data() {
      return {
        tabsArr: [
          {title: '等位列表', active: true},
          {title: '基础设置', active: false},
          {title: 'SMS信息设置', active: false},
          {title: '手动发送信息设置', active: false},
          {title: '人数规模设置', active: false},
        ]
      }
    },
    methods: {
      changeTab(index) {
        this.tabsArr = this.tabsArr.map((item, i) => {
          item.active = false
          if (index === i) {
            item.active = true
          }
          return item
        })
      }
    }
  }

</script>

<style lang="scss">
.header{
  width: 100%;
  display: flex;
  align-items: center;
  /*justify-content: space-between;*/
  flex-wrap: nowrap;
  overflow: auto;

  &--tabs {
    display: flex;
    &-item {
      padding: 8px 24px;
      background-color: #FAFAFA;
      display: flex;
      justify-content: center;
      align-content: center;
      font-size: 12px;

      &:nth-child(n + 2) {
        margin-left: 4px;
      }

      &:hover {
        cursor: pointer;
      }
    }
  }
  &-urlBtn{
    width: 80px;
    height: 28px;
    font-size: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0;
    margin-left: auto;
    margin-right: 0;
    margin-bottom: 6px;
  }
}
</style>
