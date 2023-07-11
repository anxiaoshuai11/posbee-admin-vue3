<template>
    <b-card>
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
                <h4 class="mb-0 ml-50">{{ $t('merchantInformation') }}</h4>
            </div>
            <b-form class="mt-1" @submit.prevent="submitFun">
                <b-row>
                    <!-- Field: Mobile -->
                    <b-col cols="12" md="6" lg="4">
                        <!--Merchant Name-->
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
                    <b-col cols="12" md="6" lg="4"><validation-provider #default="{ errors }" :name="$t('contactMobile')"
                            vid="contactMobile" rules="required">
                            <b-form-group :label="$t('contactMobile')" label-for="contactMobile">
                                <b-form-input id="contactMobile" v-model="form.contactMobile"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('contactMobile')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group></validation-provider>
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

                    <b-col cols="12" md="6" lg="4"><validation-provider #default="{ errors }" :name="$t('address')"
                            vid="address" rules="required">
                            <b-form-group :label="$t('detailAddress')" label-for="address">
                                <b-form-input id="address" v-model="form.address" readonly @click="handleFocus"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('detailAddress')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <b-col cols="12" md="6" lg="4"><validation-provider #default="{ errors }" :name="$t('floor')"
                            vid="floor" rules="required">
                            <b-form-group :label="$t('houseNumber')" label-for="floor">
                                <b-form-input id="floor" v-model="form.floor"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('placeholder.floorNumber')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <b-col cols="12" md="6" lg="4">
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
                    <!-- <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('placeId')" vid="placeId">
                            <b-form-group :label="$t('placeId')" label-for="placeId">
                                <b-form-input id="placeId" v-model="form.placeId"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('placeId')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col> -->
                </b-row>

                <!-- Header: Personal Info -->
                <div class="d-flex mt-1">
                    <feather-icon icon="ClockIcon" size="19" />
                    <h4 class="mb-0 ml-50">
                        {{ $t('businessHours') }}
                    </h4>
                </div>
                <b-row class="mt-2">
                    <b-col cols="12" lg="2" md="4">
                        <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title"
                            :options="limitTimeTypeOption" :clearable="false" />
                    </b-col>
                </b-row>
                <b-row>
                    <b-col sm="12" md="12" lg="">
                        <DaySet ref="DaySet" v-model="daySetTimeArr" v-if="limitTmeType.type === 'day'"></DaySet>
                        <WeekSet ref="WeekSet" v-model="weekSetTimeArr" v-if="limitTmeType.type === 'week'"></WeekSet>
                    </b-col>
                </b-row>
                <!--高级设置-->
                <div class="d-flex align-items-center mt-2" @click="moreSettingsFun">
                    <feather-icon class="more-settings" icon="SettingsIcon" size="19" />
                    <!--More Settings-->
                    <h4 class="mb-0 ml-50 more-settings">{{ $t('moreSettings') }}</h4>
                    <feather-icon class="more-settings" :icon="settingsIconChange" size="19" />
                </div>
                <b-row v-show="settingVisible">
                    <b-col cols="12" lg="6" md="8" sm="14" class="mt-1">
                        <b-form-group :label="$t('birthdayContent')" label-for="birthdayContent">
                            <b-input-group>
                                <b-form-input v-model="birContent" :placeholder="$t('birthdayContent')" />
                                <!--Save-->
                                <b-input-group-append>
                                    <b-button variant="primary" @click="saveBirContentBtn" :disabled="!birContent">
                                        {{ $t('save') }}
                                    </b-button>
                                </b-input-group-append>
                            </b-input-group>
                        </b-form-group>
                    </b-col>
                </b-row>
                <b-row v-show="settingVisible">
                    <b-col cols="12" lg="6" md="8" sm="14">
                        <b-form-group :label="$t('birthdayContentPush')" label-for="openPush">
                            <b-form-checkbox v-model="openPush" name="check-button" @change="openPushChangeFun" switch>
                            </b-form-checkbox>
                        </b-form-group>
                    </b-col>
                </b-row>

                <b-row class="mt-2">
                    <b-col>
                        <!--Save-->
                        <b-button type="submit" variant="primary" :disabled="invalid" class="mb-1 mb-sm-0 mr-0 mr-sm-1"
                            :block="$store.getters['app/currentBreakPoint'] === 'xs'">
                            {{ $t('save') }}
                        </b-button>
                        <b-button variant="outline-secondary" :block="$store.getters['app/currentBreakPoint'] === 'xs'"
                            @click="getMerchantDetail">
                            {{ $t('reset') }}
                        </b-button>
                    </b-col>
                </b-row>
            </b-form>
        </validation-observer>

        <AddressSelectModal ref="addressModal" @handleConfirm="handleConfirm"></AddressSelectModal>
    </b-card>
