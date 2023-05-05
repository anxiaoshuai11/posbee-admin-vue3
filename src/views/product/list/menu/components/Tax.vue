<template>
  <div class="default-card mt-12 p-40" id="menuTax">
    <b-row>
      <b-col class="color333 font-weight-bolder font-medium-4">税</b-col>
      <b-col lg="4" md="4" sm="12" class="d-flex justify-content-end">
        <b-button variant="outline-primary">管理税</b-button>
      </b-col>
    </b-row>
    <b-row class="m-0 p-0">
      <b-col lg="5" md="6" sm="12" class="p-0 m-0">
        <b-form-checkbox
          class="mt-20"
          v-for="(item, index) in taxListMap"
          v-model="taxChecked"
          :value="item.taxId"
          :key="index"
          @change="taxChangeFun"
        >
          {{item.taxName}}
        </b-form-checkbox>
      </b-col>
    </b-row>
  </div>
</template>

<script>
  import {paymant_setting_tax} from '@/api/modules/recommend'
  import {mapState} from 'vuex'

  export default {
    data() {
      return {
        //选中
        taxChecked: [],
        taxListMap: []
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail'])
    },
    mounted() {
      paymant_setting_tax({merchantId: this.merchantDetail.merchantId}).then(res => {
        this.taxListMap = res.taxListMap[res.taxType] || []
      })
    },
    methods: {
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
