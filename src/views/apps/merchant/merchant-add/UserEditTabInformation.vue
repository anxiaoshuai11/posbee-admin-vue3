<template>
    <div>
        <validation-observer ref="addForm" #default="{ invalid }">
            <b-media class="mb-2" style="align-items:center">
                <template #aside>
                    <b-avatar ref="previewEl" :src="form.logo" variant="light-primary" size="90px" rounded><span
                            v-if="!form.logo" style="font-size:24px">{{ $t('logo') }}</span>
                    </b-avatar>
                </template>
                <div class="d-flex flex-wrap">
                    <b-button variant="primary" @click="$refs.refInputEl.click()">
                        <input ref="refInputEl" type="file" class="d-none" @input="inputImageRenderer">
                        <!--Upload-->
                        <span class="d-none d-sm-inline">{{ $t('upload') }}</span>
                        <feather-icon icon="EditIcon" class="d-inline d-sm-none" />
                    </b-button>
                </div>
            </b-media>

            <div class="d-flex">
                <feather-icon icon="UserIcon" size="19" />
                <!--Merchant Information-->
                <h4 class="mb-0 ml-50">{{ $t('merchantInformation') }}</h4>
            </div>
            <b-form class="mt-1" @submit.prevent="addMerchant">
                <b-row>
                    <!-- Field: Mobile -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('merName')" vid="merchantName"
                            rules="required">
                            <b-form-group :label="$t('merName')" label-for="merchantName">
                                <b-form-input id="merchantName" v-model="form.merchantName"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('merName')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <!-- Field: Mobile -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('contactMobile')" vid="contactMobile"
                            rules="required">
                            <b-form-group :label="$t('contactMobile')" label-for="contactMobile">
                                <b-form-input id="contactMobile" v-model="form.contactMobile"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('contactMobile')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!-- city -->
                    <!-- <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('city')" vid="city" rules="required">
                            <b-form-group :label="$t('city')" label-for="city">
                                <b-form-input id="city" v-model="form.city" :class="errors.length > 0 ? 'is-invalid' : null"
                                    :placeholder="$t('city')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col> -->
                    <!-- state -->
                    <!-- <b-col cols="12" md="6" lg="4">
                        <b-form-group :label="$t('state')" label-for="state">
                            <b-form-select id="state" v-model="form.state" :options="stateOptions" />
                        </b-form-group>
                    </b-col> -->
                    <!-- 邮编 -->
                    <!-- <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('zipCode')" vid="zipCode" rules="required">
                            <b-form-group :label="$t('zipCode')" label-for="zipCode">
                                <b-form-input id="zipCode" v-model="form.zipCode"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('zipCode')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col> -->

                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('address')" vid="address" rules="">
                            <b-form-group :label="$t('detailAddress')" label-for="address">
                                <b-form-input id="address" v-model="form.address" readonly @click="handleFocus"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('detailAddress')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('floor')" vid="houseNum" rules="required">
                            <b-form-group :label="$t('houseNumber')" label-for="houseNum">
                                <b-form-input id="houseNum" v-model="form.floor"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('placeholder.floorNumber')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <b-col cols="12" md="6" lg="4">
                        <!--Timezone-->
                        <b-form-group :label="$t('timezone')" label-for="timezone">
                            <b-form-select id="timezone" v-model="form.timeZone" :options="timezoneOptions" />
                        </b-form-group>
                    </b-col>

                    <!-- <b-col cols="12" md="6" lg="4">
                        <b-form-group :label="$t('tax')" label-for="tax">
                            <b-input-group append="%">
                                <b-form-input id="tax" v-model="form.tax" :placeholder="$t('tax')" />
                            </b-input-group>
                        </b-form-group>
                    </b-col> -->
                    <!-- 销售码 -->
                    <!-- <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('saleCode')" vid="saleCode">
                            <b-form-group :label="$t('saleCode')" label-for="saleCode">
                                <b-form-input id="saleCode" v-model="form.saleCode"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('saleCode')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col> -->
                </b-row>
                <!-- <b-row>
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('placeId')" vid="placeId">
                            <b-form-group :label="$t('placeId')" label-for="placeId">
                                <b-form-input id="placeId" v-model="form.placeId"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('placeId')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                </b-row> -->

                <!-- Header: Personal Info -->
                <div class="d-flex mt-1">
                    <feather-icon icon="ClockIcon" size="19" />
                    <!--Business Hours-->
                    <h4 class="mb-0 ml-50">{{ $t('businessHours') }}</h4>
                </div>
                <b-row class="mt-2">
                    <b-col cols="12" lg="2" md="4">
                        <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title"
                            :options="limitTimeTypeOption" :clearable="false" />
                    </b-col>
                </b-row>
                <b-row>
                    <b-col sm="12" md="12" lg="7">
                        <DaySet ref="DaySet" v-model="daySetTimeArr" v-if="limitTmeType.type === 'day'"></DaySet>
                        <WeekSet ref="WeekSet" v-model="weekSetTimeArr" v-if="limitTmeType.type === 'week'"></WeekSet>
                    </b-col>
                </b-row>

                <b-row class="mt-2">
                    <b-col>
                        <!--Save-->
                        <b-button type="submit" variant="primary" :disabled="invalid" class="mb-1 mb-sm-0 mr-0 mr-sm-1"
                            :v-loading="isSubmit" :block="$store.getters['app/currentBreakPoint'] === 'xs'">
                            {{ $t('save') }}
                        </b-button>
                        <!--Reset-->
                        <b-button variant="outline-secondary" :block="$store.getters['app/currentBreakPoint'] === 'xs'"
                            @click="resetForm">
                            {{ $t('reset') }}
                        </b-button>
                    </b-col>
                </b-row>
            </b-form>
        </validation-observer>

        <AddressSelectModal ref="addressModal" @handleConfirm="handleConfirm"></AddressSelectModal>
    </div>
