<template>
  <div class="default-card pb-24">
    <div class="w-100 px-40 pt-40 d-flex justify-content-between">
      <SubTitle title="在线点餐订单"></SubTitle>
      <div>
        <b-button size="md" variant="primary">导出</b-button>
      </div>
    </div>

    <b-form class="px-40 pt-40">
      <b-row>
        <b-col cols="12" md="4">
          <!--订单号-->
          <b-form-group :label="$t('orderNumber')" label-for="input-default">
            <b-form-input v-model="kewords" :placeholder="$t('placeholder.orderNumber')" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--客户信息-->
          <b-form-group :label="$t('customerInfo')" label-for="input-default">
            <b-form-input v-model="kewords" :placeholder="$t('placeholder.nameAndMobile')" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--订单状态-->
          <b-form-group :label="$t('orderStatus')" label-for="input-default">
            <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
              :options="orderStatusOPtions" :clearable="false" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--就餐方式-->
          <b-form-group :label="$t('orderStatus')" label-for="input-default">
            <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
              :options="orderStatusOPtions" :clearable="false" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--支付状态-->
          <b-form-group :label="$t('paymentStatus')" label-for="input-default">
            <v-select v-model="source" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
              :options="sourceOption" :clearable="false" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--支付方式-->
          <b-form-group :label="$t('paymentMethods')" label-for="input-default">
            <v-select v-model="paymentMethods" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
              :options="paymentMethodsOption" :clearable="false" />
          </b-form-group>
        </b-col>
      </b-row>



      <b-row>
        <b-col class="d-flex align-items-center flex-wrap">
          <MobileDatePicker
            ref="MobileDatePicker"
            class="lg-dis-none md-dis-none sm-dis-none"
            @change="mobileDateChange">
          </MobileDatePicker>
          <!--提交时间-->
          <b-form-group
            :label="$t('timeofOrder')"
            label-for="input-default"
            class="xs-dis-none"
          >
            <!--开始日期 / 结束日期-->
            <el-date-picker
              v-model="datePicker"
              type="datetimerange"
              style="width: 460px"
              align="right"
              :start-placeholder="$t('startDate')"
              :end-placeholder="$t('endDate')"
              format="yyyy-MM-dd hh:mm:ss A"
              :default-time="['12:00:00', '08:00:00']">
            </el-date-picker>
          </b-form-group>
          <div class="ml-lg-4 ml-md-1 ml-sm-0">
            <!--查询-->
            <b-button
              v-ripple.400="'rgba(255, 255, 255, 0.15)'"
              variant="primary"
              class="w-94"
              @click="queryList"
            >
              {{$t('query')}}
            </b-button>
            <!--重置-->
            <b-button
              class="resetBtn w-94 cancel-btn"
              @click="resetSearchBtn"
              variant="outline-primary">{{$t('reset')}}
            </b-button>
          </div>
        </b-col>
      </b-row>
    </b-form>
    <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-1">
      <template slot="right">
        <TableSet
          :headerType="2"
          :defaultColumns="defaultColumns"
          @change="tableHeaderChange">
        </TableSet>
      </template>
    </Tab>

    <All v-show="activeIndex === 0" :tableColumns="tableColumns"></All>


  </div>
</template>

<script>
import All from './components/all.vue'
// import Table from './components/Table'
  import TableSet from '@/components/TableSet/TableSet'
export default {
  components: { 
    All,
    // Table, 
    TableSet },
  data() {
    this.tableColumns = [
        {key: 'check', label: '', width: '50px' },
        {key: 'createdTime', label: '下单时间', i18Label: 'createdTime', active: true},
        {key: 'number', label: '单号', i18Label: 'number', active: true},
        {key: 'orderNumber', label: '订单号', i18Label: 'orderNumber', active: true},
        {key: 'customerInfo', label: '客户信息', i18Label: 'customerInfo', active: true},
        {key: 'orderDetail', label: '订单详情', i18Label: 'orderDetail', active: true},
        {key: 'total', label: '总计', i18Label: 'total', active: true},
        {key: 'eatWay', label: '就餐方式', i18Label: 'eatWay', active: true},
        {key: 'actions', label: '操作', i18Label: 'actions', active: true},
      ]
    return {
      tabArr: [
        { text: '全部记录' },
        { text: '在线点餐' },
        { text: '门店POS点餐' },
      ],
      activeIndex: 0,
      //所有状态
      orderStatus: { label: this.$t('allStates') },
      orderStatusOPtions: [],
      paymentMethods: {},
      paymentMethodsOption: [],
      datePicker: [],
      defaultColumns: [],
    };
  },
  mounted(){
    this.defaultColumns =  this.tableColumns
    console.log(this.defaultColumns, this.tableColumns,"this.defaultColumns");
  },
  methods:{
    mobileDateChange(){},
    tableHeaderChange(){},
  }
}

</script>
<style lang="scss" scoped>
.resetBtn {
  margin-left: 20px;
}

</style>