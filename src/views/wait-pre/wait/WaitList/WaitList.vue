<template>
  <div class="waitList">
    <b-form class="waitList--searchWrp">
      <b-row>
        <b-col cols="12" md="4">
          <b-form-group
            label-cols="4"
            label-cols-lg="2"
            label="客户信息"
            label-for="input-default"
          >
            <b-form-input placeholder="请输入客户名称/电话"/>
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <b-form-group
            label-cols="4"
            label-cols-lg="2"
            label="订单状态"
            label-for="input-default"
          >
            <v-select
              v-model="status"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="title"
              :options="statusOption"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
        <b-col cols="12" md="4">
          <b-form-group
            label-cols="4"
            label-cols-lg="2"
            label="来源渠道"
            label-for="input-default"
          >
            <v-select
              v-model="source"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="title"
              :options="sourceOption"
              :clearable="false"
            />
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col cols="12" md="4">
          <b-form-group
            label-cols="4"
            label-cols-lg="2"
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
        <b-col cols="12" md="2">
          <b-button
            v-ripple.400="'rgba(255, 255, 255, 0.15)'"
            variant="primary"
            class="w-95"
          >
            查询
          </b-button>
          <b-button class="resetBtn w-95 cancel-btn" variant="outline-primary">重置</b-button>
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
        <TableSet></TableSet>
      </div>
      <Table></Table>
    </div>
  </div>
</template>

<script>
  import Table from '../components/Table'
  import TableSet from '../components/TableSet'
  import vSelect from 'vue-select'

  export default {
    components: {
      Table,
      TableSet,
      vSelect,
    },
    data() {
      this.statusOption = [
        {title: '所有状态'},
        {title: '等位中', active: false},
        {title: '预约中', active: false},
        {title: '已签到', active: false},
        {title: '已入座', active: false},
        {title: '已过号', active: false},
        {title: '已取消', active: false},
        {title: '已删除', active: false},
        {title: '已完成', active: false},
        {title: '已过期', active: false},
      ]
      return {
        datePicker: [],
        status: {title: '所有状态'},
        source: {title: '所有渠道'},
        sourceOption: [
          {title: '所有渠道'}
        ],
        statusTabs: [
          {title: '全部记录', active: true},
          {title: '等位中', active: false},
          {title: '已过号', active: false},
          {title: '已取消', active: false},
        ],
      }
    },
    methods: {
      changeTableTab(index) {
        this.statusTabs = this.statusTabs.map((item, i) => {
          item.active = false
          if (index === i) {
            item.active = true
          }
        })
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
