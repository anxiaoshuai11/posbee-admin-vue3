<template>
  <Modal
    v-model="visible"
    title="编辑设备"
    noCloseOnBackdrop
    size="lg"
    confirmText="保存"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <validation-observer
      ref="deviceRules"
      tag="form"
    >
      <b-row>
        <b-col lg="5" md="12" sm="12">
          <div class="color333 font-weight-bolder mb-20">设备信息</div>
          <b-row>
            <b-col lg="12" md="12" sm="12">
              <b-form-group label="设备名称">
                <validation-provider
                  #default="{ errors }"
                  name="设备名称"
                  rules="required"
                >
                  <b-form-input
                    id="deviceName"
                    trim
                    v-model="deviceForm.deviceName"
                    placeholder="设备名称"
                  />
                  <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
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
                    disabled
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
                    rows="3"
                  />
                </validation-provider>
              </b-form-group>
            </b-col>
          </b-row>
          <div class="mt-40">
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
          </div>
        </b-col>
      </b-row>
    </validation-observer>
  </Modal>
</template>

<script>
  import 'vue-form-wizard/dist/vue-form-wizard.min.css'
  import { FormWizard, TabContent } from 'vue-form-wizard'
  import vSelect from 'vue-select'

  export default {
    components: {
      vSelect,
      FormWizard,
      TabContent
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
        visible: true,
        deviceForm: {
          deviceName: '',
          deviceType: {title: 'POS'},
          remark: ''
        },
        sendFrom: {
          email: '',
          mobile: ''
        },
        systemType: 'ios'
      }
    },
    computed: {
      appendVal() {
        return `${this.form.deviceName.length}/30`
      },
    },
    watch: {
      'form.deviceName' (newVal) {
        if(newVal.length > 30) {
          this.$nextTick(() => {
            this.form.deviceName = newVal.substring(0, 30)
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
