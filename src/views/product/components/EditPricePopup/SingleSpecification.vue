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
                @click="searchBtnFun"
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
        <span class="mr-20">已选择 <span class="text-danger">5</span> 个餐品</span>
        <b-button
          v-ripple.400="'rgba(255, 255, 255, 0.15)'"
          variant="danger"
          class="px-32"
          @click="searchBtnFun"
        >改价
        </b-button>
      </b-col>
    </b-row>
    <!--table-->
    <div class="table-header mt-40 d-flex align-items-center justify-content-between px-20">
      <div class="check-header d-flex align-items-center">
        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange" class="color999">全选</b-form-checkbox>
      </div>
      <div class="color999 price-header">价格</div>
    </div>
    <vue-perfect-scrollbar
      :settings="{maxScrollbarLength: 150}"
      class="tableScrollWrp"
    >
      <div v-for="(zero, zi) in tableData" :key="zi" class="px-20">
        <GroupItem :group="zero" @toggle="zero.contraction = !zero.contraction"></GroupItem>

        <template v-if="zero.contraction">
          <!--一级-->
          <div v-for="(one, oi) in zero.childMenuList" :key="oi">
            <GroupItem :group="one" class="ml-40" @toggle="one.contraction = !one.contraction"></GroupItem>

            <template v-if="one.contraction">
              <div v-for="(meal, mei) in one.mealList" :key="mei + '1'" >
                <MealItem :meal="meal"></MealItem>
              </div>
              <!--二级-->
              <div v-for="(two, ti) in one.childMenuList" :key="ti">
                <GroupItem :group="two" class="pl-80" @toggle="two.contraction = !two.contraction"></GroupItem>

                <template v-if="two.contraction">
                  <div v-for="(meal, mei) in two.mealList" :key="mei + '2'" >
                    <MealItem :meal="meal" class="pl-120"></MealItem>
                  </div>
                  <!--三级-->
                  <div v-for="(three, ei) in two.childMenuList" :key="ei">
                    <GroupItem :group="three" class="pl-120" @toggle="three.contraction = !three.contraction"></GroupItem>

                    <template v-if="three.contraction">
                      <div v-for="(meal, mei) in three.mealList" :key="mei + '3'" >
                        <MealItem :meal="meal" class="pl-160"></MealItem>
                      </div>
                    </template>
                  </div>
                </template>
              </div>
            </template>

          </div>
        </template>
      </div>
    </vue-perfect-scrollbar>
  </section>
</template>

<script>
  import MealItem from './MealItem'
  import GroupItem from './GroupItem'
  import {tableCheck} from '@/mixins/tableCheck'
  import {mapState} from 'vuex'
  import {
    meal_list_price_type
  } from '@/api/modules/product'

  export default {
    components: {
      MealItem,
      GroupItem
    },
    mixins: [tableCheck],
    data() {
      return {
        kewords: '',
        tableData: [
          {name: '===', price: '22222'}
        ],
        tableChecked: []
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail'])
    },
    created() {
      this.searchBtnFun()
    },
    methods: {
      searchBtnFun() {
        meal_list_price_type({
          merchantId: this.merchantDetail.merchantId,
          mealName: this.kewords,
          //价格策略类型 1:单规格价格 2:多规格价格 3:指定时间价格
          priceStrategyType: 1
        }).then(res => {
          this.tableData = this.setContractionFun(res)
          console.log("==tableData===", this.tableData)
        })
      },
      setContractionFun(val) {
        return val.map(item => {
          item.contraction = true
          if(item.childMenuList) {
            item.childMenuList = this.setContractionFun(item.childMenuList)
          }
          return item
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .table-header{
    width: 100%;
    background-color: #F5F5FA;
  }
  .check-header{
    min-width: 150px;
  }
  .price-header{
    width: 200px;
  }
  .tableScrollWrp{
    height: 60vh;
  }
  .min-h-60{
    min-height: 60px;
  }
  .pl-80{
    padding-left: 80px;
  }
  .pl-120{
    padding-left: 120px;
  }
  .pl-160{
    padding-left: 160px;
  }
/*  .pl-80{
    padding-left: 80px;
  }*/
</style>
