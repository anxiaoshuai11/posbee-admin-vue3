<template>
  <!--修改邮箱-->
  <Modal
    v-model="visible"
    :title="$t('editEmail')"
    no-close-on-backdrop
    size="md"
    :confirm-text="confirmText"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <!-- 旧邮箱 -->
    <validation-observer
      v-show="pageStatus === 1"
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
      v-show="pageStatus === 2"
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
  send_email,
  old_email,
  reset_email,
} from '@/api/modules/account'

export default {
  data() {
    return {
      visible: false,
      codeBtnDisabled: false,
      countDown: 60,
      codeBtnText: this.$t('getVerCode'),
      // 当前的进度
      pageStatus: 2,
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
    confirmText() {
      // 下一步 / 保存
      return this.pageStatus === 1 ? this.$t('nextStep') : this.$t('save')
    },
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
      // 进来访问vuex中存储的用户信息
      // this.oldEmail = this.userInfo.email
      if (!newVal) {
        this.$nextTick(() => {
          Object.assign(this.$data, this.$options.data())
        })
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
      if (this.pageStatus === 1) {
        this.$refs.oldEmailRules.validate().then(async success => {
          if (!success) {
            // 两个输入框验证
          }
          // 请求接口-修改邮箱（验证旧邮箱）
          await old_email({
            email: this.oldEmail,
            verificationCode: this.oldEmailCode,
          }).then(async () => {
            console.log(123)
            this.validateCode = ''
            this.codeBtnDisabled = false
            this.pageStatus = 2
          })
        })
      } else {
        this.$refs.newEmailRules.validate().then(async success => {
          if (!success) {
            // 输入框未填写
          }
          // 请求接口-更新邮箱 传入四个参数（更新新邮箱）
          await reset_email({
            newEmail: this.newEmail,
            newverificationCode: this.newEmailCode,
            oldEmail: this.oldEmail,
            oldverificationCode: this.oldEmailCode,
          })
            .then(() => {
              this.newEmail = ''
              this.validateCode = ''
              // 成功提示
              // this.$message('更新邮箱成功！')
              this.visible = false
              this.pageStatus = 1
              this.oldEmail = this.newEmail
              // 将邮箱存储到store中
            })
            .catch(() => {
              // 失败提示
              // this.$message('更新邮箱失败！')
            })
        })
      }
    },
    async sendValidateCodeFun() {
      if (!this.codeBtnDisabled) {
        clearInterval(this.countDownInterval)
        this.countDown = 60
        this.codeBtnDisabled = true
        this.codeBtnText = `${this.countDown} S`
        // 发送邮箱验证码
        // 判断是验证旧邮箱还是验证新邮箱
        if (this.pageStatus === 1) {
          await send_email(this.oldEmail).then(() => {
            // 成功提示
            // this.$message('邮箱验证发送成功！')
          })
        } else {
          await send_email(this.newEmail).then(() => {
            // this.$message('邮箱验证发送成功！')
          })
        }
      }
    },
  },
}
</script>

<style lang="scss" scoped>
</style>