</template>

<script>
import AWS from 'aws-sdk'
import { getAwsSts, getDict } from '@/api/modules/common'
import { addMerchant, setLastMerchant, getMerchantList } from '@/api/modules/merchant'
import state_json from '@/utils/states_titlecase.json'
import AddressSelectModal from "./AddressMaps.vue"
import { BFormSelect } from 'bootstrap-vue'
import { ValidationProvider, ValidationObserver } from 'vee-validate'

import DaySet from '@/components/BusinessHours/DaySet'
import WeekSet from '@/components/BusinessHours/WeekSet'

import flatPickr from 'vue-flatpickr-component'
import { ref } from '@vue/composition-api'

import ToastificationContent from '@core/components/toastification/ToastificationContent.vue'
import { getMerchantDetail } from '@/api/modules/merchant'
import { dateFormate } from '@/utils/time'
import { businessHours } from '@/mixins/businessHours'

export default {
    components: {
        BFormSelect,
        ValidationProvider,
        ValidationObserver,
        DaySet,
        WeekSet,
        AddressSelectModal
    },
    mixins: [businessHours],
    data() {
        this.limitTimeTypeOption = [
            //按天设置
            { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            //按周设置
            { type: 'week', title: this.$t('weeklySetting'), availableType: 2, active: false },
        ]
        return {
            form: {
                logo: '',
                merchantName: '',
                address: '',
                contactMobile: '',
                timeZone: '',
                // tax: '',
                businessTime: [],
                // saleCode: '',
                // placeId: '',
                // city: '',
                // zipCode: '',
                state: '', // 州
                floor:'' // 楼层
            },
            timezoneOptions: [],
            weekDayOptions: [],
            limitTmeType: { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            isSubmit: false,
            stateOptions: []
        }
    },
    computed: {

    },
    mounted() {
        getDict({ code: 'TIME_ZONE' }).then(res => {
            this.timezoneOptions = res.codeValue.map(x => ({ value: x.value, text: x.label }))
        })
        getDict({ code: 'BUSINESS_TIME' }).then(res => {
            this.weekDayOptions = res.codeValue.map(x => ({ value: x.value, text: x.label }))
        })
        this.stateOptions = state_json.map(x => ({ value: x.abbreviation, text: x.name }))
    },
    methods: {
        inputImageRenderer() {
            const file = this.$refs.refInputEl.files[0]
            getAwsSts().then(res => {
                AWS.config.update({
                    region: 'us-east-2',
                    credentials: new AWS.Credentials(res.accessKeyId, res.secretAccessKey, res.sessionToken),
                })
                const s3 = new AWS.S3()

                const fileSuffix = file.name.substr(file.name.lastIndexOf('.') + 1)
                const key = `${new Date().getTime()}_${Math.random().toFixed(2)}.${fileSuffix}`
                const params = {
                    Bucket: 'www.posbee.com/avatar', // 存储桶名称
                    Key: key, // 文件名，重名会覆盖
                    Body: file,
                }
                s3.upload(params, (err, data) => {
                    if (err) {
                        this.$message.error(err)
                    } else {
                        this.form.logo = data.Location
                    }
                })
            })
        },
        resetForm() {
            this.form = {
                logo: '',
                merchantName: '',
                address: '',
                contactMobile: '',
                timeZone: '',
                tax: '',
                businessTime: [],
                city: '',
                zipCode: '',
                state: ''
            }
        },
        addMerchant() {
            this.$refs.addForm.validate().then(success => {
                console.log(this.form, 'this.form-------data');
                let state = document.getElementsByClassName('region')
                console.log(state, 'state---');
                return
                if (!success) {
                    return
                }
                //防止生成多个一样的店铺
                if (this.isSubmit) {
                    return
                }
                this.isSubmit = true
                this.debounceFun(() => {
                    const { limitTmeType } = this
                    if (limitTmeType.type === 'day') {
                        this.dayBusiness()
                    } else if (limitTmeType.type === 'week') {
                        this.weekBusiness()
                    }
                }, 500)()
            })
        },
        //按天设置
        dayBusiness() {
            const { limitTmeType } = this
            let businessTimeList = this.getDayBusiness()
            let params = {
                ...this.form,
                businessTime: JSON.stringify(businessTimeList),
                updateBusinessInfoDTO: {
                    availableType: limitTmeType.availableType,
                    // merchantId: '',
                    // reservationInterval: ''
                    type: 1,
                    updateBusinessTime: {
                        businessTimeList
                    }
                }
            }
            this.addNewMerchant(params)
        },
        //按周
        weekBusiness() {
            const { limitTmeType } = this
            let businessTimeList = this.getWeekBusiness()
            let params = {
                ...this.form,
                businessTime: JSON.stringify(businessTimeList),
                updateBusinessInfoDTO: {
                    availableType: limitTmeType.availableType,
                    // merchantId: '',
                    // reservationInterval: ''
                    type: 1,
                    updateBusinessTime: {
                        businessTimeList
                    }
                }
            }
            this.addNewMerchant(params)
        },
        //添加新的店铺
        addNewMerchant(params) {
            addMerchant(params).then(res => {
                this.isSubmit = false
                const merchantId = res.id
                this.$message.success()
                this.getMerchantDetailAjax(merchantId)
                setLastMerchant({ merchantId }).then(_ => {
                    getMerchantList().then(list => {
                        this.$store.commit('user/UPDATE_USERINFO', { merchantId })
                        this.$store.commit('user/UPDATE_MERCHANT_LIST', list)
                        this.$router.replace({ name: 'apps-merchant-list' })
                    })
                })
            }).catch(err => {
                this.isSubmit = false
            })
        },
        //获取新的门店详情
        async getMerchantDetailAjax(merchantId) {
            const res = await getMerchantDetail({ merchantId })
            if (res) {
                //跟新virtualMobile字段
                this.$store.commit('user/UPDATE_VIRTUALMOBILE', res.businessMobile)
            }
        },
        handleFocus(){
            this.$refs.addressModal.visible = true
        },
        handleConfirm(val){
            console.log(val, '=====', val.adr_address);
            this.form.address = val.formatted_address
            this.form.state = val.adr_address
            
            this.$refs.addressModal.visible = false
        }
    },
    // setup() {
    //   const userDataInfo = ref({
    //     dob: null,
    //     mobile: '+6595895857',
    //     website: 'https://rowboat.com/insititious/Angelo',
    //     language: 'French',
    //     gender: 'female',
    //     contactOptions: ['Email', 'Message'],
    //     addressLine1: 'A-65, Belvedere Streets',
    //     addressLine2: '',
    //     postcode: '',
    //     city: 'New York',
    //     state: '',
    //     country: '',
    //   })

    //   const languageOptions = [
    //     'English',
    //     'Spanish',
    //     'French',
    //     'Russian',
    //     'German',
    //     'Arabic',
    //     'Sanskrit',
    //   ]

    //   const genderOptions = [
    //     { text: 'Male', value: 'male' },
    //     { text: 'Female', value: 'female' },
    //   ]

    //   const contactOptionsOptions = ['Email', 'Message', 'Phone']

    //   return {
    //     userDataInfo,
    //     languageOptions,
    //     genderOptions,
    //     contactOptionsOptions,
    //   }
    // },
}
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-flatpicker.scss';
</style>
