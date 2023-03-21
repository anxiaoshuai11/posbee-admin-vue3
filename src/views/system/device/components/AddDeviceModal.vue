<template>
  <!--新建设备-->
  <Modal
    v-model="visible"
    :title="$t('addEquipment')"
    no-close-on-backdrop
    :confirm-text="confirmText"
    class="add-device-modal"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <!--步骤1-->
    <b-row
      v-if="stepsActive === 1"
      class="d-flex justify-content-center mt-20"
    >
      <b-col
        lg="6"
        md="12"
        sm="12"
      >
        <validation-observer
          ref="deviceRules"
          tag="form"
        >
          <b-row>
            <b-col
              lg="12"
              md="12"
              sm="12"
            >
              <b-form-group :label="$t('deviceName')">
                <AppendInput
                  v-model="deviceForm.deviceName"
                  type="text"
                  :validation-provider-name="$t('deviceName')"
                  rules="required"
                  :placeholder="$t('placeholder.deviceInputRequired')"
                  is-form
                  :class-arr="['w-100']"
                  :append-val="appendVal"
                />
              </b-form-group>
            </b-col>
          </b-row>
          <b-row>
            <b-col
              lg="12"
              md="12"
              sm="12"
            >
              <b-form-group :label="$t('product')">
                <validation-provider
                  #default="{ errors }"
                  :name="$t('product')"
                  rules="required"
                >
                  <v-select
                    v-model="deviceForm.deviceType"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="label"
                    :options="productTypeOption"
                    :clearable="false"
                  />
                </validation-provider>
              </b-form-group>
            </b-col>
          </b-row>
          <b-row class="mb-20">
            <b-col
              lg="12"
              md="12"
              sm="12"
            >
              <b-form-group :label="$t('remark')">
                <b-form-textarea
                  id="textarea-default"
                  v-model="deviceForm.remark"
                  :placeholder="$t('remark')"
                  rows="4"
                />
              </b-form-group>
            </b-col>
          </b-row>
        </validation-observer>
      </b-col>
    </b-row>
    <!--步骤2-->
    <b-row
      v-if="stepsActive === 2"
      class="d-flex justify-content-center"
    >
      <b-col
        lg="9"
        md="12"
        sm="12"
      >
        <!--设备新建成功-->
        <div class="color333 mb-8 mt-20 font-weight-bolder">
          {{ $t('deviceCreatedSuccess') }}
        </div>
        <!--请按照以下流程完成绑定操作-->
        <div class="color999 font-small-2">
          {{ $t('bindTip') }}
        </div>
        <div class="addSuccess mt-20">
          <!--1、下载POS App-->
          <div class="color333">
            1、{{ $t('downloadApp') }}
          </div>
          <!--2、安装POS App-->
          <div class="color333">
            2、{{ $t('installApp') }}
          </div>
          <!--3、启动POS App，根据引导 绑定设备码-->
          <div class="color333">
            3、{{ $t('startApp') }}
          </div>
        </div>
        <!-- 设备信息 -->
        <!--下载POS App-->
        <div class="color333 mb-12 font-weight-bolder">
          {{ $t('downloadApp') }}
        </div>
        <div class="qrcodeWrp p-20">
          <img
            class="code deiceRight"
            :src="deviceForm.deviceType.appUrl"
            alt=""
          >
          <!-- 发送验证码和验证码 -->
          <b-row
            v-if="stepsActive === 2"
            class="d-flex justify-content-center mt-40 deiceLeft"
          >
            <b-col
              lg="9"
              md="12"
              sm="12"
            >
              <!--设备码-->
              <div class="color333 font-weight-bolder mb-12">
                {{ $t('deviceCode') }}
              </div>
              <div class="codeWrp d-inline-block">
                {{ deviceInfo.deviceCode }}
              </div>
              <!-- 点击发送验证跳转到，弹层 -->
              <b-row>
                <b-col>
                  <!-- &lt;!&ndash;发送设备码&ndash;&gt; -->
                  <b-button
                    class="mt-4 pl-28 pr-28"
                    variant="primary"
                    @click="showDeviceCode"
                  >
                    {{ $t('sendDeviceCode') }}
                  </b-button>
                </b-col>
              </b-row>
            </b-col>
          </b-row>

        </div>
        <!-- 下载详情 -->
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
            <!--<div class="color999">{{langReplace($t('deviceIOSmodeTwo'), 'POSBEE Business')}}</div>-->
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
      </b-col>
    </b-row>

    <b-row
      v-if="stepsActive === 3"
      class="d-flex justify-content-center mt-40 mb-40"
    >
      <b-col
        lg="9"
        md="12"
        sm="12"
      >

        <!--发送设备码-->
        <div class="color333 mb-12 mt-12 font-weight-bolder">
          {{ $t('sendDeviceCode') }}
        </div>
        <div
          class="deviceWrp p-12"
        >
          <!-- &lt;!&ndash;您可以选择 邮件/手机短信 将设备码发送给设备的相关人员&ndash;&gt; -->
          <div class="color999 mb-20">
            {{ $t('sendDeviceCodeRemark') }}
          </div>
          <validation-observer
            ref="deviceRules"
            tag="form"
          >
            <b-row>
              <b-col
                lg="12"
                md="12"
                sm="12"
              >
                <!-- &lt;!&ndash;邮箱&ndash;&gt; -->
                <b-form-group :label="$t('email')">
                  <validation-provider
                    #default="{ errors }"
                    name="邮箱"
                    rules="required"
                  >
                    <!-- &lt;!&ndash;输入接收设备码的邮箱地址&ndash;&gt; -->
                    <b-form-input
                      id="email"
                      v-model="sendFrom.email"
                      trim
                      :placeholder="$t('placeholder.enterEmail')"
                    />
                  </validation-provider>
                </b-form-group>
              </b-col>
            </b-row>
            <b-row>
              <b-col
                lg="12"
                md="12"
                sm="12"
              >
                <!-- &lt;!&ndash;手机号&ndash;&gt; -->
                <b-form-group :label="$t('mobile')">
                  <validation-provider
                    #default="{ errors }"
                    name="mobile"
                    rules="required"
                  >
                    <b-input-group>
                      <b-input-group-prepend>
                        <b-dropdown
                          text="US +1"
                          variant="outline-primary"
                        >
                          <b-dropdown-item>US +1</b-dropdown-item>
                        </b-dropdown>
                      </b-input-group-prepend>
                      <!-- &lt;!&ndash;输入接收设备码的手机号码&ndash;&gt; -->
                      <b-form-input
                        v-model="sendFrom.mobile"
                        type="number"
                        trim
                        :placeholder="$t('enterDeviceCodeMobile')"
                      />
                    </b-input-group>
                  </validation-provider>
                </b-form-group>
              </b-col>
            </b-row>
            <b-row>
              <b-col>
                <!-- &lt;!&ndash;发送设备码&ndash;&gt; -->
                <b-button
                  class="mt-4 pl-28 pr-28"
                  variant="primary"
                  @click="sendDevice"
                >
                  {{ $t('sendDeviceCode') }}
                </b-button>
              </b-col>
            </b-row>
          </validation-observer>
        </div>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
