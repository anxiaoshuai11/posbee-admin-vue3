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
            <b-form-input v-model="queryParms.orderId" :placeholder="$t('placeholder.orderNumber')" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--客户信息-->
          <b-form-group :label="$t('customerInfo')" label-for="input-default">
            <b-form-input v-model="queryParms.userName" :placeholder="$t('placeholder.nameAndMobile')" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--订单状态-->
          <b-form-group :label="$t('orderStatus')" label-for="input-default">
            <v-select v-model="queryParms.orderType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
              :options="orderStatusOPtions" :clearable="false" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--就餐方式-->
          <b-form-group :label="$t('eatWay')" label-for="input-default">
            <v-select v-model="queryParms.orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
              :options="orderStatusOPtions" :clearable="false" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--支付状态-->
          <b-form-group :label="$t('paymentStatus')" label-for="input-default">
            <v-select v-model="queryParms.payStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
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
          <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none" @change="mobileDateChange">
          </MobileDatePicker>
          <!--提交时间-->
          <b-form-group :label="$t('timeofOrder')" label-for="input-default" class="xs-dis-none">
            <!--开始日期 / 结束日期-->
            <el-date-picker v-model="queryParms.createTime" type="datetimerange" style="width: 460px" align="right"
              :start-placeholder="$t('startDate')" :end-placeholder="$t('endDate')" format="yyyy-MM-dd hh:mm:ss A"
              :default-time="['12:00:00', '08:00:00']">
            </el-date-picker>
          </b-form-group>
          <div class="ml-lg-4 ml-md-1 ml-sm-0">
            <!--查询-->
            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="queryList">
              {{ $t('query') }}
            </b-button>
            <!--重置-->
            <b-button class="resetBtn w-94 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{ $t('reset') }}
            </b-button>
          </div>
        </b-col>
      </b-row>
    </b-form>

    <div class="orderList">
      <div class="d-flex justify-content-between algin-items-center mr-2 mt-1 orderList--header">
        <b-tabs>
          <b-tab :title-item-class="['w-lg-120', 'w-md-112', 'w-sm-90']" :title="item.title" :active="item.active"
            v-for="(item, index) in statusTabs" :key="index">
          </b-tab>
        </b-tabs>
        <TableSet :headerType="4" :defaultColumns="defaultColumns" @change="tableHeaderChange">
        </TableSet>
      </div>
      <AllistTable ref="allList" :tableColumns="tableColumns" :tableData="tableData" :totalRows="totalRows">
      </AllistTable>
    </div>


  </div>
</template>

<script>

import AllistTable from './components/ListTable.vue'
import TableSet from '@/components/TableSet/TableSet'
// import RefundList from './components/refundList.vue'
export default {
  components: {
    AllistTable,
    TableSet
  },
  data() {
    return {
      tableColumns: [
        { key: 'check', label: '', width: '50px' },
        { key: 'createTime', label: '下单时间', i18Label: '下单时间', active: true },
        { key: 'orderSort', label: '单号', i18Label: '单号', active: true },
        { key: 'orderId', label: '订单号', i18Label: '订单号', active: true },
        { key: 'customerInfo', label: '客户信息', i18Label: '客户信息', active: true },
        { key: 'orderDetail', label: '订单详情', i18Label: '订单详情', active: true },
        { key: 'totalAmount', label: '总计', i18Label: '总计', active: true },
        // { key: 'eatWay', label: '就餐方式', i18Label: 'eatWay', active: true },
        // { key: 'eatWay', label: '点餐渠道', i18Label: '点餐渠道', active: true },
        { key: 'orderType', label: '订单状态', i18Label: '订单状态', active: true },
        { key: 'payStatus', label: '支付方式', i18Label: '支付方式', active: true },
        { key: 'notes', label: '备注', i18Label: '备注', active: true },
        { key: 'actions', label: '操作', i18Label: 'actions', active: true },
      ],
      statusTabs: [
        { status: '', title: '全部记录', active: true },
        { status: '', title: '在线点餐', active: false },
        { status: '', title: '门店POS点餐', active: false },
      ],
      tableData: [
        {
          customerInfo: { username: "lili", mobile: "215011" },
          orderId: "212111654",
          orderDetail: "#1",
          orderSort: "#1",
          createTime: "2022-12-09 09:26 PM"
        },
      ],
      totalRows: 0,
      // tabArr: [
      //   { text: '全部记录' },
      //   { text: '在线点餐' },
      //   { text: '门店POS点餐' },
      // ],
      activeIndex: 0,
      //所有状态
      orderStatus: { label: this.$t('allStates') },
      orderStatusOPtions: [],
      paymentMethods: {},
      paymentMethodsOption: [],
      datePicker: [],
      defaultColumns: [],
      sourceOption: [],
      // 搜索
      queryParms: {
        orderId: '',
        userName: '',
        orderType: '',
        payStatus: '',
        createTime: ''
      }

    };
  },
  mounted() {
    this.defaultColumns = this.tableColumns
    console.log(this.tableColumns, this.defaultColumns);
  },
  methods: {
    mobileDateChange() { },
    tableHeaderChange(val) {
      // console.log(val, '??');
      // this.tableColumns = [{ key: 'check', label: ''},...val]
    },
    queryList() {
      let parms = {
        ...this.queryParms
      }
      console.log(parms);
      this.$refs.allList.getOrderList(parms)
    },
    resetSearchBtn() {
      this.queryParms = {
        orderId: '',
        userName: '',
        orderType: '',
        payStatus: '',
        createTime: ''
      }
      this.$refs.allList.getOrderList(parms)
    }

  }
}

</script>
<style lang="scss" scoped>
.resetBtn {
  margin-left: 20px;
}

.orderList{
  width: 100%;
  background-color: #fff;
  padding: 20px 0;
  &--header{
    width: 100%;
    padding: 0 24px;
    box-sizing: border-box;
  }
}
</style>
