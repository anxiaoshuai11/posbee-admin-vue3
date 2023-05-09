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
          @change="saleTimeChange"
        >
          {{item.text}}
        </b-form-radio>
      </div>
      <b-row class="m-0 p-0" v-if="salesTimeType === 2 && timeTable.length">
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
                <b-th>价格</b-th>
                <b-th>操作</b-th>
              </b-tr>
            </b-thead>
            <b-tbody>
              <b-tr v-for="(item, index) in timeTable" :key="index">
                <b-th rowspan="999" v-if="item.dateOfWeek === 'day' && index === 0">每天</b-th>
                <b-td v-if="item.dateOfWeek !== 'day'">{{item.dateOfWeek}}</b-td>
                <b-td>{{item.startTime | formatAMPM('hh:mm AM/PM')}} - {{item.endTime | formatAMPM('hh:mm AM/PM')}}</b-td>
                <b-td>{{item.price ? `$ ${Number(item.price) / 100 || ''}` : ''}}</b-td>
                <b-th rowspan="999" v-if="index === 0">
                  <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="editTimeFun">编辑</b-button>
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
    <AddTimeModal
      ref="AddTimeModal"
      :availableType.sync="availableType"
      :modalTitle="modalTitle"
      :salesTimeType.sync="salesTimeType"
      :timeTable.sync="timeTable"
    ></AddTimeModal>
  </div>
</template>

<script>
  import {salesclass_list} from '@/api/modules/product'
  import AddTimeModal from './AddTimeModal'
  import {mapState} from 'vuex'
  import {formatAMPM} from '@/utils/time'

  export default {
    components: {
      AddTimeModal
    },
    props: {
      //初始化数据
      initData: {
        type: Object,
        default: () => {}
      }
    },
    filters: {
      formatAMPM
    },
    data() {
      this.timeOptions = [
        {text: '全部时间', value: 1},
        {text: '指定时间', value: 2},
      ]
      //打印相关配置
      this.hidePrintOptions = [
        {text: '是的，隐藏起来不展示相关价格', value: 1},
        {text: '不，不隐藏相关价格', value: 0}
      ]
      return {
        salesTimeType: 1,
        //按周还是按天
        availableType: 1,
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
        salesclassOptions: [],
        modalTitle: '添加时间'
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
      setForm() {
        const {
          materialPriceHideEnable,
          salesTimeType,
          availableType
        } = this

        //处理价格，价格为分
        let list = this.timeTable.map(item => {
          item.price = parseInt(Number(item.price) * 100)
          return item
        })

        return {
          materialPriceHideEnable,
          salesClassId: this.salesClassId || '',
          salesTimeType,
          //售卖时间json
          salesTime: JSON.stringify({
            availableType,
            list
          })
        }
      }
    },
    watch: {
      salesClassId(newVal) {
        if(!newVal.id){
          this.salesClassId = null
          alert("跳转到新建分类窗口")
        }
      },
      initData(newVal) {
        if(newVal.salesTime){
          let obj = JSON.parse(newVal.salesTime)
          this.availableType = obj.availableType

          this.timeTable = obj.list
        }
        for (let key in newVal){
          if(this.hasOwnProperty(key)){
            this[key] = newVal[key]
          }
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
      resetData() {
        Object.assign(this.$data, this.$options.data())
      },
      deleteTimeFun() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: '确认要删除该售卖时间？按钮取消、确认？',
          confirmCallback: (hideModal) => {
            this.salesTimeType = 1
            this.timeTable = []
            hideModal()
          }
        })
      },
      editTimeFun() {
        this.modalTitle = '编辑时间'
        this.$refs.AddTimeModal.visible = true
      },
      kitchenCheckChange(val) {
        if(val[val.length - 1] === 4) {
          this.kitchenSelected = [4]
        }else {
          this.kitchenSelected = val.filter(item => item !== 4)
        }
      },
      saleTimeChange(val) {
        if(val !== 2) {
          return
        }
        //售卖时间为指定时间,时间的数组为空时显示添加时间弹窗
        if(this.timeTable?.length === 0) {
          this.$refs.AddTimeModal.visible = true
        }
      }
    }
  }

</script>

<style>

</style>
