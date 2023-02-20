<template>
  <div class="default-card p-40">
    <b-row>
      <b-col class="d-flex align-items-center" lg="6" md="12" sm="12">
        <b-avatar
          size="4.57rem"
          :src="merchantDetail.headImg"
          variant="light-primary"
          class="badge-minimal"
        >
          <feather-icon v-if="!merchantDetail.headImg" icon="UserIcon" size="40" />
        </b-avatar>
        <div class="ml-16">
          <div class="font-weight-bolder color333">{{merchantDetail.merchantName}}</div>
          <div class="mt-8 color999">{{merchantDetail.concatMobile}}</div>
          <div class="mt-8 color999">{{merchantDetail.address}}</div>
        </div>
      </b-col>
      <b-col lg="6" md="12" sm="12">
        <div class="mealWrp pt-20 pr-40 pb-20 pl-40">
          <div class="mealWrp--imageWrp">
            <img class="mealWrp--imageWrp-image" src="../../../../../assets/image/meal-and-bill/meal.png" alt="">
          </div>
          <div class=" ml-20">
            <!--基础套餐-->
            <div class="color333 font-weight-bolder">{{$t('basePackage')}}</div>
            <!--<div class="mt-8 mb-8">2022-12-12 至 2023-12-12</div>-->
            <div>
              <b-button variant="flat-warning" class="p-0 d-flex align-items-center" @click="$bus.$emit('underDevelopment')">
                <!--套餐详情-->
                <span>{{$t('packageDetails')}}</span>
                <feather-icon icon="ChevronRightIcon" size="18"/>
              </b-button>
            </div>
          </div>
          <!--去升级-->
          <b-button
            variant="warning"
            class="mt-auto mb-auto ml-auto"
            @click="$bus.$emit('underDevelopment')">{{$t('toUpgrade')}}</b-button>
        </div>
      </b-col>
    </b-row>
  </div>
</template>

<script>
  import {mapState} from 'vuex'
  export default {
    computed: {
      ...mapState('user', ['merchantDetail'])
    },
    methods: {

    }
  }

</script>

<style lang="scss" scoped>
  .mealWrp{
    width: 100%;
    background-color: #FFF8F3;
    border-radius: 0.28rem;
    display: flex;
    align-items: flex-start;
    &--imageWrp{
      width: 3.42rem;
      height: 3.42rem;
      background-color: #ffeadb;
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      &-image{
        width: 2.28rem;
      }
    }
  }

</style>
