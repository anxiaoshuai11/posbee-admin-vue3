<template>
  <!--新建设备-->
  <Modal
    v-model="visible"
    :title="$t('addEquipment')"
    noCloseOnBackdrop
    :confirmText="confirmText"
    @confirm="submitFun"
    @cancel="visible = false"
    class="add-device-modal"
  >
   <!-- <b-row class="d-flex justify-content-center mb-40 mt-20">
      <b-col lg="5" md="4">
        <el-steps :active="stepsActive" align-center>
          &lt;!&ndash;新建设备&ndash;&gt;
          <el-step :title="$t('addEquipment')"></el-step>
          &lt;!&ndash;生成设备码&ndash;&gt;
          <el-step :title="$t('generatingDeviceCode')"></el-step>
        </el-steps>
      </b-col>
    </b-row>-->
    <!--步骤1-->
    <b-row class="d-flex justify-content-center mt-20" v-if="stepsActive === 1">
      <b-col lg="6" md="12" sm="12">
        <validation-observer
          ref="deviceRules"
          tag="form"
        >
          <b-row>
            <b-col lg="12" md="12" sm="12">
              <b-form-group :label="$t('deviceName')">
                <AppendInput
                  type="text"
                  v-model="deviceForm.deviceName"
                  :validationProviderName="$t('deviceName')"
                  rules="required"
                  :placeholder="$t('placeholder.deviceInputRequired')"
                  isForm
                  :classArr="['w-100']"
                  :appendVal="appendVal">
                </AppendInput>
              </b-form-group>
            </b-col>
          </b-row>
          <b-row>
            <b-col lg="12" md="12" sm="12">
              <b-form-group :label="$t('deviceType')">
                <validation-provider
                  #default="{ errors }"
                  :name="$t('deviceType')"
                  rules="required"
                >
                  <v-select
                    v-model="deviceForm.deviceType"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="label"
                    :options="deviceTypeOption"
                    :clearable="false"
                  />
                </validation-provider>
              </b-form-group>
            </b-col>
          </b-row>
          <b-row class="mb-20">
            <b-col lg="12" md="12" sm="12">
              <b-form-group :label="$t('remark')">
                <b-form-textarea
                  v-model="deviceForm.remark"
                  id="textarea-default"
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
    <b-row v-if="stepsActive === 2">
      <b-col lg="5" md="12" sm="12">
        <div class="device-img"></div>
        <!--设备新建成功-->
        <div class="color333 mb-8 mt-20 font-weight-bolder">{{$t('deviceCreatedSuccess')}}</div>
        <!--请按照以下流程完成绑定操作-->
        <div class="color999 font-small-2">{{$t('bindTip')}}</div>
        <div class="mt-20">
          <!--1、下载POS App-->
          <div class="color333">1、{{$t('downloadApp')}}</div>
          <!--2、安装POS App-->
          <div class="color333">2、{{$t('installApp')}}</div>
          <!--3、启动POS App，根据引导 绑定设备码-->
          <div class="color333">3、{{$t('startApp')}}</div>
        </div>
        <div style="margin-top: 5.71rem">
          <!--设备码-->
          <div class="color333 font-weight-bolder mb-12">{{$t('deviceCode')}}</div>
          <div class="codeWrp font-weight-bolder d-inline-block">{{deviceInfo.deviceCode}}</div>
        </div>
      </b-col>
      <b-col lg="7" md="12" sm="12">
        <!--下载POS App-->
        <div class="color333 mb-12 font-weight-bolder">{{$t('downloadApp')}}</div>
        <div class="qrcodeWrp p-20">
          <img class="code" src="https://s3.us-east-2.amazonaws.com/www.posbee.com/posbee-store/download/prod_download_biz.png" alt="">
          <div class="ml-40">
            <!--请选择您的设备类型-->
            <div class="color333">{{$t('selectDeviceType')}}</div>
            <div class="d-flex mt-12 mb-12">
              <b-form-radio
                class="mr-20"
                v-for="(item, index) in systemTypeOption"
                :key="index"
                v-model="systemType"
                :name="item.label"
                :value="item.value"
              >
                {{item.label}}
              </b-form-radio>
            </div>
            <div class="remark" v-show="systemType === 'ios'">
              <!--方式1: 使用苹果设备扫码安装-->
              <div class="color999">{{$t('deviceIOSmodeOne')}}</div>
              <!--方式2: App Store 搜索 POSBEE POS 下载-->
              <div class="color999">{{$t('deviceIOSmodeTwo')}}</div>
            </div>
            <div class="remark" v-show="systemType === 'android'">
              <!--方式1: 使用安卓设备扫码安装-->
              <div class="color999">{{$t('deviceAndroidModeOne')}}</div>
              <div class="mt-12">
                <!--方式2: -->
                <span class="color999">{{$t('deviceAndroidModeTwo')}}</span>
                <!--下载安装包-->
                <a style="text-decoration:underline; color: #695AFF;" href="https://s3.us-east-2.amazonaws.com/www.posbee.com/posbee-store/download/POSBEE_Business.apk">{{$t('downloadPackage')}}</a>
              </div>
            </div>
          </div>
        </div>
        <!--发送设备码-->
        <!--<div class="color333 mb-12 mt-12 font-weight-bolder">{{$t('sendDeviceCode')}}</div>
        <div class="deviceWrp p-12">
          &lt;!&ndash;您可以选择 邮件/手机短信 将设备码发送给设备的相关人员&ndash;&gt;
          <div class="color999 mb-20">{{$t('sendDeviceCodeRemark')}}</div>
          <validation-observer
            ref="deviceRules"
            tag="form"
          >
            <b-row>
              <b-col lg="12" md="12" sm="12">
                &lt;!&ndash;邮箱&ndash;&gt;
                <b-form-group :label="$t('email')">
                  <validation-provider
                    #default="{ errors }"
                    name="邮箱"
                    rules="required"
                  >
                    &lt;!&ndash;输入接收设备码的邮箱地址&ndash;&gt;
                    <b-form-input
                      id="email"
                      trim
                      v-model="sendFrom.email"
                      :placeholder="$t('placeholder.enterEmail')"
                    />
                  </validation-provider>
                </b-form-group>
              </b-col>
            </b-row>
            <b-row>
              <b-col lg="12" md="12" sm="12">
                &lt;!&ndash;手机号&ndash;&gt;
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
                      &lt;!&ndash;输入接收设备码的手机号码&ndash;&gt;
                      <b-form-input v-model="sendFrom.mobile" type="number" trim :placeholder="$t('enterDeviceCodeMobile')" />
                    </b-input-group>
                  </validation-provider>
                </b-form-group>
              </b-col>
            </b-row>
            <b-row>
              <b-col>
                &lt;!&ndash;发送设备码&ndash;&gt;
                <b-button class="mt-4 pl-28 pr-28"  variant="primary" @click="">{{$t('sendDeviceCode')}}</b-button>
              </b-col>
            </b-row>
          </validation-observer>
        </div>-->
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import vSelect from 'vue-select'
  import AppendInput from '@/components/AppendInput/AppendInput'
  import {mapState} from 'vuex'
  import {
    creat_device
  } from '@/api/modules/setting'

  export default {
    components: {
      vSelect,
      AppendInput
    },
    data() {
      //设备类型
      this.deviceTypeOption = [
        //POS
        {label: 'POS', value: 2},
        //便携POS
        {label: '便携POS', value: 1}
      ]
      this.systemTypeOption = [
        //IOS设备
        {label: this.$t('IOSdevice'), value: 'ios'},
        //安卓设备
        {label: this.$t('androidDevice'), value: 'android'},
      ]
      return {
        visible: false,
        deviceForm: {
          deviceName: '',
          deviceType: {label: 'POS', value: 2},
          remark: ''
        },
        sendFrom: {
          email: '',
          mobile: ''
        },
        //当前的步骤
        stepsActive: 1,
        systemType: 'ios',
        //新建设备返回的信息包含设备码
        deviceInfo: {},
      }
    },
    computed: {
      ...mapState('user', ['userInfo']),
      appendVal() {
        const {deviceName} = this.deviceForm
        return `${deviceName?.length}/30`
      },
      confirmText() {
        //完成/下一步，生成设备码
        return this.stepsActive === 2 ? this.$t('finish') : this.$t('nextStepCreatDeviceCode')
      },
      deviceType() {
        const {deviceForm, deviceTypeOption} = this
        let obj = deviceTypeOption.find(item => item.value === deviceForm.deviceType.value)
        return obj.value
      }
    },
    watch: {
      'deviceForm.deviceName' (newVal) {
        if(newVal.length > 30) {
          this.$nextTick(() => {
            this.deviceForm.deviceName = newVal.substring(0, 30)
          })
        }
      },
      visible(newVal) {
        if(!newVal) {
          Object.assign(this.$data, this.$options.data())
        }
      }
    },
    mounted() {

    },
    methods: {
      submitFun() {
        if(this.stepsActive === 2) {
          this.visible = false
         return
        }
        this.$refs['deviceRules'].validate().then(success => {
          if(!success){
            return
          }
          this.stepsActive = 2
          const {deviceForm} = this
          let params = {
            deviceName: deviceForm.deviceName,
            deviceType: this.deviceType,
            merchantId: this.userInfo.merchantId,
            remark: deviceForm.remark
          }
          creat_device(params).then((res) => {
            this.deviceInfo = res
            this.$bus.$emit('updateDeviceList')
            this.$message.success()
          })
        })
      },
    }
  }

</script>

<style lang="scss" scoped>
  @import '@core/scss/vue/libs/vue-select.scss';
  .device-img{
    width: 3.42rem;
    height: 3.42rem;
    background-color: #D9D9D9;
  }
  .codeWrp{
    padding: 1.28rem 3.42rem;
    background-color: #FAFBFF;
    font-size: 1.71rem;
    color: #695AFF;
    letter-spacing: 0.6rem;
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
</style>