import vSelect from 'vue-select'
import AppendInput from '@/components/AppendInput/AppendInput.vue'
import { mapState } from 'vuex'
import {
  creat_device,
  send_device,
} from '@/api/modules/setting'

export default {
  components: {
    vSelect,
    AppendInput,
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
      // 当前的步骤
      stepsActive: 1,
      systemType: 'ios',
      // 新建设备返回的信息包含设备码
      deviceInfo: {},
    }
  },
  computed: {
    ...mapState('user', ['userInfo']),
    appendVal() {
      const { deviceName } = this.deviceForm
      return `${deviceName?.length}/30`
    },
    confirmText() {
      // 完成/下一步，生成设备码
      return this.stepsActive === 2 ? this.$t('finish') : this.$t('nextStepCreatDeviceCode')
    },
    deviceType() {
      const { deviceForm, productTypeOption } = this
      const obj = productTypeOption.find(item => item.value === deviceForm.deviceType.value)
      return obj.value
    },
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
    visible(newVal) {
      if (!newVal) {
        Object.assign(this.$data, this.$options.data())
      }
    },
  },
  mounted() {

  },
  created() {
    console.log('设备名:', this.deviceInfo)
  },
  methods: {
    submitFun() {
      if (this.stepsActive === 2) {
        this.visible = false
        return
      }
      this.$refs.deviceRules.validate().then(success => {
        if (!success) {
          return
        }
        this.stepsActive = 2
        const { deviceForm } = this
        const params = {
          deviceName: deviceForm.deviceName,
          deviceType: this.deviceType,
          merchantId: this.userInfo.merchantId,
          remark: deviceForm.remark,
        }
        creat_device(params).then(res => {
          this.deviceInfo = res
          this.$bus.$emit('updateDeviceList')
          this.$message.success()
        })
      })
    },
    showDeviceCode() {
      console.log(111)
      this.stepsActive = 3
    },
    async sendDevice() {
      const res = await send_device({
        deviceCode: this.deviceInfo.deviceCode,
        email: this.sendFrom.email,
        mobile: this.sendFrom.mobile,
        typeName: this.deviceForm.deviceType.label,
        merchantName: this.deviceForm.deviceName,
      }).catch(() => {})
      console.log(res)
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
    // 设备
    .deiceRight{
      padding-left: 20px;
    }
    .deiceLeft{
      background-color: red;
    }
  }
  .deviceWrp{
    background-color: #FAFBFF;
    border-radius: 0.28rem;
  }
  .remark, .addSuccess{
    div{
      line-height: 2rem;
    }
  }
</style>
