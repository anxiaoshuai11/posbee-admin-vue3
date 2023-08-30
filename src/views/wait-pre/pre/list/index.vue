<template>
  <div class="preList">
    <b-form class="preList--searchWrp">
      <b-row>
        <b-col cols="12" md="4">
          <!--客户信息-->
          <b-form-group
            :label="$t('customerInfo')"
            label-for="input-default"
          >
            <b-form-input v-model="keyword" :placeholder="$t('placeholder.nameMobileAndOrder')"/>
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--订单状态-->
          <b-form-group
            :label="$t('orderStatus')"
            label-for="input-default"
          >
            <v-select
              v-model="orderStatus"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="label"
              :options="orderStatusOption"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <!--来源渠道-->
          <b-form-group
            :label="$t('source')"
            label-for="input-default"
          >
            <v-select
              v-model="source"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="label"
              :options="sourceOption"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col lg="8" md="8" sm="12" class="d-flex align-items-center flex-wrap">
          <MobileDatePicker
            ref="MobileDatePicker"
            class="lg-dis-none md-dis-none sm-dis-none"
            @change="mobileDateChange">
          </MobileDatePicker>
          <!--预约时间-->
          <b-form-group
            :label="$t('reservationTime')"
            label-for="input-default"
            class="xs-dis-none"
          >
            <!--开始日期 /结束日期 -->
            <el-date-picker
              v-model="datePicker"
              style="width: 480px"
              type="datetimerange"
              align="right"
              :start-placeholder="$t('startDate')"
              :end-placeholder="$t('endDate')"
              format="yyyy-MM-dd hh:mm:ss A"
              :default-time="['12:00:00', '08:00:00']">
            </el-date-picker>
          </b-form-group>
        </b-col>
        <b-col lg="4" md="4" sm="12">
          <div class="d-flex justify-content-end pt-24 ml-lg-4 ml-md-1 ml-sm-0">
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
              variant="outline-primary"
              @click="resetSearchBtn"> {{$t('reset')}}
            </b-button>
          </div>
        </b-col>
      </b-row>
    </b-form>
    <!--table容器-->
    <div class="preList--tableCard mt-1">
      <div class="preList--tableCard--header">
        <b-tabs>
          <b-tab
            :title-item-class="['w-lg-112','w-sm-98', 'w-sm-90']"
            :title="item.title"
            :active="item.active"
            @click="changeTableTab(index)"
            v-for="(item, index) in statusTabs"
            :key="index">
          </b-tab>
        </b-tabs>
        <TableSet
          :headerType="2"
          :defaultColumns="defaultColumns"
          @change="tableHeaderChange">
        </TableSet>
      </div>
      <Table
        :tableColumns="tableColumns"
        :tableData="tableData"
        :totalRows="totalRows"
      ></Table>
    </div>
  </div>
</template>

