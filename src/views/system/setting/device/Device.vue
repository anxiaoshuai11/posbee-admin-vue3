<template>
  <div>
    <div class="default-card pl-40 pt-40 pr-40 pb-28">
      <b-row>
        <b-col cols="12" lg="3" md="4">
          <b-form-group
            label="设备信息"
            label-for="input-default"
          >
            <b-form-input v-model="form.deviceInfo" placeholder="请输入客户名称/电话"/>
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
              label="title"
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
          >
            查询
          </b-button>
          <b-button class="resetBtn w-95 cancel-btn ml-20" variant="outline-primary">重置</b-button>
        </b-col>
      </b-row>
    </div>
    <Table></Table>
    <AddDeviceModal ref="AddDeviceModal"></AddDeviceModal>
    <EditDeviceModal ref="EditDeviceModal"></EditDeviceModal>
  </div>
</template>

<script>
  import vSelect from 'vue-select'
  import Table from './components/Table'
  import AddDeviceModal from './components/AddDeviceModal'
  import EditDeviceModal from './components/EditDeviceModal'

  export default {
    components: {
      vSelect,
      Table,
      AddDeviceModal,
      EditDeviceModal
    },
    data() {
      this.statusOption = [
        {title: '所有状态'},
        {title: '未配对'},
        {title: '已配对'},
      ]
      return {
        form: {
          deviceInfo: '',
          status: {title: '所有状态'}
        }
      }
    },
    methods: {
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
