<template>
  <div class="default-card mt-12 py-40" id="mealPriceTax">
    <b-row class="px-40 mx-0 mb-28">
      <b-col lg="8" md="8" sm="12" class="p-0">
        <div class="color333 font-weight-bolder font-medium-4">税</div>
      </b-col>
      <b-col lg="4" md="4" sm="12" class="d-flex justify-content-end">
        <b-button variant="outline-primary">管理税</b-button>
      </b-col>
    </b-row>
    <div class="px-40">继承父级税设置</div>
    <div class="px-40 mt-20">
      <b-form-radio
        v-for="item in inheritOptions"
        class="mb-20"
        v-model="inheritValue"
        name="inherit-radios"
        :value="item.value"
        :key="item.value"
      >
        <div class="d-flex">
          <span>{{item.text}}</span>
          <div v-show="item.value === 1" id="tax-tip" class="popover-icon ml-8"></div>
        </div>
      </b-form-radio>
    </div>
    <b-row class="px-40 mx-0" v-show="inheritValue === 2">
      <b-col lg="5" md="6" sm="12" class="d-flex bgFAFAFF py-24 pl-20">
        <b-form-checkbox
          class="mr-28"
          v-for="(item, index) in taxOptions"
          v-model="taxChecked"
          :value="item.value"
          :key="index"
          @change="taxChangeFun"
        >
          {{item.text}}
        </b-form-checkbox>
      </b-col>
    </b-row>
    <b-popover
      target="tax-tip"
      triggers="hover"
      placement="top"
    >
      <span>该餐品关联了2个分组及对应的配置：DRINKS/Wine/Bottle/Red Wine（税1、税2）；DRINKS/Wine/Bottle/Red Wine（税1、税2）。</span>
    </b-popover>
  </div>
</template>

<script>

  export default {
    data() {
      this.options = [
        { text: '单规格价格', value: 1 },
        { text: '多规格价格', value: 2 },
        { text: '指定时间价格', value: 3 }
      ]
      this.priceColumns = [
        //选项标题
        { key: 'specification', label: '规格选项'},
        { key: 'price', label: '价格'},
        //操作
        { key: 'actions' , label: this.$t('actions')},
      ]
      this.inheritOptions = [
        {text: '是', value: 1},
        {text: '否，需要独立做配置', value: 2},
      ]
      this.taxOptions = [
        {text: '税1 (5.61%)', value: 1},
        {text: '税2 (5.61%)', value: 2},
        {text: '免税', value: 3}
      ]
      return {
        radioValue: 3,
        priceTable: [
          {specification: '12212', price: '速度是2'}
        ],
        timeTable: [
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'}
        ],
        //继承父级税收设置
        inheritValue: 1,
        //税收独立配置
        taxChecked: [],
      }
    },
    methods: {
      deletePriceTimeFun() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: '确定删除吗？',
          confirmCallback: () => {

          }
        })
      },
      deleteFun() {

      },
      taxChangeFun(val) {
        if(val[val.length - 1] === 3){
          this.taxChecked = [3]
        }else {
          this.taxChecked = val.filter(item => item !== 3)
        }
      }
    }
  }

</script>

<style lang="scss" scoped>
  .h-76{
    height: 76px;
  }
  .h-40{
    height: 40px;
  }
  ::v-deep .custom-radio{
    margin-top: 20px;
  }
</style>