<script>
  import Table from './components/Table'
  import TableSet from '@/components/TableSet/TableSet'
  import {mapState} from 'vuex'
  import {get_common_dictionary}  from '@/api/modules/wait'
  import {get_pre_list} from '@/api/modules/pre'

  export default {
    components: {
      Table,
      TableSet,
    },
    data() {
      return {
        datePicker: [],
        keyword: '',
        orderStatus: {label: this.$t('allStates'), value: ''},
        source: {label: this.$t('allSource'), value: ''},
        sourceOption: [],
        statusTabs: [
          //全部记录
          {status: '1,2,3,4,,5,6,7,8', title: this.$t('totalRecord'), active: true},
          //预约中
          {status: '1', title: this.$t('inAdvance'), active: false},
          //已入座
          {status: '6', title: this.$t('seated'), active: false},
          //已过号
          {status: '', title: this.$t('expiredNumber'), active: false},
          //已取消
          {status: '2,3', title: this.$t('cancelled'), active: false},
        ],
        orderStatusOption: [],
        tableColumns: [
          //客户信息
          { key: 'customerInfo', label: this.$t('customerInfo'), i18Label: 'customerInfo', active: true},
          //预约信息
          { key: 'reservationInfo', label: this.$t('reservationInfo'),i18Label: 'reservationInfo', active: true},
          //预约时间
          { key: 'reservationTime', label: this.$t('reservationTime'),i18Label: 'reservationTime',sortable: true, active: true},
          //提交时间
          { key: 'createTime', label: this.$t('creatTime'),i18Label: 'creatTime',sortable: true, active: true},
          //订单状态
          {key: 'orderStatus', label: this.$t('orderStatus'),i18Label: 'orderStatus', active: true},
          //来源渠道
          {key: 'source', label: this.$t('source'),i18Label: 'source', active: true},
          //备注
          {key: 'remark', label: this.$t('remark'),i18Label: 'remark', active: true},
          //操作
          { key: 'actions' , label: this.$t('actions'),i18Label: 'actions'},
        ],
        tableData: [],
        defaultColumns: [],
        pagination: {
          pageSize: 10,
          pageNum: 1
        },
        //列表的排序
        orderby: 4,
        totalRows: 0
      }
    },
    computed: {
      ...mapState('user', ['userInfo']),
      joinType() {
        let obj = this.sourceOption.find(item => item.label === this.source.label)
        return obj ? obj.value : ''
      },
      status() {
        let obj = this.orderStatusOption.find(item => item.label === this.orderStatus.label)
        return obj?.value || '1,2,3,4,,5,6,7,8'
      },
      startTime() {
        if(this.datePicker?.length) {
          return this.datePicker[0]?.getTime()
        }
        return ''
      },
      endTime() {
        if(this.datePicker?.length) {
          return this.datePicker[1]?.getTime()
        }
        return ''
      }
    },
    mounted() {
      this.defaultColumns =  this.tableColumns
      this.getOption()
      this.getPreList()
      //全局定义更新等位列表的方法
      this.$bus.$on('updatePreList', (pagination, sort) => {
        if(pagination) {
          this.pagination = pagination
        }
        if(sort) {
          this.orderby = sort
        }
        this.getPreList(this.status)
      });
    },
    beforeDestroy() {
      this.$bus.$off('updatePreList')
    },
    methods: {
      mobileDateChange(val) {
        if(val.hasOwnProperty('beginDate') || val.hasOwnProperty('endDate')) {
          this.datePicker = [
            val.beginDate,
            val.endDate
          ]
        }
      },
      changeTableTab(index) {
        this.statusTabs = this.statusTabs.map((item, i) => {
          item.active = false
          if (index === i) {
            item.active = true
            this.pagination.pageNum = 1
            this.getPreList(item.status)
          }
          return item
        })
      },
      getOption() {
        //订单状态
        get_common_dictionary({code: 'RESERVATION_STATUS'}).then((res) => {
          let arr =  [...res.codeValue].map(item  => {
            item.active = false
            return item
          })
          //所有状态
          arr.unshift({
            label: this.$t('allStates'),
            value: ''
          })
          this.orderStatusOption = arr
          this.$store.commit('pre/SET_ORDER_STATUS_OPTION', arr)
        })
        //来源渠道
        get_common_dictionary({code: 'WAITLIST_JOIN_TYPE'}).then(({codeValue}) => {
          if(codeValue) {
            this.sourceOption = codeValue
            //保存来源渠道
            this.$store.commit('pre/SET_SOURCE_OPTION', codeValue)
            //所有渠道
            this.sourceOption.unshift({
              label: this.$t('allSource'),
              value: ''
            })
          }
        })
      },
      //表头改变了
      tableHeaderChange(val) {
        this.tableColumns = val.filter(it => it.key !== 'check')
      },
      getPreList(status) {
        let params = {
          merchantId: this.userInfo.merchantId,
          keyword: this.keyword,
          status: status ? status : this.status,
          joinType: this.joinType,
          //1->预约时间升序 2->预约时间降序 3->创建时间升序 4->创建时间降序
          sort: this.orderby,
          startTime: this.startTime,
          endTime: this.endTime,
          pageVO: {
            ...this.pagination
          }
        }
        get_pre_list(params).then(res => {
          const {reservationVOList} = res
          if(reservationVOList) {
            this.tableData = reservationVOList.list
            this.totalRows = reservationVOList.total || 0
          }
        })
      },
      queryList() {
        //查询状态的tabs是否包含其中,实现联动
        let obj = this.statusTabs.some(item => item.status === this.status)
        if(obj) {
          this.statusTabs = this.statusTabs.map(item => {
            item.active = item.status === this.status
            return item
          })
        }else {
          this.statusTabs = this.statusTabs.map((item, index) => {
            item.active = index === 0
            return item
          })
        }
        this.getPreList()
      },
      resetSearchBtn() {
        this.orderStatus = {label: this.$t('allStates'), value: ''}
        this.source = {label: this.$t('allSource'), value: ''}
        this.datePicker = []
        this.keyword = ''
      }
    }
  }

</script>

<style lang="scss" scoped>

  ::v-deep.app-content {
    padding: 0;
  }

  .preList {
    width: 100%;

    &--searchWrp {
      width: 100%;
      padding: 32px 24px;
      background-color: #ffffff;
    }

    &--tableCard {
      width: 100%;
      background-color: #ffffff;
      padding: 20px 0;

      &--header {
        width: 100%;
        display: flex;
        justify-content: space-between;
        padding: 0 24px;
        box-sizing: border-box;
      }
    }
  }
  ::v-deep .el-date-editor{
    width: 440px;
  }
  .resetBtn {
    margin-left: 20px;
  }
</style>
