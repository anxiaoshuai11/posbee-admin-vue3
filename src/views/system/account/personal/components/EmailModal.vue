<template>
  <!--修改邮箱-->
  <Modal
    v-model="visible"
    :title="modalTitle"
    no-close-on-backdrop
    size="md"
    :confirm-text="confirmText"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <!--手机号-->
    <validation-observer
      v-show="pageStatus === 1"
      ref="oldPhoneRules"
      tag="form"
    >
      <b-row>
        <b-col
          lg="12"
          md="12"
          sm="12"
        >
          <!--原手机号码-->
          <b-form-group label="手机号码">
            <b-input-group>
              <b-input-group-prepend>
                <b-dropdown
                  disabled
                  text="US +1"
                  variant="secondary"
                >
                  <b-dropdown-item>US +1</b-dropdown-item>
                </b-dropdown>
              </b-input-group-prepend>
              <!--原手机号码-->
              <b-form-input
                v-model="userInfo.mobile"
                disabled
                :placeholder="$t('originalMobile')"
              />
            </b-input-group>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row class="mb-20">
        <b-col
          lg="12"
          md="12"
          sm="12"
        >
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
                  v-model="phoneValidateCode"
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
    <!-- 旧邮箱 -->
    <validation-observer
      v-if="pageStatus === 2"
      ref="oldEmailRules"
      tag="form"
    >
      <b-row>
        <b-col
          lg="12"
          md="12"
          sm="12"
        >
          <!--原邮箱-->
          <b-form-group :label="$t('originalEmail')">
            <b-input-group>
              <b-form-input
                v-model="oldEmail"
                disabled
                :placeholder="$t('originalEmail')"
              />
            </b-input-group>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row class="mb-20">
        <b-col
          lg="12"
          md="12"
          sm="12"
        >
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
                  v-model="oldEmailCode"
                  :state="errors.length > 0 ? false : null"
                  class="form-control-merge"
                  name="validate-code"
                  :placeholder="$t('verificationCode')"
                />
                <b-input-group-append>
                  <!--  -->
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

    <!--新邮箱-->
    <validation-observer
      v-show="pageStatus === 3"
      ref="newEmailRules"
      tag="form"
    >
      <b-row>
        <b-col
          lg="12"
          md="12"
          sm="12"
        >
          <!--新邮箱-->
          <b-form-group :label="$t('newMailbox')">
            <validation-provider
              #default="{ errors }"
              :name="$t('newMailbox')"
              vid="newEmail"
              rules="required"
            >
              <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                <b-form-input
                  v-model="newEmail"
                  :placeholder="$t('newMailbox')"
                />
              </b-input-group>
              <small class="text-danger">{{ errors[0] }}</small>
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
                  v-model="newEmailCode"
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
// import { email } from '@validations'
import {
  bind_email,
  send_email,
  old_email,
  update_email,
  check_verify_reset,
  send_oldMobile_sms
} from '@/api/modules/account'
import {mapState} from 'vuex'

export default {
  data() {
    return {
      visible: false,
      codeBtnDisabled: false,
      countDown: 60,
      codeBtnText: '',
      //手机验证码
      phoneValidateCode: '',
      // 当前的进度
      pageStatus: 1,
      // 旧邮箱的验证码
      oldEmailCode: '',
      // 旧邮箱
      oldEmail: '',
      // 新邮箱
      newEmail: '',
      // 新邮箱验证码
      newEmailCode: '',
    }
  },
  computed: {
    ...mapState('user', ['userInfo']),
    confirmText() {
      // 下一步 / 保存
      return this.pageStatus === 1 ? this.$t('nextStep') : this.$t('save')
    },
    modalTitle() {
      const {userInfo} = this
      return userInfo.email ? this.$t('editEmail') : '绑定邮箱'
    }
  },
  watch: {
    codeBtnDisabled(newVal) {
      if (!newVal) {
        return
      }
      clearInterval(this.countDownInterval)
      this.countDownInterval = setInterval(() => {
        if (this.countDown <= 0) {
          clearInterval(this.countDownInterval)
          // 获取验证码
          this.codeBtnText = this.$t('getVerCode')
          this.codeBtnDisabled = false
          return
        }
        this.countDown -= 1
        this.codeBtnText = `${this.countDown} S`
      }, 1000)
    },
    pageStatus() {
      clearInterval(this.countDownInterval)
      this.newEmail = ''
      this.countDown = 60
      // 获取验证码
      this.codeBtnText = this.$t('getVerCode')
      this.validateCode = ''
      this.codeBtnDisabled = false
    },
    visible(newVal) {
      this.codeBtnText = this.$t('getVerCode')
      this.oldEmail = this.userInfo.email
      if (!newVal) {
        this.$nextTick(() => {
          Object.assign(this.$data, this.$options.data())
        })
      }
      if(this.userInfo.email) {
        this.pageStatus = 2
      }
    },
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
      const {pageStatus} = this
      if(pageStatus === 1) {
        this.oneStatusFun()
      }else if (pageStatus === 2) {
        this.twoStatusFun()
      } else if(pageStatus === 3) {
        this.threeStatusFun()
      }
    },
    oneStatusFun() {
      this.$refs.oldPhoneRules.validate().then(success => {
        if (!success) {
          return
        }
        check_verify_reset({
          verifyCode: this.phoneValidateCode,
        }).then(() => {
          this.pageStatus = 3
          this.codeBtnDisabled = true
        })
      })
    },
    twoStatusFun() {
      this.$refs.oldEmailRules.validate().then(success => {
        if (!success) {
          return
        }
        // 请求接口-修改邮箱（验证旧邮箱）
        old_email({
          email: this.oldEmail,
          verificationCode: this.oldEmailCode,
        }).then(() => {
          this.validateCode = ''
          this.codeBtnDisabled = false
          this.pageStatus = 3
        })
      })
    },
    threeStatusFun() {
      this.$refs.newEmailRules.validate().then(success => {
        if (!success) {
          return
        }
        //如果有邮箱的地址则更新邮箱
        if(this.userInfo.email) {
          update_email({
            newEmail: this.newEmail,
            newverificationCode: this.newEmailCode,
            oldEmail: this.oldEmail,
            oldverificationCode: this.oldEmailCode,
          }).then(() => {
            this.newEmail = ''
            this.validateCode = ''
            // 成功提示
            this.$message.success('更新邮箱成功')
            this.visible = false
            this.pageStatus = 1
          })
        }else {
          //绑定新的邮箱
          bind_email({
            email: this.newEmail,
            verificationCode: this.newEmailCode
          }).then(res => {
            this.visible = false
            this.pageStatus = 1
            this.$message.success('绑定成功')
          })
        }
      })
    },
    sendValidateCodeFun() {
      if(this.codeBtnDisabled) {
        return
      }
      const {pageStatus} = this
      clearInterval(this.countDownInterval)
      this.countDown = 60
      this.codeBtnDisabled = true
      this.codeBtnText = `${this.countDown} S`

      //绑定邮箱先验证手机号
      if(pageStatus === 1) {
        send_oldMobile_sms({ mobile: this.userInfo.mobile }).then((res) => {})
      }else if (pageStatus === 2) {
        send_email(this.oldEmail).then(() => {
          // 成功提示
          // this.$message('邮箱验证发送成功！')
        })
      } else if(pageStatus === 3) {
        send_email(this.newEmail).then(() => {
          // this.$message('邮箱验证发送成功！')
        })
      }
    },
  },
}
</script>

<style lang="scss" scoped>
</style>
