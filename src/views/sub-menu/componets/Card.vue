<template>
  <div class="cardWrp" :id="data.menus.type">
    <div class="title">{{data.menus.label}}</div>
    <div class="itemWrp cursor-pointer user-select-none" v-for="(item, index) in data.list" :key="index" @click="clickItemFun(item)">
      <div class="menuWrp">
        <div class="text">{{item.label}}</div>
        <div class="remark">{{item.remark}}</div>
      </div>
      <div class="iconWrp">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M15 30L25 20L15 10" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>
  </div>
</template>

<script>

  export default {
    props: {
      data: {
        type: Object,
        default: () => {}
      }
    },
    methods: {
      clickItemFun(item) {
        this.$router.push({
          name: item.name,
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .cardWrp{
    width: 100%;
    padding: 40px 40px 12px 40px;
    background-color: #ffffff;
    color: #333333;
    box-sizing: border-box;
    &:nth-child(n + 2){
      margin-top: 22px;
    }
    .title{
      font-weight: bold;
      font-size: 20px;
      line-height: 24px;
    }
    .itemWrp{
      width: 100%;
      height: 114px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid #E6E6E6;
      &:last-child{
        border: none;
      }
      .menuWrp{
        width: 90%;
        .text{
          font-weight: 400;
          font-size: 18px;
          line-height: 24px;
          margin-bottom: 12px;
        }
        .remark{
          color: #999999;
          font-weight: 400;
          font-size: 16px;
          line-height: 24px;
          margin-top: 10px;
        }
      }
      .iconWrp{
        width: 20%;
        height: inherit;
        display: flex;
        justify-content: flex-end;
        align-items: center;
      }
    }
  }
</style>
