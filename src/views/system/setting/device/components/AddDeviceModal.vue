<template>
  <Modal
    v-model="visible"
    title="新建设备"
    noCloseOnBackdrop
    size="lg"
    :confirmText="confirmText"
    @confirm="submitFun"
    @cancel="visible = false"
  >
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
                <validation-provider
                  #default="{ errors }"
                  name="设备名称"
                  rules="required"
                >
                  <AppendInput
                    type="text"
                    v-model="form.deviceName"
                    rules="required"
                    placeholder="必填，设备名称用于设备。例:收银台专用"
                    isForm
                    :classArr="['w-100']"
                    :appendVal="appendVal">
                  </AppendInput>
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
                    v-model="form.deviceType"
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
                    v-model="form.remark"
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
          <div class="qrcode"></div>
          <div>
            <div>请选择您的设备类型</div>

          </div>
        </div>
      </b-col>
    </b-row>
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
      return {
        visible: true,
        form: {
          deviceName: '',
          deviceType: {title: 'POS'},
          remark: ''
        },
        //当前的步骤
        step: 2
      }
    },
    computed: {
      appendVal() {
        return `${this.form.deviceName.length}/30`
      },
      confirmText() {
        return '下一步，生成设备码'
      }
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
    .code{
      width: 8rem;
      height: 8rem;
      background-color: #E6E6E6;
    }
  }
</style>
