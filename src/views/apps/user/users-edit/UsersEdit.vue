<template>
    <Modal v-model="visible" :title="$t('editCustomer')" @cancel="cancel" @confirm="updateCustomer">
        <validation-observer ref="addForm" #default="{ invalid }">
            <b-form class="mt-1" @submit.prevent="updateCustomer">
                <b-row>
                    <!-- Field: Username -->
                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('userName')" vid="username" rules="required">
                            <b-form-group :label="$t('userName')" label-for="username">
                                <b-form-input id="username" v-model="form.username"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('userName')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <!-- Field: Mobile -->
                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('mobile')" vid="mobile" rules="">
                            <b-form-group :label="$t('mobile')" label-for="mobile">
                                <b-form-input id="mobile" v-model="form.mobile" disabled
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('mobile')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group></validation-provider>
                    </b-col>

                    <!-- Field: email -->
                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('email')" vid="email" rules="email">
                            <b-form-group :label="$t('email')" label-for="email">
                                <b-form-input id="email" v-model="form.email" @input="handleCheckEmail"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('email')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group></validation-provider>
                    </b-col>
                    <!--Birth Date-->
                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('birthDate')" vid="birthDate" rules="required">
                            <b-form-group :label="$t('birthDate')" label-for="birth-date">
                                <flat-pickr id="birthDate" v-model="form.birthday" class="form-control"
                                    :config="{ dateFormat: 'Y-m-d' }" placeholder="YYYY-MM-DD" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <!-- Field: Contact Options -->
                    <!--Gender-->
                    <b-col cols="12" md="6" lg="6">
                        <b-form-group :label="$t('gender')" label-for="gender-options" label-class="mb-1">
                            <div style="display: flex">
                                <!--Male-->
                                <b-form-radio v-model="form.sex" name="gender-radios" :value="1">
                                    {{ $t('male') }}
                                </b-form-radio>
                                <!--Female-->
                                <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios" :value="0">
                                    {{ $t('female') }}
                                </b-form-radio>
                                <!--secrecy-->
                                <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios" :value="3">
                                    {{ $t('secrecy') }}
                                </b-form-radio>
                            </div>
                        </b-form-group>
                    </b-col>

                    <b-col cols="12" md="6" lg="6">
                        <b-form-group :label="$t('openSMS')" label-for="open-sms-options" label-class="mb-1">
                            <div style="display: flex">
                                <b-form-radio v-model="form.isOpenSms" name="some-radios" :value="1">
                                    {{ $t('Yes') }}
                                </b-form-radio>
                                <b-form-radio v-model="form.isOpenSms" style="margin-left: 20px" name="some-radios"
                                    :value="0">
                                    {{ $t('No') }}
                                </b-form-radio>
                            </div>
                        </b-form-group>
                    </b-col>
                </b-row>

                <!-- Header: Personal Info -->
                <div class="d-flex mt-2">
                    <feather-icon icon="TagIcon" size="19" />
                    <!--Customer Tags-->
                    <h4 class="mb-0 ml-50">{{ $t('customerTags') }}</h4>
                </div>

                <b-row class="mt-1">
                    <!-- Field: Mobile -->
                    <b-col cols="12">
                        <b-form-tags v-model="form.tags" input-id="tags-basic" class="mb-2" :placeholder="$t('addTag')" />
                    </b-col>
                </b-row>
            </b-form>
        </validation-observer>
        <!-- <div slot="footer">
            <b-button variant="outline-secondary" class="mb-1 mb-sm-0 mr-0 mr-sm-1"
                :block="$store.getters['app/currentBreakPoint'] === 'xs'" @click="visible = false">
                {{ $t('cancel') }}
            </b-button>
            <b-button variant="primary" :block="$store.getters['app/currentBreakPoint'] === 'xs'" @click="updateCustomer">
                {{ $t('save') }}
            </b-button>
        </div> -->
    </Modal>
</template>

<script>
import { updateCustomer, getCustomerDetail, checkEmail } from '@/api/modules/customer'
import { mapState } from 'vuex'
import flatPickr from 'vue-flatpickr-component'
export default {
    props: {
        updateId: {
            type: [Number, String],
            default: ''
        }
    },
    data() {
        return {
            form: {
                username: '',
                isOpenSms: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                birthday: '',
                sex: 1,
                tags: [],
            },
            visible: false,
            emailCheck: true
        }
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    methods: {
        getCustomerDetail(id) {
            let params = {
                userId: id ? id : this.updateId,
                merchantId: this.userInfo.merchantId,
            }
            getCustomerDetail(params).then(
                (res) => {
                    this.form.username = res.username
                    this.form.mobile = res.mobile
                    this.form.birthday = res.birthday ? res.birthday : ''
                    this.form.sex = res.sex
                    this.form.isOpenSms = res.smsOpen
                    this.form.email = res.email
                    this.form.tags = res.posbeeUserTagList?.map((x) => x.tag)
                }
            )
        },
        updateCustomer({ hideModal, showSubmitLoading }) {
            this.$refs.addForm.validate().then((success) => {
                if (success) {
                    if (!this.emailCheck) {
                        return
                    }
                    console.log(this.emailCheck,'??');

                    showSubmitLoading(true)
                    updateCustomer({
                        birthday: this.form.birthday,
                        isOpen: this.form.isOpenSms,
                        userId: this.updateId,
                        userName: this.form.username,
                        tags: this.form.tags?.join(','),
                        sex: this.form.sex,
                        //v1.0.1新增
                        merchantId: this.userInfo.merchantId,
                        email: this.form.email
                    }).then((res) => {
                        this.$message.success()
                        showSubmitLoading(false)
                        this.$parent.getCustomerList()
                        hideModal()
                    })


                }
            })
        },
        handleCheckEmail(val) {
            this.debounceFun(() => {
                checkEmail({ email: val }).then(res => {
                    this.emailCheck = true
                }).catch(err => {
                    this.emailCheck = false
                })
            }, 600)()
        },
        cancel(){
            this.form = {
                username: '',
                isOpenSms: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                birthday: '',
                sex: 1,
                tags: [],
            },
            this.visible = false
        }
    }
}
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-flatpicker.scss';
</style>
