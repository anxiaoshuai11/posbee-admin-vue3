<template>
  <div class="default-card pt-20 pb-40 mt-12">
    <!--新建设备-->
    <div class="pl-2 mb-2">
      <b-button
        size="sm"
        variant="primary"
        @click="$refs['AddDeviceModal'].visible = true">
        {{$t('addEquipment')}}
      </b-button>
    </div>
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
    <AddDeviceModal ref="AddDeviceModal" :productTypeOption="productTypeOption" :systemTypeOption="systemTypeOption"></AddDeviceModal>
    <EditDeviceModal :productTypeOption="productTypeOption" :systemTypeOption="systemTypeOption"></EditDeviceModal>
  </div>
</template>

<script>
  import ActionDropdown from './ActionDropdown'
  import {mapState} from 'vuex'
  import {delete_device, unbind_device} from '@/api/modules/setting'
  import AddDeviceModal from './AddDeviceModal'
  import EditDeviceModal from './EditDeviceModal'

  export default {
    components: {
      ActionDropdown,
      AddDeviceModal,
      EditDeviceModal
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
      let baseUrl = 'https://s3.us-east-2.amazonaws.com/www.posbee.com'
      //产品
      this.productTypeOption = [
        //POS
        {label: 'POSBEE Business', value: 1, iosDow: 'https://testflight.apple.com/join/UCJfjqAw', androidDow: `${baseUrl}/posbee-store/download/POSBEE_Business.apk`, appUrl: `${baseUrl}/posbee-store/download/prod_download_biz.png`},
        //便携POS
        {label: 'POSBEE Wait', value: 2,iosDow: 'https://testflight.apple.com/join/sqqYVnuq', androidDow: `${baseUrl}/posbee-kiosk/download/POSBEE_Wait.apk`, appUrl: `${baseUrl}/posbee-kiosk/download/prod_download_wait.png`}
      ]
      this.systemTypeOption = [
        //IOS设备
        {label: this.$t('IOSdevice'), value: 'ios'},
        //安卓设备
        {label: this.$t('androidDevice'), value: 'android'},
      ]
      this.userStatusOptions = [
        //所有状态
        {label: this.$t('allStates'), value: ''},
        //未配对
        {label: this.$t('unpaired'), value: 0},
        //已配对
        {label: this.$t('paired'), value: 1},
      ]
      return {
        // tableData: [
        //   {userInfo: 40, tableInfo: 'Dickerson', arrivalTime: 1673329325639, lastActive: 'Job'}
        // ],
        tableColumns: [
          //设备名称
          {key: 'deviceName', label: this.$t('deviceName')},
          //设备类型
          {key: 'deviceType', label: this.$t('deviceType')},
          //设备码
          {key: 'deviceCode', label:this.$t('deviceCode')},
          //使用状态
          {key: 'isBind', label: this.$t('userStatus')},
          //备注
          {key: 'remark', label: this.$t('remark')},
          //操作
          {key: 'actions' , label: this.$t('actions')},
        ],
      }
    },
    mounted() {

    },
    methods: {
      deviceTypeFun(item){
        let obj = this.productTypeOption.find(obj => obj.value == item.deviceType)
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
          //是否要删除该设备
          content: this.$t('confirm.deleteDevice'),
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
          //是否解除绑定该设备
          content: this.$t('confirm.unbindDevice'),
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
