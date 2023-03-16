<template>
  <!--修改邮箱-->
  <Modal
    v-model="visible"
    :title="$t('editEmail')"
    noCloseOnBackdrop
    size="md"
    :confirmText="confirmText"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <validation-observer
      v-show="pageStatus === 1"
      ref="oldEmailRules"
      tag="form"
    >
      <b-row>
        <b-col lg="12" md="12" sm="12">
          <!--原邮箱-->
          <b-form-group :label="$t('originalEmail')">
            <b-input-group>
              <b-form-input disabled v-model="oldEmail" :placeholder="$t('originalEmail')" />
            </b-input-group>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row class="mb-20">
        <b-col lg="12" md="12" sm="12">
          <!--验证码-->
          <b-form-group :label="$t('verificationCode')">
            <validation-provider
              #default="{ errors }"
              :name="$t('verificationCode')"
              vid="validateCode"
              rules="required"
            >
              <b-input-group
                class="input-group-merge"
                :class="errors.length > 0 ? 'is-invalid' : null"
              >
                <b-form-input
                  v-model="validateCode"
                  :state="errors.length > 0 ? false : null"
                  class="form-control-merge"
                  name="validate-code"
                  :placeholder="$t('verificationCode')"
                />
                <b-input-group-append>
                  <b-button
                    style="width: 8.5rem"
                    variant="primary"
                    :disabled="codeBtnDisabled"
                    @click="sendValidateCodeFun"
                  >
                    {{ codeBtnText }}
                  </b-button>
                </b-input-group-append>
              </b-input-group>
              <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
          </b-form-group>
        </b-col>
      </b-row>
    </validation-observer>

    <!--新手机号码-->
    <validation-observer
      v-show="pageStatus === 2"
      ref="newEmailRules"
      tag="form"
    >
      <b-row>
        <b-col lg="12" md="12" sm="12">
          <!--新邮箱-->
          <b-form-group :label="$t('newMailbox')">
            <validation-provider
              #default="{ errors }"
              :name="$t('newMailbox')"
              vid="newEmail"
              rules="required"
            >
              <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                <b-form-input v-model="newEmail" :placeholder="$t('newMailbox')" />
              </b-input-group>
              <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row class="mb-20">
        <b-col lg="12" md="12" sm="12">
          <b-form-group :label="$t('verificationCode')">
            <validation-provider
              #default="{ errors }"
              :name="$t('verificationCode')"
              vid="validateCode"
              rules="required"
            >
              <b-input-group
                class="input-group-merge"
                :class="errors.length > 0 ? 'is-invalid' : null"
              >
                <b-form-input
                  v-model="validateCode"
                  :state="errors.length > 0 ? false : null"
                  class="form-control-merge"
                  name="validate-code"
                  :placeholder="$t('verificationCode')"
                />
                <b-input-group-append>
                  <b-button
                    style="width: 8.5rem"
                    variant="primary"
                    :disabled="codeBtnDisabled"
                    @click="sendValidateCodeFun"
                  >
                    {{ codeBtnText }}
                  </b-button>
                </b-input-group-append>
              </b-input-group>
              <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
          </b-form-group>
        </b-col>
      </b-row>
    </validation-observer>
  </Modal>
</template>

<script>
  import {required, email} from '@validations'

  export default {
    data() {
      return {
        visible: false,
        codeBtnDisabled: false,
        countDown: 60,
        codeBtnText: this.$t('getVerCode'),
        //当前的进度
        pageStatus: 1,
        //当前的验证码
        validateCode: '',
        //旧的手机号
        oldEmail: '',
        //新手机号码
        newEmail: ''
      }
    },
    computed: {
      confirmText() {
        //下一步 / 保存
        return this.pageStatus === 1 ? this.$t('nextStep') : this.$t('save')
      }
    },
    watch: {
      codeBtnDisabled(newVal) {
        if(!newVal) {
          return
        }
        clearInterval(this.countDownInterval)
        this.countDownInterval = setInterval(() => {
          if(this.countDown <= 0) {
            clearInterval(this.countDownInterval)
            // 获取验证码
            this.codeBtnText = this.$t('getVerCode')
            return
          }
          this.countDown = this.countDown - 1
          this.codeBtnText = `${this.countDown} S`
        }, 1000)
      },
      pageStatus(newVal) {
        clearInterval(this.countDownInterval)
        this.newEmail = ''
        this.countDown = 60
        //获取验证码
        this.codeBtnText = this.$t('getVerCode')
        this.validateCode =  ''
        this.codeBtnDisabled = false
      },
      visible(newVal) {
        if(!newVal) {
          this.$nextTick(() => {
            Object.assign(this.$data, this.$options.data())
          })
        }
      }
    },
    created() {
      // this.$extend('name', {
      //   validate(value) {
      //     return value.length < 5
      //   },
      //   //最多40个字
      //   message: '最多40个字'
      // })
    },
    methods: {
      submitFun() {
        if(this.pageStatus === 1) {
          this.$refs['oldEmailRules'].validate().then(success => {
            if (!success) {
              return
            }
            this.pageStatus = 2
          })
        }else {
          this.$refs['newEmailRules'].validate().then(success => {
            if (!success) {
              return
            }

          })
        }
      },
      sendValidateCodeFun() {
        if(!this.codeBtnDisabled) {
          clearInterval(this.countDownInterval)
          this.countDown = 60
          this.codeBtnDisabled = true
          this.codeBtnText = `${this.countDown} S`
        }
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
