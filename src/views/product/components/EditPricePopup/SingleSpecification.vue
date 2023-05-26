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
          @click="$refs.ChangePriceModal.visible = true"
        >改价
        </b-button>
      </b-col>
    </b-row>
    <Table
      :tableData="tableData"
      :allTableMealIds="allTableMealIds"
      @checkChange="tableCheckChangeFun">
    </Table>
    <ChangePriceModal ref="ChangePriceModal" :optionType="1" :mealIds="mealIds"></ChangePriceModal>
  </section>
</template>

<script>
  import Table from './Table'
  import ChangePriceModal from './ChangePriceModal'
  import {mapState} from 'vuex'
  import {
    meal_list_price_type,
  } from '@/api/modules/product'

  export default {
    components: {
      Table,
      ChangePriceModal
    },
    data() {
      return {
        kewords: '',
        tableData: [],
        mealIds: [],
        //保存列表所有的餐品id
        allTableMealIds: []
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
    },
    created() {
      this.mealListPriceType()
      this.$bus.$on('mealListPriceType', this.mealListPriceType)
    },
    beforeDestroy() {
      this.$bus.off('mealListPriceType')
    },
    methods: {
      mealListPriceType() {
        meal_list_price_type({
          merchantId: this.merchantDetail.merchantId,
          mealName: this.kewords,
          //价格策略类型 1:单规格价格 2:多规格价格 3:指定时间价格
          priceStrategyType: 1
        }).then(res => {
          this.tableData = this.setContractionFun(res)
        })
      },
      setContractionFun(val) {
        return val.map(item => {
          item.contraction = false

          //获取列表中所有的餐品id
          if(item.mealList?.length) {
            item.mealList.map(item => {
              this.allTableMealIds.push(item.mealId)
            })
          }

          if(item.childMenuList?.length) {
            item.childMenuList = this.setContractionFun(item.childMenuList)
          }
          return item
        })
      },
      tableCheckChangeFun(list) {
        this.mealIds = list
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
