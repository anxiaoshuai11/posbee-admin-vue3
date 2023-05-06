<template>
  <div class="default-card mt-12 pb-40">
    <div class="color333 font-weight-bolder font-medium-4 p-40">高级配置</div>
    <div class="line"></div>
    <div class="px-40">
      <LineTitle title="销售分类" class="mt-40 mb-20 menuPopupPos" id="menuSales"></LineTitle>
      <v-select
        class="mt-24 w-200"
        v-model="salesClassId"
        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
        label="name"
        :clearable="false"
        :options="salesclassOptions"
        placeholder="请选择销售分类"
      />

      <LineTitle title="售卖时间" class="mt-40 mb-20 menuPopupPos" id="menuSalesTime"></LineTitle>
      <div class="d-flex mt-28">
        <b-form-radio
          v-for="item in timeOptions"
          v-model="salesTimeType"
          class="mr-20"
          name="menu-time"
          :value="item.value"
          :key="item.value"
        >
          {{item.text}}
        </b-form-radio>
      </div>
      <b-row class="m-0 p-0" v-if="salesTimeType === 2">
        <b-col lg="6" md="10" sm="12" class="p-0">
          <b-table-simple
            class="w-100 mb-0 border-e6e6e6 mt-16"
            responsive="lg"
            show-empty
            primary-key="id"
            :empty-text="$t('tableNoData')"
          >
            <b-thead>
              <b-tr>
                <b-th>天</b-th>
                <b-th>时间</b-th>
                <b-th>操作</b-th>
              </b-tr>
            </b-thead>
            <b-tbody>
              <b-tr v-for="(item, index) in timeTable" :key="index">
                <b-td>{{item.day}}</b-td>
                <b-td>{{item.time}}</b-td>
                <b-th rowspan="999" v-if="index === 0">
                  <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="editFun">编辑</b-button>
                  <b-button variant="flat-primary" class="p-0 ws-noWrp ml-40" @click="deleteTimeFun">{{$t('delete')}}</b-button>
                </b-th>
              </b-tr>
            </b-tbody>
          </b-table-simple>
        </b-col>
      </b-row>
      <LineTitle title="打印相关" class="mt-40 mb-20 menuPopupPos" id="menuPrint"></LineTitle>
      <div class="font-medium-1 my-32">隐藏口味加料库选项的价格</div>
      <b-form-radio
        class="mt-20"
        v-for="item in hidePrintOptions"
        v-model="materialPriceHideEnable"
        name="menu-print-indep"
        :value="item.value"
        :key="item.value"
      >
        {{item.text}}
      </b-form-radio>
      <div class="font-medium-1 my-32">后厨打印机：选择选项后，从该分组下订单此商品，将从以下的打印机打印出票据</div>
      <b-form-checkbox
        class="mt-20"
        v-for="item in kitchenCheckBox"
        v-model="kitchenSelected"
        :value="item.value"
        @change="kitchenCheckChange"
      >
        {{item.text}}
      </b-form-checkbox>
    </div>
  </div>
</template>

<script>
  import {salesclass_list} from '@/api/modules/product'
  import {mapState} from 'vuex'

  export default {
    data() {
      this.timeOptions = [
        {text: '全部时间', value: 0},
        {text: '指定时间', value: 1},
      ]
      //打印相关配置
      this.hidePrintOptions = [
        {text: '是的，隐藏起来不展示相关价格', value: 1},
        {text: '不，不隐藏相关价格', value: 0}
      ]
      return {
        salesTimeType: 0,
        timeTable: [
          // {day: '12212', time: '速度是2'},
        ],
        salesClassId: null,
        //是否隐藏口味加料库选项的价格
        materialPriceHideEnable: 1,
        kitchenSelected: [],
        kitchenCheckBox: [
          {text: '选项一', value: 1},
          {text: '选项二', value: 2},
          {text: '选项三', value: 3},
          {text: '无需打印', value: 4},
        ],
        //销售分类
        salesclassOptions: []
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
      setForm() {
        const {materialPriceHideEnable, salesTimeType} = this
        return {
          materialPriceHideEnable,
          salesClassId: this.salesClassId || '',
          salesTimeType,
          //售卖时间json
          salesTime: ''
        }
      }
    },
    watch: {
      salesClassId(newVal) {
        console.log("==newVal", newVal)
        if(!newVal.id){
          this.salesClassId = null
          alert("跳转到新建分类窗口")
        }
      }
    },
    mounted() {
      salesclass_list(this.merchantDetail.merchantId).then(res => {
        res.push({
          id: null,
          description: '',
          name: '+ 新建销售分类'
        })
        this.salesclassOptions = res
      })
    },
    methods: {
      deleteTimeFun() {

      },
      editFun() {

      },
      kitchenCheckChange(val) {
        if(val[val.length - 1] === 4) {
          this.kitchenSelected = [4]
        }else {
          this.kitchenSelected = val.filter(item => item !== 4)
        }
      }
    }
  }

</script>

<style>

</style>
