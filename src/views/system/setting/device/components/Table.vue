<template>
  <div class="default-card pt-40 pb-40 mt-12">
    <b-table
      class="position-relative"
      :items="tableData"
      responsive="lg"
      :fields="tableColumns"
      show-empty
      primary-key="id"
      empty-text="No matching records found"
    >
      <template #cell(deviceType)="{item}">
        <div class="color333 ws-noWrp">{{deviceTypeFun(item)}}</div>
      </template>
      <template #cell(isBind)="{item}">
        <div class="color333 ws-noWrp">{{isBindFun(item.isBind)}}</div>
      </template>
      <template #cell(actions)="{item}">
        <ActionDropdown :isBind="item.isBind" @click="(action) => actionFun(action, item)"></ActionDropdown>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination="(val) => $bus.$emit('updateDeviceList', val)"
    />
  </div>
</template>

<script>
  import ActionDropdown from './ActionDropdown'
  import {mapState} from 'vuex'
  import {delete_device, unbind_device} from '@/api/modules/setting'

  export default {
    components: {
      ActionDropdown,
    },
    props: {
      tableData: {
        type: Array,
        default: () => []
      },
      totalRows: {
        type: [String, Number],
        default: 0
      }
    },
    data() {
      return {
        // tableData: [
        //   {userInfo: 40, tableInfo: 'Dickerson', arrivalTime: 1673329325639, lastActive: 'Job'}
        // ],
        tableColumns: [
          {key: 'deviceName', label: '设备名称'},
          {key: 'deviceType', label: '设备类型'},
          {key: 'deviceCode', label: '设备码'},
          {key: 'isBind', label: '使用状态'},
          {key: 'remark', label: '备注'},
          {key: 'actions' , label: '操作'},
        ],
      }
    },
    computed: {
      ...mapState('device', ['deviceTypeOption', 'userStatusOptions']),
    },
    methods: {
      deviceTypeFun(item){
        //已配对的不显示
        if(item.isBind === 1) {
          return ''
        }
        let obj = this.deviceTypeOption.find(obj => obj.value == item.deviceType)
        return obj ? obj.label : ''
      },
      actionFun(action, row) {
        const {type} = action
        if(type === 'editBtn') {

          this.$bus.$emit('editDeviceModal', row)

        }else if (type === 'deleteBtn') {
          this.deleteDevice(row)
        }else if (type === 'unbindBtn') {
          this.unbindDevice(row)
        }
      },
      deleteDevice(row) {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: `是否要删除该设备？`,
          confirmCallback: () => {
            let params = {
              merchantDeviceId: row.merchantDeviceId,
              merchantId: row.merchantId
            }
            delete_device(params).then(() => {
              this.$bus.$emit('confirmModal', {visible: false})
              this.$bus.$emit('updateDeviceList')
              this.$message.success()
            })
          },
        })
      },
      unbindDevice(row) {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: `是否解除绑定该设备？`,
          confirmCallback: () => {
            unbind_device({
              merchantDeviceId: row.merchantDeviceId,
              merchantId: row.merchantId
            }).then(() => {
              this.$bus.$emit('confirmModal', {visible: false})
              this.$bus.$emit('updateDeviceList')
              this.$message.success()
            })
          },
        })
      },
      isBindFun(isBind) {
        let obj = this.userStatusOptions.find(obj => obj.value === isBind)
        return obj ? obj.label : ''
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