</template>

<script>
import AWS from 'aws-sdk'
import { getAwsSts, getDict } from '@/api/modules/common'
import { getMerchantDetail, updateMerchant, getMerchantList } from '@/api/modules/merchant'
import { required, email } from '@validations'
import DaySet from '@/components/BusinessHours/DaySet'
import WeekSet from '@/components/BusinessHours/WeekSet'
import state_json from '@/utils/states_titlecase.json'
import AddressSelectModal from "../merchant-add/AddressMaps.vue"
import {
    // BRow,
    // BCol,
    // BForm,
    // BFormGroup,
    // BFormTimepicker,
    // BInputGroupAppend,
    // BFormInput,
    // BListGroup,
    // BAvatar,
    // BInputGroup,
    // BFormTags,
    // BFormRadio,
    // BListGroupItem,
    // BFormRadioGroup,
    // BCard,
    // BMedia,
    // BFormCheckboxGroup,
     BFormSelect,
    // BButton,
    // BFormCheckbox
} from 'bootstrap-vue'
import { ValidationProvider, ValidationObserver } from 'vee-validate'
// import { required, email } from '@validations'

import flatPickr from 'vue-flatpickr-component'
import { ref } from '@vue/composition-api'
import vSelect from 'vue-select'
import { mapState, mapActions } from 'vuex'
import { dateFormate } from '@/utils/time'
import { businessHours } from '@/mixins/businessHours'

