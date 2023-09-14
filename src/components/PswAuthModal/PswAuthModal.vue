<template>
    <!--密码的弹窗验证-->
    <Modal
        v-model="visible"
        :title="$t('pwsVerification')"
        size="md"
        :confirmText="$t('verify')"
        @cancel="handleClose"
        >
        <b-row class="mb-20 mt-20 px-40">
            <b-col cols="12" md="10" lg="10">
                <b-form @submit.stop.prevent>
                    <label for="text-password">{{$t('enterPwsVer')}}</label>
                    <b-form-input
                        type="password"
                        id="text-password"
                        class="mb-1 mt-1"
                        v-model="password"
                        autocomplete="off"
                        :placeholder="$t('enterPWS')">
                    </b-form-input>
                    <b-button variant="flat-primary" class="p-0" @click="goForget">{{$t('forgotPassword')}}</b-button>
                </b-form>
            </b-col>
        </b-row>
        <template slot="footer">
            <SubmitButton
                class="px-32"
                variant="primary"
                :text="$t('verify')"
                :loading="submitLoading"
                @click="pwsconfirm">
            </SubmitButton>
        </template>
    </Modal>
</template>

<script>
    import {account_pwd_ver} from '@/api/modules/pay'
    import md5 from 'js-md5'
    export default {
        data() {
            return {
                visible: false,
                password: '',
                submitLoading: false
            }
        },
        methods: {
            //编辑税 - 密码验证
            pwsconfirm() {
                if(!this.password || this.submitLoading) {
                    this.$message.error(this.$t('enterYourPws'))
                    return
                }
                this.submitLoading = true
                account_pwd_ver({
                    password: md5(this.password + process.env.VUE_APP_PSW_KEY)
                }).then(res => {
                    // 密码验证成功后返回的code
                    this.$emit('onSuccess', res)
                    // this.$message.success()
                    this.submitLoading = false
                    this.visible = false
                    this.password = ''
                }).catch(err => {
                    this.password = ''
                    this.$emit('onError', err)
                    this.submitLoading = false
                })
            },
            goForget() {
                this.$router.push({ name: 'auth-forgot-password' })
            },
            handleClose(){
                this.password = ''
            }
        }
    }

</script>

<style>

</style>
