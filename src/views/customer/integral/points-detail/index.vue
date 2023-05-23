<template>
  <div class="default-card pb-24">
    <!-- serch -->
    <b-form class="px-40 pt-40">
      <b-row>
        <b-col cols="12" md="4">
          <!--客户信息 / 关联订单-->
          <b-form-group :label="$t('customerInfo')" label-for="input-default">
            <b-form-input v-model="keyword" placeholder="请输入姓名/手机号/邮箱/相关订单号信息" />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--操作类型-->
          <b-form-group :label="$t('actionsType')" label-for="input-default">
            <v-select v-model="earnType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
              :options="earnTypeOPtions" :clearable="false" />
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col class="d-flex align-items-center flex-wrap">
          <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none" @change="mobileDateChange">
          </MobileDatePicker>
          <!--积分变动时间-->
          <b-form-group :label="$t('dayTime')" label-for="input-default" class="xs-dis-none">
            <!--开始日期 / 结束日期-->
            <el-date-picker v-model="datePicker" type="datetimerange" style="width: 460px" align="right"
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
            <b-button class="resetBtn w-94 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{
              $t('reset') }}
            </b-button>
          </div>
        </b-col>
      </b-row>
    </b-form>

    <!-- table -->
    <b-table ref="refUserListTable" class="position-relative" :items="list" responsive :fields="tableColumns"
      primary-key="id" show-empty :empty-text="$t('tableNoData')">
      <template v-slot:head(check)="{ item }">
        <b-form-checkbox v-model="isCheckAll" @change=""></b-form-checkbox>
      </template>
      <template #cell(check)="{ item }">
        <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
          <b-form-checkbox :value="item.id"></b-form-checkbox>
        </b-form-checkbox-group>
      </template>
      <!-- Column: User -->
      <template #cell(customerInfo)="data">
        <b-media vertical-align="center" style="align-items: center">
          <template #aside>
            <b-avatar size="32" :src="data.item.avatar" variant="light-primary" />
          </template>
          <div>{{ data.item.username }}</div>
          <small class="text-muted">+{{ data.item.mobile }}</small>
        </b-media>
      </template>
      <template #cell(earnType)="{ item }">
        {{ status[item.earnType] }}
      </template>
      <template #cell(points)="{ item }">
        <div v-if="item.earnType === 1 || item.earnType === 3 || item.earnType === 5 || item.earnType === 6"> + {{
          item.points }}</div>
        <div v-else> - {{ item.points }}</div>
      </template>
      <template #cell(operationDetails)="{ item }">
        <div v-if="item.earnType === 1"> 管理员{{ item.operatorName }}操作，积分增加{{ item.points }}。{{ item.note }}</div>
        <div v-else-if="item.earnType === 2"> 管理员{{ item.operatorName }}操作，积分减少{{ item.points }}。{{ item.note }}</div>
        <div v-else-if="item.earnType === 3"> 订单号【{{ item.operatorId }}】，下单获取{{ item.points }}积分奖励。</div>
        <div v-else-if="item.earnType === 4"> 订单号【{{ item.operatorId }}】，下单积分抵现使用{{ item.points }}积分。</div>
        <div v-else-if="item.earnType === 5"> 订单号【{{ item.operatorId }}】退款，下单获取积分扣除{{ item.points }}积分。</div>
        <div v-else-if="item.earnType === 6"> 订单号【{{ item.operatorId }}】退款，下单抵现积分退回{{ item.points }}积分。</div>
        <div v-else-if="item.earnType === 7"> {{ item.points }}积分过期</div>
      </template>
    </b-table>
    <Pagination :tableData="list" :totalRows="totalRows" @pagination="(val) => { }" />

  </div>
</template>
<script>
import vSelect from 'vue-select'
import { mapState } from 'vuex'
import { point_merchant_list } from '@/api/modules/customer'

export default {
  components: {
    vSelect,
  },
  data() {
    return {
      keyword: '',
      earnType: {},
      pageVO: {
        pageNum: 1,
        pageSize: 10,
      },
      totalRows: 0,
      datePicker: [],
      list: [],
      tableColumns: [
        { key: 'check', label: '', width: '50px' },
        { key: 'customerInfo', label: this.$t('customerInfo') },
        { key: 'earnType', label: this.$t('actionsType') },
        { key: 'points', label: this.$t('pointsChanges') },
        { key: 'remainPoint', label: this.$t('excess') },
        { key: 'createTime', label: this.$t('dayTime') },
        { key: 'operationDetails', label: this.$t('operationDetails'), },
      ],
      isCheckAll: false,
      selectedArr: [],
      status: ['', '管理员添加', '管理员减少', '下单获取', '下单使用', '退款退回获得积分', '因下单使用的积分退回', '过期'],
      earnTypeOPtions: [
        { label: '管理员添加', value: 1 },
        { label: '管理员减少', value: 2 },
        { label: '下单获取', value: 3 },
        { label: '下单使用', value: 4 },
        { label: '退款退回获得积分', value: 5 },
        { label: '因下单使用的积分退回', value: 6 },
        { label: '过期', value: 7 },
      ],
      res: [
        {
          createTime: "9/14/22 9:26 PM",
          earnType: 7,
          id: 0,
          mobile: 1254545,
          note: "备注",
          operatorId: 335555555,
          operatorName: "小王",
          points: 100,
          remainPoint: 150,
          userId: 0,
          username:'Lucy'
        },
        {
          createTime: "9/14/22 9:26 PM",
          earnType: 6,
          id: 1,
          mobile: 1254545,
          note: "备注",
          operatorId: 335555555,
          operatorName: "小李",
          points: 100,
          remainPoint: 150,
          userId: 0,
          username:'Rose'
        }
      ]
    };
  },
  computed: {
    ...mapState('user', ['userInfo']),
    earntype() {
      let obj = this.earnTypeOPtions.find(item => item.label === this.earnType.label)
      return obj?.value || ''
    },
    startTime() {
      if (this.datePicker?.length) {
        return this.datePicker[0]?.getTime()
      }
      return null
    },
    endTime() {
      if (this.datePicker?.length) {
        return this.datePicker[0]?.getTime()
      }
      return null
    },
  },
  mounted() {
    this.getPointList()
  },
  methods: {
    getPointList() {
      let data = {
        merchantId: this.userInfo.merchantId,
        keyword: this.keyword,
        startTime: this.startTime,
        endTime: this.endTime,
        earnType: this.earntype,
        pageVO: this.pageVO
      }
      console.log(data, 'cha');
      // point_merchant_list(data).then((res) => {
      // this.totalRows = res.total

      this.list = this.res

      // })
    },
    checkboxChangeFun() {
    },
    queryList() {
      this.getPointList()
    },
    resetSearchBtn() {
      this.keyword = '',
        this.datePicker = []
      this.earnType = ''
      this.pageVO = {
        pageNum: 1,
        pageSize: 10,
      }
      this.getPointList()
    },
    mobileDateChange() { }
  }
}


</script>
<style lang="scss" scoped>
.resetBtn {
  margin-left: 20px;
}
</style>
