<template>
  <div class="waitList">
    <b-form class="waitList--searchWrp">
      <b-row>
        <b-col cols="12" md="4">
          <!--客户信息-->
          <b-form-group
            :label="$t('customerInfo')"
            label-for="input-default"
          >
            <b-form-input v-model="kewords" :placeholder="$t('placeholder.nameMobileAndOrder')"/>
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
        <b-col cols="8" class="d-flex align-items-center flex-wrap">
          <MobileDatePicker
            ref="MobileDatePicker"
            class="lg-dis-none md-dis-none sm-dis-none"
            @change="mobileDateChange">
          </MobileDatePicker>
          <!--提交时间-->
          <b-form-group
            :label="$t('creatTime')"
            label-for="input-default"
            class="xs-dis-none"
          >
            <!--开始日期 / 结束日期-->
            <el-date-picker
              v-model="datePicker"
              type="datetimerange"
              align="right"
              :start-placeholder="$t('startDate')"
              :end-placeholder="$t('endDate')"
              format="yyyy-MM-dd hh:mm:ss A"
              :default-time="['12:00:00', '08:00:00']">
            </el-date-picker>
          </b-form-group>
        </b-col>
        <b-col cols="4">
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
              @click="resetSearchBtn"
              variant="outline-primary">{{$t('reset')}}
            </b-button>
          </div>
        </b-col>
      </b-row>
    </b-form>
    <!--table容器-->
    <div class="waitList--tableCard mt-1">
      <div class="waitList--tableCard--header">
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
          :headerType="1"
          :defaultColumns="defaultColumns"
          @change="tableHeaderChange">
        </TableSet>
      </div>
      <Table
          :tableColumns="tableColumns"
          :tableData="tableData"
          :totalRows="totalRows"
          :sourceOption="sourceOption">
      </Table>
    </div>
  </div>
</template>

<script>
  import Table from './components/Table'
  import TableSet from '@/components/TableSet/TableSet'
  import vSelect from 'vue-select'
  import {
    get_wait_list,
    get_common_dictionary
  } from '@/api/modules/wait'
  import {mapState} from 'vuex'

  export default {
    components: {
      Table,
      TableSet,
      vSelect,
    },
    data() {
      return {
        datePicker: [],
        totalRows: 0,
        //所有状态
        orderStatus: {label: this.$t('allStates')},
        //所有渠道
        source: {label: this.$t('allSource')},
        //关键词搜索
        kewords: '',
        //渠道
        sourceOption: [],
        //订单状态
        orderStatusOption: [],
        statusTabs: [
          //全部记录
          {status: '', title: this.$t('totalRecord'), active: true},
          //等位中
          {status: '1', title: this.$t('neutral'), active: false},
          //已入座
          {status: '4', title: this.$t('seated'), active: false},
          //已过号
          {status: '3,10', title: this.$t('expiredNumber'), active: false},
          //已取消
          {status: '2', title: this.$t('cancelled'), active: false},
        ],
        tableColumns: [
          //客户信息
          {key: 'userInfo', label: '客户信息',i18Label: 'customerInfo', active: true, class: ''},
          //等位信息
          {key: 'waitInfo', label: '等位信息',i18Label: 'waitInfo',active: true, class: '' },
          //提交时间
          {key: 'createTime', label: '提交时间',i18Label: 'creatTime', sortable: true, active: true},
          //等待/预估时长
          {key: 'waitTime', label: '等待/预估时长',i18Label: 'waitEstimatedTime', active: true, class: 'w-200'},
          //订单状态
          {key: 'orderStatus', label: '订单状态',i18Label: 'orderStatus', active: true},
          //来源渠道
          {key: 'source', label: '来源渠道',i18Label: 'source', active: true},
          //备注
          {key: 'remark', label: '备注',i18Label: 'remark', active: true},
          //操作
          {key: 'actions' , label: this.$t('actions'), i18Label: 'actions'},
        ],
        tableData: [],
        defaultColumns: [],
        pagination: {
          pageSize: 10,
          pageNum: 1,
        },
        orderby: 'createTime desc'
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
        return obj?.value || '1,2,3,4,5,6,7,8,9,10'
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
      this.getWaitList()
      this.getSelectOptions()
      //全局定义更新等位列表的方法
      this.$bus.$on('updateWaitList', (pagination, orderby) => {
        if(pagination) {
          this.pagination = pagination
        }
        if(orderby) {
          this.orderby = orderby
        }
        this.getWaitList(this.status)
      });
    },
    beforeDestroy() {
      this.$bus.$off('updateWaitList')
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
            this.getWaitList(item.status)
          }
          return item
        })
      },
      //查询列表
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
        this.getWaitList()
      },
      //表头改变了
      tableHeaderChange(val) {
        this.tableColumns = val.filter(it => it.key !== 'check')
      },
      getWaitList(status) {
        let params = {
          kewords: this.kewords,
          merchantId: this.userInfo.merchantId,
          status: status ? status : this.status,
          joinType: this.joinType,
          //排序，1是倒叙
          sortType: '',
          startTime: this.startTime,
          endTime: this.endTime,
          orderby: this.orderby,
          ...this.pagination
        }
        get_wait_list(params).then(res => {
          if(res) {
            this.tableData = res.list
            this.totalRows = res.total || 0
          }
        })
      },
      getSelectOptions() {
        //等位状态
        get_common_dictionary({code: 'WAITLIST_STATUS'}).then(({codeValue}) => {
          if(codeValue) {
            this.orderStatusOption = codeValue
            //保存订单状态的配置
            this.$store.commit('wait/SET_ORDER_STATUS_OPTION', codeValue)
            //所有状态
            this.orderStatusOption.unshift({
              label: this.$t('allStates'),
              value: ''
            })
          }
        })
        //加入类型
        get_common_dictionary({code: 'WAITLIST_JOIN_TYPE'}).then(({codeValue}) => {
          if(codeValue) {
            this.sourceOption = codeValue
            //保存来源渠道
            this.$store.commit('wait/SET_SOURCE_OPTION', codeValue)
            //所有渠道
            this.sourceOption.unshift({
              label: this.$t('allSource'),
              value: ''
            })
          }
        })
      },
      resetSearchBtn() {
        this.$refs['MobileDatePicker'].clearDate()
        this.orderStatus = {label: this.$t('allStates')}
        this.source = {label: this.$t('allSource')}
        this.kewords = ''
        this.datePicker = []
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';

  ::v-deep.app-content {
    padding: 0;
  }

  .waitList {
    width: 100%;

    &--searchWrp {
      width: 100%;
      padding: 32px 24px;
      background-color: #ffffff;
    }

    &--tableCard {
      width: 100%;
      background-color: #ffffff;
      padding: 20px 0 0;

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

  ::v-deep {
    .col-waitTime {
      min-width: 14rem;
    }
  }

</style>