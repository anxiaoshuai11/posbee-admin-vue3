<template>
    <div>
        <!-- <div class="d-flex">
      <feather-icon icon="UserIcon" size="19" />
      <h4 class="mb-0 ml-50">{{ $t('customerInformation') }}</h4>
    </div> -->

        <validation-observer ref="addForm" #default="{ invalid }">
            <b-form class="mt-1" @submit.prevent="addCustomer">
                <b-row>
                    <!-- Field: Mobile -->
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
                    <b-col cols="12" md="6" lg="6"><validation-provider #default="{ errors }" :name="$t('mobile')"
                            vid="mobile" rules="required">
                            <b-form-group :label="$t('mobile')" label-for="mobile">
                                <b-form-input id="mobile" v-model="form.mobile"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('mobile')"
                                    type="number" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group></validation-provider>
                    </b-col>

                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('email')" vid="email" rules="email">
                            <b-form-group :label="$t('email')" label-for="email">
                                <b-form-input id="email" v-model="form.email"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('email')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <b-col cols="12" md="6" lg="6">
                        <b-form-group :label="$t('birthDate')" label-for="birth-date">
                            <flat-pickr v-model="form.birthday" class="form-control" :config="pickrConfig"
                                placeholder="YYYY-MM-DD" />
                        </b-form-group>
                    </b-col>

                    <!-- Field: Contact Options -->
                    <b-col cols="12" md="6" lg="6">
                        <b-form-group :label="$t('gender')" label-for="gender-options" label-class="mb-1">
                            <div style="display: flex">
                                <b-form-radio v-model="form.sex" name="gender-radios" :value="1">
                                    {{ $t('male') }}
                                </b-form-radio>
                                <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios"
                                    :value="0">{{ $t('female')
                                    }}
                                </b-form-radio>
                                <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios"
                                    :value="3">{{
                                        $t('secrecy')
                                    }}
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
    </div>
</template>

<script>
import { addCustomer, checkEmail } from '@/api/modules/customer'
import flatPickr from 'vue-flatpickr-component'
import { Mandarin } from 'flatpickr/dist/l10n/zh.js';	//引入普通话语言包

export default {
    components: {
        flatPickr,
    },
    data() {
        this.pickrConfig = {
            dateFormat: 'Y-m-d',
            locale: localStorage.getItem('posbee_lang') === 'zh-hans' ? Mandarin : ''
        }
        return {
            form: {
                username: '',
                isOpenSms: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                birthday: '',
                sex: 1,
                tags: [],
                email: ""
            },
        }
    },
    methods: {
        resetForm() {
            this.form = {
                username: '',
                isOpenSms: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                email: ""
            }
        },
        addCustomer() {
            this.$refs.addForm.validate().then(success => {
                if (success) {
                    this.CheckEmail()
                    return
                    const form = JSON.parse(JSON.stringify(this.form))
                    form.tags = form.tags.join(',')
                    addCustomer(form).then(res => {
                        this.$message.success()
                        this.$parent.visible = false
                    })
                }
            })
        },
        CheckEmail() {
            let params = {
                email: this.form.email
            }
            console.log(params, 'input');
            checkEmail(params).then(res => {
                console.log(res);
            })
        }
    },
}
</script>

<style lang="scss">@import '@core/scss/vue/libs/vue-flatpicker.scss';</style>