export default {
    components: {
        // BRow,
        // BInputGroupAppend,
        // BAvatar,
        // BInputGroup,
        // BCard,
        BFormSelect,
        // BListGroup,
        // BListGroupItem,
        // BCol,
        // BForm,
        // BFormTags,
        // BFormGroup,
        // BFormTimepicker,
        // BMedia,
        // flatPickr,
        // BFormRadio,
        // BFormInput,
        // vSelect,
        // BFormRadioGroup,
        // BFormCheckboxGroup,
        ValidationProvider,
        ValidationObserver,
        // BButton,
        // BFormCheckbox,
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
                address: '',
                businessTime: [],
                contactMobile: '',
                logo: '',
                merchantId: '',
                merchantName: '',
                // tax: '',
                timeZone: '',
                // placeId: '',
                // city: '',
                // zipCode: '',
                state: '',
                floor:''
            },
            //生日的短信文案
            birContent: '',
            //是否开启生日短信的推送
            openPush: 0,
            timezoneOptions: [],
            weekDayOptions: [],
            //是否跟多设置
            settingVisible: false,
            limitTmeType: { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            stateOptions: []
        }
    },
    computed: {
        ...mapState('merchant', ['birthdayContent']),
        ...mapState('user', ['visitToken', 'userInfo']),
        settingsIconChange() {
            return this.settingVisible ? 'ChevronDownIcon' : 'ChevronUpIcon'
        },
    },
    mounted() {
        this.getMerchantDetail()

        getDict({ code: 'TIME_ZONE' }).then(res => {
            this.timezoneOptions = res.codeValue.map(x => ({ value: x.value, text: x.label }))
        })
        getDict({ code: 'BUSINESS_TIME' }).then(res => {
            this.weekDayOptions = res.codeValue.map(x => ({ value: x.value, text: x.label }))
        })
        this.stateOptions = state_json.map(x => ({ value: x.abbreviation, text: x.name }))
    },
    methods: {
        ...mapActions('merchant', ['getBirthdayContent', 'updateBirthdayContent']),
        getMerchantDetail() {
            getMerchantDetail({ merchantId: this.$router.currentRoute.params.id }).then(res => {
                this.form = {
                    address: res.address,
                    businessTime: res.businessTime ? JSON.parse(res.businessTime) : [],
                    contactMobile: res.concatMobile || '',
                    logo: res.logo || '',
                    merchantId: this.$router.currentRoute.params.id,
                    merchantName: res.merchantName || '',
                    // tax: res.tax || '',
                    timeZone: res.timeZone || '',
                    // placeId: res.placeId || '',
                    // city: res.city || '',
                    // zipCode: res.zipCode || '',
                    state: res.state || ''
                }
                this.limitTmeType = this.limitTimeTypeOption.find(item => item.availableType === res.businessTimeType)
                if (JSON.parse(res.businessTime)?.length) {
                    this.setDayAvailableTimeVO(JSON.parse(res.businessTime))
                }
                if (res.businessTimeList.hasOwnProperty('1')) {
                    this.setWeekAvailableTimeVO(res.businessTimeList)
                }
            })
        },
        removeItem(idx) {
            this.form.businessTime.splice(idx, 1)
        },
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
        handleFocus() {
            this.$refs.addressModal.visible = true
        },
        handleConfirm(val) {
            this.form.address = val.formatted_address
            let obj = val.address_components.find(e => e.types[0] == "administrative_area_level_1")
            if(obj != undefined){
                this.form.state = obj.short_name
            }
            this.$refs.addressModal.visible = false
        },
        submitFun() {
            this.$refs.addForm.validate().then(success => {
                if (!success) {
                    return
                }
                const { limitTmeType } = this
                if (limitTmeType.type === 'day') {
                    this.dayBusiness()
                } else if (limitTmeType.type === 'week') {
                    this.weekBusiness()
                }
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
                    merchantId: this.userInfo.merchantId,
                    // reservationInterval: ''
                    type: 1,
                    updateBusinessTime: {
                        businessTimeList
                    }
                }
            }
            this.updateCurMerchant(params)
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
                    merchantId: this.userInfo.merchantId,
                    // reservationInterval: ''
                    type: 1,
                    updateBusinessTime: {
                        businessTimeList
                    }
                }
            }
            this.updateCurMerchant(params)
        },
        updateCurMerchant(params) {
            updateMerchant(params).then(res => {
                this.$message.success()
                //静默登录不需要回到列表页面
                if (this.visitToken) {
                    this.$router.go(-1)
                } else {
                    //非静默登录
                    getMerchantList().then(list => {
                        this.$store.commit('user/UPDATE_MERCHANT_LIST', list)
                        this.$router.replace({ name: 'apps-merchant-list' })
                    })
                }
            })
        },
        //更多设置
        moreSettingsFun() {
            //如果是关闭，则不调用接口
            if (this.settingVisible) {
                this.settingVisible = false
                return
            }
            let merchantId = this.$router.currentRoute.params.id
            this.getBirthdayContent(merchantId).then((res) => {
                this.birContent = res.content
                //0->关闭 1->开启
                this.openPush = res.openPush === 1
                this.settingVisible = !this.settingVisible
            })
        },
        //保存生日短信的内容
        saveBirContentBtn() {
            let params = {
                content: this.birContent,
                merchantId: this.$router.currentRoute.params.id
            }
            this.updateBirthdayContent(params).then(() => {
                this.$message.success()
            })
        },
        //是否开启生日消息的推送
        openPushChangeFun() {
            let params = {
                merchantId: this.$router.currentRoute.params.id,
                //0->关闭 1->开启
                openPush: this.openPush ? 1 : 0
            }
            this.updateBirthdayContent(params).then(() => {
                this.$message.success()
            })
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

.more-settings {
    cursor: pointer;
}
</style>
