<template>
  <!--点餐渠道-->
  <div class="default-card p-40 mt-12" id="mealChannel">
    <div class="color333 font-weight-bolder font-medium-4 mb-40 ">点餐渠道</div>
    <b-row class="m-0 p-0">
      <b-col lg="12" md="12" sm="12">
        <b-form-checkbox
          v-model="channel"
          v-for="(item, index) in channelOptions"
          :key="index"
          :value="item.value"
        >
          {{item.text}}
        </b-form-checkbox>
      </b-col>
    </b-row>
    <b-row class="m-0 p-0">
      <b-col lg="12" md="12" sm="12" class="d-flex pl-40 mt-20">
        <b-form-checkbox
          class="mr-20"
          v-model="online"
          v-for="(item, index) in onlineOptions"
          :key="index"
          :value="item.value"
        >
          {{item.text}}
        </b-form-checkbox>
      </b-col>
    </b-row>
  </div>
</template>

<script>

  export default {
    data() {
      this.channelOptions = [
        {text: '线上点餐', value: 1}
      ]
      this.onlineOptions = [
        {text: '自营外卖', value: 1},
        {text: '门店自提', value: 2},
        {text: '车道自提', value: 3},
      ]
      return {
        channel: 1,
        online: 0
      }
    }
  }

</script>

<style>

</style>
