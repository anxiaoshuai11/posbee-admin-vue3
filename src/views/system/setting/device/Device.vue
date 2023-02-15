<template>
  <div>
    <div class="default-card pl-40 pt-40 pr-40 pb-28">
      <b-row>
        <b-col cols="12" lg="3" md="4">
          <b-form-group
            label="设备信息"
            label-for="input-default"
          >
            <b-form-input v-model="form.keyword" placeholder="请输入客户名称/电话"/>
          </b-form-group>
        </b-col>
        <b-col cols="12" lg="3" md="4">
          <b-form-group
            label="使用状态"
            label-for="input-default"
          >
            <v-select
              v-model="form.status"
              :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
              label="label"
              :options="statusOption"
              :clearable="false"
            />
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
            class="resetBtn w-95 cancel-btn ml-20"
            @click="resetForm"
            variant="outline-primary">
            重置
          </b-button>
        </b-col>
      </b-row>
    </div>
    <Table :tableData="tableData"></Table>
    <AddDeviceModal ref="AddDeviceModal"></AddDeviceModal>
    <EditDeviceModal ref="EditDeviceModal"></EditDeviceModal>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  import Table from './components/Table'
  import AddDeviceModal from './components/AddDeviceModal'
  import EditDeviceModal from './components/EditDeviceModal'
  import {mapState} from 'vuex'
  import {
    device_list
  } from '@/api/modules/setting'

  export default {
    components: {
      vSelect,
      Table,
      AddDeviceModal,
      EditDeviceModal
    },
    data() {
      this.statusOption = [
        {label: '所有状态', value: ''},
        {label: '未配对', value: 0},
        {label: '已配对', value: 1},
      ]
      return {
        form: {
          keyword: '',
          status: {label: '所有状态', value: ''}
        },
        tableData: [],
        totalRows: 0,
        pagination: {
          pageSize: 10,
          pageNum: 1
        },
      }
    },
    computed: {
      ...mapState('user', ['userInfo']),
      deviceStatus() {
        let obj = this.statusOption.find(item => item.value === this.form.status.value)
        return obj ? obj.value : ''
      }
    },
    mounted() {
      this.getDeviceList()
      this.$bus.$on('updateDeviceList', () => {
        this.getDeviceList()
      })
    },
    methods: {
      getDeviceList() {
        device_list({
          keyword: this.form.keyword,
          merchantId: this.userInfo.merchantId,
          status: this.deviceStatus,
          ...this.pagination
        }).then((res) => {
          this.tableData = res.list
          this.totalRows = res.total
        })
      },
      queryList() {
        this.pagination.pageNum = 1
        this.getDeviceList()
      },
      resetForm() {
        this.form = {
          keyword: '',
          status: {label: '所有状态', value: ''}
        }
      },
      AddDeviceModalFun() {
        this.$refs['AddDeviceModal'].visible = true
      },
      EditDeviceModalFun() {
        this.$refs['EditDeviceModal'].visible = true
      }
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
</style>
