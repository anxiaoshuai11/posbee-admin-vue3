<template>
  <div class="preList">
    <b-form class="preList--searchWrp">
      <b-row>
        <b-col cols="12" md="4">
          <b-form-group
            label="客户信息"
            label-for="input-default"
          >
            <b-form-input v-model="keyword" placeholder="请输入客户名称/电话"/>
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
            variant="outline-primary"
            @click="resetSearchBtn">重置
          </b-button>
        </b-col>
      </b-row>
    </b-form>
    <!--table容器-->
    <div class="preList--tableCard mt-1">
      <div class="preList--tableCard--header">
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
  import vSelect from 'vue-select'
  import {mapState} from 'vuex'
  import {get_common_dictionary}  from '@/api/modules/wait'
  import {get_pre_list} from '@/api/modules/pre'

  export default {
    components: {
      Table,
      TableSet,
      vSelect,
    },
    data() {
      return {
        datePicker: [],
        keyword: '',
        orderStatus: {label: '所有状态', value: ''},
        source: {label: '所有渠道', value: ''},
        sourceOption: [],
        statusTabs: [
          {status: '1,2,3,4,,5,6,7,8', title: '全部记录', active: true},
          {status: '1', title: '预约中', active: false},
          {status: '6', title: '已入座', active: false},
          {status: '', title: '已过号', active: false},
          {status: '2,3', title: '已取消', active: false},
        ],
        orderStatusOption: [],
        tableColumns: [
          { key: 'userInfo', label: '客户信息', active: true},
          { key: 'tableInfo', label: '预约信息', active: true},
          { key: 'reservationTime', label: '预约时间', active: true},
          { key: 'creatTime', label: '提交时间', active: true},
          {key: 'orderStatus', label: '订单状态', active: true},
          {key: 'source', label: '来源渠道', active: true},
          {key: 'remark', label: '备注', active: true},
          { key: 'actions' , label: '操作'},
        ],
        tableData: [],
        defaultColumns: [],
        pagination: {
          pageSize: 10,
          pageNum: 1
        },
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
      this.$bus.$on('updatePreList', (pagination) => {
        if(pagination) {
          this.pagination = pagination
        }
        this.getPreList()
      });
    },
    methods: {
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
          arr.unshift({
            label: '所有状态',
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
            this.sourceOption.unshift({
              label: '所有渠道',
              value: ''
            })
          }
        })
      },
      //表头改变了
      tableHeaderChange(val) {
        this.tableColumns = val
      },
      getPreList(status) {
        let params = {
          merchantId: this.userInfo.merchantId,
          keyword: this.keyword,
          status: status ? status : this.status,
          joinType: this.joinType,
          //1预约时间降序，2预约时间升序，3创建时间 降序， 4创建时间升序
          sort: 1,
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
        this.orderStatus = this.$options.data().orderStatus
        this.source = this.$options.data().source
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';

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

  .resetBtn {
    margin-left: 20px;
  }
</style>
