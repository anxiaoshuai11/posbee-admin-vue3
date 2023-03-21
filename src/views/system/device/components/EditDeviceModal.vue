<template>
  <!--编辑设备-->
  <Modal
    v-model="visible"
    :title="$t('editingEquipment')"
    no-close-on-backdrop
    size="lg"
    :confirm-text="$t('save')"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <validation-observer
      ref="deviceRules"
      tag="form"
    >
      <b-row class="d-flex justify-content-center mt-20">
        <b-col
          :lg="curItem.isBind === 0 ? 9 : 6"
          md="12"
          sm="12"
        >
          <b-col
            :lg="curItem.isBind === 0 ? 7 : 12"
            md="12"
            sm="12"
            class="p-0"
          >
            <!--设备信息-->
            <div class="color333 font-weight-bolder mb-20">
              {{ $t('deviceInfo') }}
            </div>
            <!--设备名称-->
            <b-form-group :label="$t('deviceName')">
              <AppendInput
                v-model="deviceForm.deviceName"
                type="text"
                rules="required"
                :validation-provider-name="$t('deviceName')"
                :placeholder="$t('placeholder.deviceInputRequired')"
                is-form
                :class-arr="['w-100']"
                :append-val="appendVal"
              />
            </b-form-group>
            <!--设备类型-->
            <b-form-group :label="$t('product')">
              <v-select
                v-model="deviceForm.deviceType"
                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                label="label"
                :options="productTypeOption"
                :clearable="false"
                disabled
              />
            </b-form-group>
            <!--备注-->
            <b-form-group :label="$t('remark')">
              <b-form-textarea
                id="textarea-default"
                v-model="deviceForm.remark"
                :placeholder="$t('remark')"
                rows="3"
              />
            </b-form-group>
          </b-col>
          <div
            v-if="curItem.isBind === 0"
            class="mt-30"
          >
            <!--设备码-->
            <div class="color333 font-weight-bolder mb-12">
              {{ $t('deviceCode') }}
            </div>
            <div class="codeWrp font-weight-bolder d-inline-block">
              {{ curItem.deviceCode }}
            </div>
          </div>
        </b-col>
      </b-row>
      <b-row
        v-if="curItem.isBind === 0"
        class="d-flex justify-content-center mt-30 mb-40"
      >
        <b-col
          lg="9"
          md="12"
          sm="12"
        >
          <!--下载POS App-->
          <div class="color333 mb-12 font-weight-bolder">
            {{ $t('downloadApp') }}
          </div>
          <div class="qrcodeWrp p-20">
            <img
              class="code"
              :src="deviceForm.deviceType.appUrl"
              alt=""
            >
            <div class="ml-40">
              <!--请选择您的设备类型-->
              <div class="color333">
                {{ $t('selectDeviceType') }}
              </div>
              <div class="d-flex mt-12 mb-12">
                <b-form-radio
                  v-for="(item, index) in systemTypeOption"
                  :key="index"
                  v-model="systemType"
                  class="mr-20"
                  :name="item.label"
                  :value="item.value"
                >
                  {{ item.label }}
                </b-form-radio>
              </div>
              <div
                v-show="systemType === 'ios'"
                class="remark"
              >
                <!--方式1: 使用苹果设备扫码安装-->
                <div class="color999">
                  {{ $t('deviceIOSmodeOne') }}
                </div>
                <!--方式2: App Store 搜索 POSBEE POS 下载-->
                <div class="color999">
                  <span>{{ $t('deviceIOSmodeTwoTestFlight') }}</span>
                  <a
                    :href="deviceForm.deviceType.iosDow"
                    target="_blank"
                  >{{ deviceForm.deviceType.iosDow }}</a>
                </div>
              </div>
              <div
                v-show="systemType === 'android'"
                class="remark"
              >
                <!--方式1: 使用安卓设备扫码安装-->
                <div class="color999">
                  {{ $t('deviceAndroidModeOne') }}
                </div>
                <div class="mt-12">
                  <!--方式2: -->
                  <span class="color999">{{ $t('deviceAndroidModeTwo') }}</span>
                  <!--下载安装包-->
                  <a
                    style="text-decoration:underline; color: #695AFF;"
                    :href="deviceForm.deviceType.androidDow"
                  >{{ $t('downloadPackage') }}</a>
                </div>
              </div>
            </div>
          </div>
          <!--发送设备码-->
          <!--<div class="color333 mb-12 mt-12 font-weight-bolder">{{$t('sendDeviceCode')}}</div>
          <div class="deviceWrp p-12">
            <div class="color999 mb-20">{{$t('sendDeviceCodeRemark')}}</div>
            <b-row>
              <b-col lg="12" md="12" sm="12">
                <b-form-group label="邮箱">
                  <b-form-input
                    id="email"
                    trim
                    v-model="sendFrom.email"
                    :placeholder="$t('placeholder.enterEmail')"
                  />
                </b-form-group>
              </b-col>
            </b-row>
            <b-row>
              <b-col lg="12" md="12" sm="12">
                <b-form-group :label="$t('mobile')">
                  <b-input-group>
                    <b-input-group-prepend>
                      <b-dropdown
                        text="US +1"
                        variant="outline-primary"
                      >
                        <b-dropdown-item>US +1</b-dropdown-item>
                      </b-dropdown>
                    </b-input-group-prepend>
                    <b-form-input v-model="sendFrom.mobile" type="number" trim :placeholder="$t('enterDeviceCodeMobile')"  />
                  </b-input-group>
                </b-form-group>
              </b-col>
            </b-row>
            <b-row>
              <b-col>
                <b-button class="mt-4 pl-28 pr-28"  variant="primary" @click="">{{$t('sendDeviceCode')}}</b-button>
              </b-col>
            </b-row>
          </div>-->
        </b-col>
      </b-row>
    </validation-observer>
  </Modal>
