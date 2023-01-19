<template>
  <div class="default-card pb-40 mt-12">
    <div class="p-40">
      <div class="d-flex justify-content-between">
        <LineTitle title="账单记录"></LineTitle>
        <b-button variant="primary" size="sm" @click="$refs['EmailSetModal'].visible = true">账单邮箱设置</b-button>
      </div>
      <b-row class="mt-20">
        <b-col lg="4" md="6" sm="12">
          <b-form-group label="订单号" label-for="input-default">
            <b-form-input placeholder="请输入内容"/>
          </b-form-group>
        </b-col>
        <b-col lg="4" md="6" sm="12">
          <b-form-group label="付款时间" label-for="input-default">
            <el-date-picker
              v-model="paymentTime"
              type="datetimerange"
              align="right"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="['12:00:00', '08:00:00']">
            </el-date-picker>
          </b-form-group>
        </b-col>
        <b-col lg="4" md="6" sm="12">
          <b-form-group label="生效时间" label-for="input-default">
            <el-date-picker
              v-model="paymentTime"
              type="datetimerange"
              align="right"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="['12:00:00', '08:00:00']">
            </el-date-picker>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row>
        <b-col cols="12">
          <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-95">查询</b-button>
          <b-button class="resetBtn w-95 cancel-btn ml-20" variant="outline-primary">重置</b-button>
        </b-col>
      </b-row>
    </div>
    <b-table
      responsive="lg"
      :items="tableData"
      :fields="tableColumns"
      show-empty
      empty-text="No matching records found"
    >
      <template #cell(userInfo)="{item}">
        <div class="color333">李磊</div>
        <div class="color999">1363121212</div>
      </template>
      <template #cell(tableInfo)="{item}">
        <div class="ws-noWrp">
          <div class="color333">A3(5)</div>
          <div class="color333">5号桌</div>
        </div>
      </template>
      <template #cell(arrivalTime)="{item}">
        <div class="ws-noWrp">
          <div class="color333">07:58:11 PM</div>
          <div class="color999">2022-12-31</div>
        </div>
      </template>
      <template #cell(submitTime)="{item}">
        <div class="ws-noWrp">
          <div class="color333">01 时45 分33 秒</div>
          <div style="color: #999999">10-20分钟</div>
        </div>
      </template>
      <template #cell(orderStatus)="{item}">
        <div class="ws-noWrp">
          <div class="color333">已入座</div>
          <div class="color999">部分到达</div>
        </div>
      </template>
      <template #cell(source)="{item}">
        <div class="color333 ws-noWrp">门店取号</div>
      </template>
      <template #cell(remark)="{item}">
        <div class="ws-noWrp">
          <div class="color333">客户: 随风倒十分发士大夫的</div>
          <div class="color333">商户: 傻傻的发呆士大夫十分是</div>
        </div>
      </template>
      <template #cell(actions)="data" class="ws-noWrp">
        <b-button variant="flat-primary" class="p-0" @click="detailModalFun">详情</b-button>
        <b-button variant="flat-primary" class="p-0 ml-16" @click="">下载账单</b-button>
        <b-button variant="flat-primary" class="p-0 ml-16" @click="">发至邮箱</b-button>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination=""
    />
    <DetailModal ref="DetailModal"/>
    <EmailSetModal ref="EmailSetModal" />
  </div>
</template>

<script>
  import DetailModal from './DetailModal'
  import EmailSetModal from './EmailSetModal'

  export default {
    components: {
      DetailModal,
      EmailSetModal
    },
    data() {
      return {
        perPage: 5,
        currentPage: 1,
        totalRows: 1,
        tableColumns: [
          { key: 'userInfo', label: '客户信息' },
          { key: 'tableInfo', label: '桌位信息' },
          { key: 'arrivalTime', label: '到店时间' },
          { key: 'submitTime', label: '提交时间' },
          {key: 'orderStatus', label: '订单状态'},
          {key: 'source', label: '来源渠道'},
          {key: 'remark', label: '备注'},
          { key: 'actions' , label: '操作'},
        ],
        tableData: [
          {userInfo: 40, tableInfo: 'Dickerson', arrivalTime: 1673329325639, lastActive: 'Job'}
        ],
        paymentTime: ''
      }
    },
    methods: {
      detailModalFun() {
        this.$refs['DetailModal'].visible = true
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
