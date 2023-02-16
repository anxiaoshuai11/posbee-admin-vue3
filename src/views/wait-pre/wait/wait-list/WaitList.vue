<template>
  <div class="waitList">
    <b-form class="waitList--searchWrp">
      <b-row>
        <b-col cols="12" md="4">
          <b-form-group
            label="客户信息"
            label-for="input-default"
          >
            <b-form-input v-model="kewords" placeholder="请输入客户名称/电话"/>
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <b-form-group
            label="订单状态"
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
          <b-form-group
            label="来源渠道"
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
        <b-col cols="12" lg="4" md="7">
          <b-form-group
            label="到店时间"
            label-for="input-default"
          >
            <el-date-picker
              v-model="datePicker"
              type="datetimerange"
              align="right"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="yyyy-MM-dd hh:mm:ss A"
              :default-time="['12:00:00', '08:00:00']">
            </el-date-picker>
          </b-form-group>
        </b-col>
        <b-col cols="12" lg="3" md="4" class="d-flex align-items-center">
          <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            variant="primary"
            class="w-95"
            @click="queryList"
          >
            查询
          </b-button>
          <b-button
            class="resetBtn w-95 cancel-btn"
            @click="resetSearchBtn"
            variant="outline-primary">重置
          </b-button>
        </b-col>
      </b-row>
    </b-form>
    <!--table容器-->
    <div class="waitList--tableCard mt-1">
      <div class="waitList--tableCard--header">
        <b-tabs>
          <b-tab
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
        orderStatus: {label: '所有状态'},
        source: {label: '所有渠道'},
        //关键词搜索
        kewords: '',
        //渠道
        sourceOption: [],
        //订单状态
        orderStatusOption: [],
        statusTabs: [
          {status: '', title: '全部记录', active: true},
          {status: '1', title: '等位中', active: false},
          {status: '4', title: '已入座', active: false},
          {status: '3,10', title: '已过号', active: false},
          {status: '2', title: '已取消', active: false},
        ],
        tableColumns: [
          {key: 'userInfo', label: '客户信息', active: true},
          {key: 'tableInfo', label: '桌位信息',active: true },
          {key: 'arrivalTime', label: '提交时间', active: true },
          {key: 'waitTime', label: '等待/预估时长', active: true},
          {key: 'orderStatus', label: '订单状态', active: true},
          {key: 'source', label: '来源渠道', active: true},
          {key: 'remark', label: '备注', active: true},
          {key: 'actions' , label: '操作'},
        ],
        tableData: [],
        defaultColumns: [],
        pagination: {
          pageSize: 10,
          pageNum: 1
        }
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
        return obj?.value || '1,2,3,4,,5,6,7,8,9'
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
      this.$bus.$on('updateWaitList', (pagination) => {
        if(pagination) {
          this.pagination = pagination
        }
        this.getWaitList()
      });
    },
    methods: {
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
        this.tableColumns = val
      },
      getWaitList(status) {
        let params = {
          merchantId: this.userInfo.merchantId,
          status: status ? status : this.status,
          joinType: this.joinType,
          //排序，1是倒叙
          sortType: 2,
          startTime: this.startTime,
          endTime: this.endTime,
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
            this.orderStatusOption.unshift({
              label: '所有状态',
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
            this.sourceOption.unshift({
              label: '所有渠道',
              value: ''
            })
          }
        })
      },
      resetSearchBtn() {
        this.orderStatus = this.$options.data().orderStatus
        this.source = this.$options.data().source
        this.kewords = ''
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

  .resetBtn {
    margin-left: 20px;
  }
</style>
