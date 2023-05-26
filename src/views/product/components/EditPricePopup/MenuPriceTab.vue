<template>
  <section class="w-100">
    <b-row class="px-0 pt-40 m-0 align-items-center">
      <b-col class="p-0 m-0" lg="8" md="8" sm="12">
        <b-form-group
          label="餐品名称"
          label-for="input-default"
        >
          <b-row class="m-0 ">
            <b-col lg="3" md="6" sm="12" class="p-0">
              <b-form-input v-model="kewords" placeholder="请输入菜单名称"/>
            </b-col>
            <b-col lg="9" md="6" sm="12" class="pl-40">
              <b-button
                v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                variant="primary"
                class="px-32"
                @click="mealListPriceType"
              >查询
              </b-button>
              <b-button
                class="resetBtn cancel-btn ml-20 px-32"
                variant="outline-primary"
                @click="kewords = ''"
              >重置
              </b-button>
            </b-col>
          </b-row>
        </b-form-group>
      </b-col>
      <b-col lg="4" md="4" sm="12" class="p-0 m-0 d-flex justify-content-end align-items-center">
        <span class="mr-20">已选择 <span class="text-danger">{{mealIds.length}}</span> 个餐品</span>
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="danger"
          class="px-32"
          @click="changePriceFun"
        >改价
        </b-button>
      </b-col>
    </b-row>

    <!--<ChangePriceModal ref="ChangePriceModal" :optionType="1" :mealIds="mealIds" :activeIndex="activeIndex"></ChangePriceModal>-->
  </section>
</template>

<script>

  export default {
    data() {
      return {
        kewords: ''
      }
    },
    methods: {
      changePriceFun() {

      }
    }
  }

</script>

<style>

</style>
