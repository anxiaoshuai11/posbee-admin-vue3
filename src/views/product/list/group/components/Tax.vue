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
        v-model="taxForm.taxExtendEnable"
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
    <b-row class="px-40 mx-0" v-show="taxForm.taxExtendEnable === 0">
      <b-col lg="5" md="6" sm="12" class="d-flex bgFAFAFF py-24 pl-20">
        <b-form-checkbox
          class="mr-28"
          v-for="(item, index) in taxListMap"
          v-model="taxForm.taxIds"
          :value="item.taxId"
          :key="index"
          @change="taxChangeFun"
        >
          <span v-if="item.taxRate">
            <span>{{item.taxName}}</span>
            <span>({{item.taxRate}}%)</span>
          </span>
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
  import {paymant_setting_tax} from '@/api/modules/product'
  import {mapState} from 'vuex'

  export default {
    data() {
      this.inheritOptions = [
        {text: '是', value: 1},
        {text: '否，需要独立做配置', value: 0},
      ]
      return {
        taxForm: {
          //继承父级税收设置
          taxExtendEnable: 1,
          //税收独立配置
          taxIds: []
        },
        taxListMap: []
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
      ...mapState('groupList', ['actionPopup']),
      //免税的id
      isTaxExemptId() {
        return this.taxListMap.find(item => item.isTaxExempt === 1)
      }
    },
    watch: {
      'actionPopup.visible'(newVal) {
        if(!newVal) {
          Object.assign(this.$data, this.$options.data())
          return
        }
        paymant_setting_tax({
          merchantId: this.merchantDetail.merchantId
        }).then(res => {
          this.taxListMap = res.taxListMap[res.taxType] || []
        })
      }
    },
    methods: {
      resetData() {
        Object.assign(this.$data,  this.$options.data())
      },
      taxChangeFun(val) {
        if(val[val.length - 1] === this.isTaxExemptId){
          this.taxForm.taxIds = [this.isTaxExemptId]
        }else {
          this.taxForm.taxIds = val.filter(item => item !== this.isTaxExemptId)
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
