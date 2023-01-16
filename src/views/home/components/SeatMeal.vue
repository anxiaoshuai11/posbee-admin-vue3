<template>
  <div class="default-card">
    <b-row>
      <b-col lg="4" sm="12">
        <div class="p-40">
          <div class="d-flex">
            <div class="row-title color999 mr-20">套餐名称</div>
            <div class="meal-tag pl-8 pr-8 color695AFF d-flex align-items-center">基础套餐</div>
          </div>
          <div class="mt-20 d-flex">
            <div class="row-title color999 mr-20">有效期</div>
            <div class="color333">2022-12-12 至 2023-12-12</div>
          </div>
          <b-button style="margin-left: 6.1rem" class="w-95 mt-20"  variant="primary" @click="">去升级</b-button>
        </div>
        <div style="margin-top: 5.71rem">
          <img src="../../../assets/images/home/seat-meal-bg.png" alt="">
        </div>
      </b-col>
      <!--套餐详情-->
      <b-col class="d-flex" lg="8" sm="12">
        <div class="p-20 w-100 h-100">
          <div class="detailWrp p-32">
            <div class="d-flex align-items-center">
              <div class="detailWrp-line"></div>
              <div class="ml-8 color333 font-weight-bolder">套餐详情</div>
            </div>
            <div class="detailWrp--content mt-20">
              <div>1. 多门店创建：实现门店全覆盖，同步上线外卖业务</div>
              <div>2. 点餐系统：餐单快速调整，保持信息实时更新</div>
              <div>3. 等位系统：营造私域流量、业务触达新方式</div>
              <div>4. 预约系统：营造私欲流量、业务触达新方式</div>
            </div>
          </div>
        </div>
      </b-col>
    </b-row>
  </div>
</template>

<script>

  export default {}

</script>

<style lang="scss" scoped>
  .meal-tag {
    height: 1.71rem;
    font-size: 0.85rem;
    background-color: #E1DEFF;
    border-radius: 0.28rem;
  }
  .detailWrp{
    width: 100%;
    height: 100%;
    background-color: #FAFBFF;
    &-line{
      width: 0.28rem;
      height: 0.85rem;
      background-color: #695AFF;
    }
    &--content{
      div{
        line-height: 1.85rem;
        color: #999999;
      }
    }
  }

  .row-title{
    width: 4.68rem;
    text-align: right;
  }
</style>
