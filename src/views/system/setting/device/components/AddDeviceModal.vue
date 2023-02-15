<template>
  <Modal
    v-model="visible"
    title="新建设备"
    noCloseOnBackdrop
    :confirmText="confirmText"
    @confirm="submitFun"
    @cancel="visible = false"
    class="add-device-modal"
  >
    <b-row class="d-flex justify-content-center mb-40">
      <b-col lg="5" md="4">
        <el-steps :active="stepsActive" finish-status="success" align-center>
          <el-step>
            <span slot="description">新建设备</span>
          </el-step>
          <el-step>
            <span slot="description">生成设备码</span>
          </el-step>
        </el-steps>
      </b-col>
    </b-row>
    <!--步骤1-->
    <b-row class="d-flex justify-content-center" v-if="step === 1">
      <b-col lg="6" md="12" sm="12">
        <validation-observer
          ref="deviceRules"
          tag="form"
        >
          <b-row>
            <b-col lg="12" md="12" sm="12">
              <b-form-group label="设备名称">
                <AppendInput
                  type="text"
                  v-model="deviceForm.deviceName"
                  rules="required"
                  placeholder="必填，设备名称用于设备。例:收银台专用"
                  isForm
                  :classArr="['w-100']"
                  :appendVal="appendVal">
                </AppendInput>
              </b-form-group>
            </b-col>
          </b-row>
          <b-row>
            <b-col lg="12" md="12" sm="12">
              <b-form-group label="设备类型">
                <validation-provider
                  #default="{ errors }"
                  name="设备类型"
                  rules="required"
                >
                  <v-select
                    v-model="deviceForm.deviceType"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="title"
                    :options="deviceTypeArr"
                    :clearable="false"
                  />
                </validation-provider>
              </b-form-group>
            </b-col>
          </b-row>
          <b-row class="mb-20">
            <b-col lg="12" md="12" sm="12">
              <b-form-group label="备注">
                <validation-provider
                  #default="{ errors }"
                  name="备注"
                  rules="required"
                >
                  <b-form-textarea
                    v-model="deviceForm.remark"
                    id="textarea-default"
                    placeholder="输入备注"
                    rows="4"
                  />
                </validation-provider>
              </b-form-group>
            </b-col>
          </b-row>
        </validation-observer>
      </b-col>
    </b-row>
    <!--步骤2-->
    <b-row v-if="step === 2">
      <b-col lg="5" md="12" sm="12">
        <div class="device-img"></div>
        <div class="color333 mb-8 mt-20 font-weight-bolder">设备新建成功</div>
        <div class="color999 font-small-2">请按照以下流程完成绑定操作</div>
        <div class="mt-20">
          <div class="color333">1、下载POS App</div>
          <div class="color333">2、安装POS App</div>
          <div class="color333">3、启动POS App，根据引导 绑定设备码</div>
        </div>
        <div style="margin-top: 5.71rem">
          <div class="color333 font-weight-bolder mb-12">设备码</div>
          <div class="codeWrp font-weight-bolder d-inline-block">SAAKET</div>
        </div>
      </b-col>
      <b-col lg="7" md="12" sm="12">
        <div class="color333 mb-12 font-weight-bolder">下载POS App</div>
        <div class="qrcodeWrp p-20">
          <div class="code"></div>
          <div class="ml-40">
            <div class="color333">请选择您的设备类型</div>
            <div class="d-flex mt-12 mb-12">
              <b-form-radio
                class="mr-20"
                v-for="(item, index) in systemTypeArr"
                :key="index"
                v-model="systemType"
                :name="item.text"
                :value="item.value"
              >
                {{item.text}}
              </b-form-radio>
            </div>
            <div class="remark" v-show="systemType === 'ios'">
              <div class="color999">方式1: 使用苹果设备扫码安装</div>
              <div class="color999">方式2: TestLight搜索Posbee POS下载</div>
            </div>
            <div class="remark" v-show="systemType === 'android'">
              <div class="color999">方式1: 使用安卓设备扫码安装</div>
              <div class="mt-12">
                <span class="color999">方式2: </span>
                <a style="text-decoration:underline; color: #695AFF;" href="https://www.pgyer.com/manager/dashboard/app/7b44964fa278abf04588fb7cbdba6967">下载安装包</a>
              </div>
            </div>
          </div>
        </div>
        <div class="color333 mb-12 mt-12 font-weight-bolder">发送设备码</div>
        <div class="deviceWrp p-12">
          <div class="color999 mb-20">您可以选择 邮件/手机短信 将设备码发送给设备的相关人员</div>
          <validation-observer
            ref="deviceRules"
            tag="form"
          >
            <b-row>
              <b-col lg="12" md="12" sm="12">
                <b-form-group label="邮箱">
                  <validation-provider
                    #default="{ errors }"
                    name="邮箱"
                    rules="required"
                  >
                    <b-form-input
                      id="email"
                      trim
                      v-model="sendFrom.email"
                      placeholder="输入接收设备码的邮箱地址"
                    />
                  </validation-provider>
                </b-form-group>
              </b-col>
            </b-row>
            <b-row>
              <b-col lg="12" md="12" sm="12">
                <b-form-group label="手机号">
                  <validation-provider
                    #default="{ errors }"
                    name="手机号"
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
                      <b-form-input v-model="sendFrom.mobile" type="number" trim placeholder="输入接收设备码的手机号码" />
                    </b-input-group>
                  </validation-provider>
                </b-form-group>
              </b-col>
            </b-row>
            <b-row>
              <b-col>
                <b-button class="mt-4 pl-28 pr-28"  variant="primary" @click="">发送设备码</b-button>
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
  import AppendInput from '@/components/AppendInput/AppendInput'

  export default {
    components: {
      vSelect,
      AppendInput
    },
    data() {
      this.deviceTypeArr = [
        {title: 'POS'},
        {title: '便携POS'},
      ]
      this.systemTypeArr = [
        {text: 'IOS设备', value: 'ios'},
        {text: '安卓设备', value: 'android'},
      ]
      return {
        visible: false,
        deviceForm: {
          deviceName: '',
          deviceType: {title: 'POS'},
          remark: ''
        },
        sendFrom: {
          email: '',
          mobile: ''
        },
        //当前的步骤
        step: 2,
        systemType: 'ios',
        stepArr: [
          {step: 1, title: '新建设备'},
          {step: 2, title: '生成设备码'},
        ],
        stepsActive: 0
      }
    },
    computed: {
      appendVal() {
        const {deviceName} = this.deviceForm
        return `${deviceName?.length}/30`
      },
      confirmText() {
        return this.step === 2 ? '保存' : '下一步，生成设备码'
      },
    },
    watch: {
      'deviceForm.deviceName' (newVal) {
        if(newVal.length > 30) {
          this.$nextTick(() => {
            this.deviceForm.deviceName = newVal.substring(0, 30)
          })
        }
      }
    },
    methods: {
      submitFun() {
        this.$refs['deviceRules'].validate().then(success => {
          if (success) {

          } else {

          }
        })
      },
      // validationForm() {
      //   return new Promise((resolve, reject) => {
      //     this.$refs.accountRules.validate().then(success => {
      //       if (success) {
      //         resolve(true)
      //       } else {
      //         reject()
      //       }
      //     })
      //   })
      // },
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