</template>

<script>
import vSelect from 'vue-select'
import { mapState } from 'vuex'
import { update_device } from '@/api/modules/setting'

export default {
  components: {
    vSelect,
  },
  props: {
    // 产品
    productTypeOption: {
      type: Array,
      default: () => [],
    },
    systemTypeOption: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      visible: false,
      deviceForm: {
        deviceName: '',
        deviceType: {},
        remark: '',
      },
      sendFrom: {
        email: '',
        mobile: '',
      },
      systemType: 'ios',
      merchantDeviceId: '',
      curItem: {},
    }
  },
  computed: {
    ...mapState('user', ['userInfo']),
    appendVal() {
      const { deviceName } = this.deviceForm
      return `${deviceName?.length}/30`
    },
    // bRowClass() {
    //   return this.curItem.isBind === 1 ? 'd-flex justify-content-center' : ''
    // }
  },
  watch: {
    'deviceForm.deviceName': function (newVal) {
      if (newVal.length > 30) {
        this.$nextTick(() => {
          this.deviceForm.deviceName = newVal.substring(0, 30)
        })
      }
    },
    productTypeOption: {
      handler(newVal) {
        this.deviceForm.deviceType = newVal[0]
      },
      immediate: true,
    },
    systemTypeOption: {
      handler(newVal) {
        this.systemType = newVal[0].value
      },
      immediate: true,
    },
  },
  mounted() {
    // 编辑
    this.$bus.$on('editDeviceModal', row => {
      this.curItem = row
      this.merchantDeviceId = row.merchantDeviceId
      this.deviceForm.deviceName = row.deviceName
      this.deviceForm.remark = row.remark
      this.deviceForm.deviceType = this.productTypeOption.find(obj => obj.value === row.deviceType)

      this.visible = true
    })
  },
  methods: {
    submitFun() {
      this.$refs.deviceRules.validate().then(success => {
        if (!success) {
          return
        }
        const { deviceForm } = this
        const params = {
          deviceName: deviceForm.deviceName,
          merchantDeviceId: this.merchantDeviceId,
          merchantId: this.userInfo.merchantId,
          remark: deviceForm.remark,
        }
        update_device(params).then(() => {
          this.visible = false
          this.$bus.$emit('updateDeviceList')
          this.$message.success()
        })
      })
    },
  },
}

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
  .codeWrp{
    padding: 1.28rem 3.42rem;
    background-color: #FAFBFF;
    font-size: 2.28rem;
    color: #8A30FF;
    letter-spacing: 1.5rem;
    font-weight: bolder;
  }
  .qrcodeWrp{
    background-color: #FAFBFF;
    border-radius: 0.28rem;
    display: flex;
    .code{
      width: 8rem;
      height: 8rem;
      background-color: #E6E6E6;
    }
  }
  .deviceWrp{
    background-color: #FAFBFF;
    border-radius: 0.28rem;
  }
  .remark{
    div{
      line-height: 2rem;
    }
  }
</style>
