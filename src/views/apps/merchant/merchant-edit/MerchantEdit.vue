<template>
    <b-card>
        <validation-observer ref="addForm" #default="{ invalid }">
            <b-media class="mb-2" style="align-items: center">
                <template #aside>
                    <b-avatar ref="previewEl" :src="form.logo" variant="light-primary" size="90px" rounded>
                        <span v-if="!form.logo" style="font-size: 24px">{{ $t('logo') }}</span>
                    </b-avatar>
                </template>
                <div class="d-flex flex-wrap">
                    <b-button variant="primary" @click="$refs.refInputEl.click()">
                        <input ref="refInputEl" type="file" class="d-none" @input="inputImageRenderer" />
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
                    <!-- Field: merchantName -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('merName')" vid="merchantName" rules="required">
                            <b-form-group :label="$t('merName')" label-for="merchantName">
                                <b-form-input id="merchantName" v-model="form.merchantName" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('merName')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <!-- Field: Mobile -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('contactMobile')" vid="contactMobile" rules="required|phone">
                            <b-form-group :label="$t('contactMobile')" label-for="contactMobile">
                                <b-form-input id="contactMobile" v-model="form.contactMobile" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('contactMobile')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!-- Field: address -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('address')" vid="address" rules="required">
                            <b-form-group :label="$t('detailAddress')" label-for="address">
                                <b-form-input id="address" v-model="form.address" readonly @click="handleFocus" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('detailAddress')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!-- Field: floor -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('floor')" vid="floor" rules="">
                            <b-form-group :label="$t('houseNumber')" label-for="floor">
                                <b-form-input id="floor" v-model="form.floor" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('placeholder.floorNumber')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('timezone')" vid="timezone" rules="required">
                            <b-form-group :label="$t('timezone')" label-for="timezone">
                                <b-form-select id="timezone" v-model="form.timeZone" :options="timezoneOptions" aria-required="true" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <!-- Field: merchantID -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('merID')" vid="address" rules="required">
                            <b-form-group :label="$t('merID')" label-for="address">
                                <b-form-input id="address" v-model="form.mid" readonly :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('merID')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <b-col cols="12" md="12" lg="12" ref="domainRef">
                        <validation-provider #default="{ errors }" vid="floor">
                            <b-form-group class="domain-group">
                                <div class="d-flex">
                                    <label>{{ $t('customizeDomain') }}</label>
                                    <div id="domain-tip-edit" class="popover-icon ml-8"></div>
                                </div>
                                <div class="d-flex align-items-center">
                                    <b-form-input
                                        class="w-280"
                                        v-model="form.seoDomain"
                                        maxlength="30"
                                        @blur="seoDomainBlurFun"
                                        :class="errors.length > 0 ? 'is-invalid' : null"
                                        :placeholder="$t('customizeDomain')"
                                    />
                                    <span class="ml-8">.fronteats.com</span>
                                    <div class="ml-12">
                                        <div class="d-flex" v-if="domainError.usable">
                                            <span class="msg-label mr-8">{{ $t('checkAvailability') }}</span>
                                            <div class="d-flex align-items-center">
                                                <feather-icon icon="CheckCircleIcon" size="14" class="text-success" />
                                                <span class="text-success">{{ $t('domainAvailable') }}</span>
                                            </div>
                                        </div>
                                        <div class="d-flex" v-if="domainError.repeat">
                                            <span class="msg-label mr-8">{{ $t('checkAvailability') }}</span>
                                            <div class="d-flex align-items-center">
                                                <feather-icon icon="XCircleIcon" size="14" class="text-danger" />
                                                <span class="text-danger">{{ $t('duplicateDomain') }}</span>
                                            </div>
                                        </div>
                                        <div class="d-flex" v-if="domainError.rule">
                                            <span class="msg-label mr-8">{{ $t('checkAvailability') }}</span>
                                            <div class="d-flex align-items-center">
                                                <feather-icon icon="XCircleIcon" size="14" class="text-danger" />
                                                <span class="text-danger">{{ $t('outOrderInput') }}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <b-popover target="domain-tip-edit" triggers="hover" placement="top">
                                    <div>{{ $t('inputSpecification') }}：</div>
                                    <div>{{ $t('inputSpecificationTipOne') }}</div>
                                    <div>{{ $t('inputSpecificationTipTwo') }}</div>
                                </b-popover>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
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
                        <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title" :options="limitTimeTypeOption" :clearable="false" />
                    </b-col>
                </b-row>
                <b-row>
                    <b-col sm="12" md="12" lg="">
                        <DaySet ref="DaySet" v-model="daySetTimeArr" v-if="limitTmeType.type === 'day'"></DaySet>
                        <WeekSet ref="WeekSet" v-model="weekSetTimeArr" v-if="limitTmeType.type === 'week'"></WeekSet>
                    </b-col>
                </b-row>
                <!-- 门店公告 -->
                <div class="d-flex mt-1">
                    <feather-icon icon="Volume1Icon" size="22" />
                    <h4 class="mb-0 ml-50">
                        {{ $t('storeAnnouncement') }}
                    </h4>
                </div>
                <b-row>
                    <b-col sm="12" md="12" lg="">
                        <el-input type="textarea" class="mt-2" v-model="form.announcement" maxlength="1000" :rows="5" :placeholder="$t('storeAnnouncement')" show-word-limit></el-input>
                    </b-col>
                </b-row>

                <b-row class="mt-2">
                    <b-col>
                        <!--Save-->
                        <b-button type="submit" variant="primary" class="mb-1 mb-sm-0 mr-0 mr-sm-1" :block="$store.getters['app/currentBreakPoint'] === 'xs'">
                            {{ $t('save') }}
                        </b-button>
                        <b-button variant="outline-secondary" :block="$store.getters['app/currentBreakPoint'] === 'xs'" @click="getMerchantDetail">
                            {{ $t('reset') }}
                        </b-button>
                    </b-col>
                </b-row>
            </b-form>
        </validation-observer>

        <AddressSelectModal ref="addressModal" :address.sync="merchantAddress" @handleConfirm="handleConfirm"></AddressSelectModal>
    </b-card>
</template>

<script>
import AWS from 'aws-sdk';
import { getAwsSts, getDict } from '@/api/modules/common';
import { getMerchantDetail, updateMerchant, getMerchantList } from '@/api/modules/merchant';
import { required, email } from '@validations';
import DaySet from '@/components/BusinessHours/DaySet';
import WeekSet from '@/components/BusinessHours/WeekSet';
import state_json from '@/utils/states_titlecase.json';
import AddressSelectModal from '../merchant-add/AddressMaps.vue';
import { BFormSelect } from 'bootstrap-vue';
import { ValidationProvider, ValidationObserver, extend } from 'vee-validate';
import { merchant_domain_check } from '@/api/modules/merchant';

import flatPickr from 'vue-flatpickr-component';
import { ref } from '@vue/composition-api';
import vSelect from 'vue-select';
import { mapState, mapActions } from 'vuex';
import { dateFormate } from '@/utils/time';
import { businessHours } from '@/mixins/businessHours';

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
            { type: 'week', title: this.$t('weeklySetting'), availableType: 2, active: false }
        ];
        return {
            form: {
                address: '',
                businessTime: [],
                contactMobile: '',
                logo: '',
                merchantId: '',
                merchantName: '',
                timeZone: '',
                state: '',
                floor: '',
                saleCode: '',
                mid: '',
                seoDomain: ''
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
            stateOptions: [],
            merchantAddress: '',
            domainError: {
                usable: false,
                repeat: false,
                rule: false
            }
        };
    },
    computed: {
        ...mapState('merchant', ['birthdayContent']),
        ...mapState('user', ['visitToken', 'userInfo', 'merchantDetail'])
    },
    mounted() {
        extend('phone', {
            validate: (value) => {
                return value.length <= 10 && /^\d+$/.test(value);
            },
            message: `{_field_}${this.$t('typeError')}`
        });
        this.getMerchantDetail();
        getDict({ code: 'TIME_ZONE' }).then((res) => {
            this.timezoneOptions = res.codeValue.map((x) => ({ value: x.value, text: x.label }));
        });
        getDict({ code: 'BUSINESS_TIME' }).then((res) => {
            this.weekDayOptions = res.codeValue.map((x) => ({ value: x.value, text: x.label }));
        });
        this.stateOptions = state_json.map((x) => ({ value: x.abbreviation, text: x.name }));
    },
    methods: {
        ...mapActions('merchant', ['getBirthdayContent', 'updateBirthdayContent']),
        getMerchantDetail() {
            getMerchantDetail({ merchantId: this.$router.currentRoute.params.id }).then((res) => {
                this.form = {
                    address: res.address,
                    businessTime: this.isJSON(res.businessTime) ? JSON.parse(res.businessTime) : [],
                    contactMobile: res.concatMobile || '',
                    logo: res.logo || '',
                    merchantId: this.$router.currentRoute.params.id,
                    merchantName: res.merchantName || '',
                    timeZone: res.timeZone || '',
                    floor: res.floor || '',
                    state: res.state || '',
                    announcement: res.announcement || '',
                    mid: res.mid,
                    seoDomain: res.seoDomain
                };
                this.curTimeZone = Number(res.timeZone);
                if (res.businessTimeType) this.limitTmeType = this.limitTimeTypeOption.find((item) => item.availableType === res.businessTimeType);
                if (res.businessTimeType == 1 && this.form.businessTime.length) {
                    this.setDayAvailableTimeVO(JSON.parse(res.businessTime));
                }
                if (res.businessTimeType == 2 && res.businessTimeList.hasOwnProperty('1')) {
                    this.setWeekAvailableTimeVO(res.businessTimeList);
                }
            });
        },
        isJSON(str) {
            if (typeof str == 'string') {
                try {
                    var obj = JSON.parse(str);
                    return true;
                } catch (e) {
                    return false;
                }
            }
        },
        removeItem(idx) {
            this.form.businessTime.splice(idx, 1);
        },
        inputImageRenderer() {
            const file = this.$refs.refInputEl.files[0];
            getAwsSts().then((res) => {
                AWS.config.update({
                    region: 'us-east-2',
                    credentials: new AWS.Credentials(res.accessKeyId, res.secretAccessKey, res.sessionToken)
                });
                const s3 = new AWS.S3();

                const fileSuffix = file.name.substr(file.name.lastIndexOf('.') + 1);
                const key = `${new Date().getTime()}_${Math.random().toFixed(2)}.${fileSuffix}`;
                const params = {
                    Bucket: 'www.posbee.com/avatar', // 存储桶名称
                    Key: key, // 文件名，重名会覆盖
                    Body: file
                };
                s3.upload(params, (err, data) => {
                    if (err) {
                        this.$message.error(err);
                    } else {
                        this.form.logo = data.Location;
                    }
                });
            });
        },
        handleFocus() {
            this.merchantAddress = this.form.address;
            this.$refs.addressModal.visible = true;
        },
        handleConfirm(val) {
            this.form.address = val.formatted_address ? val.formatted_address : val;
            let obj = val.address_components ? val.address_components.find((e) => e.types[0] == 'administrative_area_level_1') : undefined;
            if (obj != undefined) {
                this.form.state = obj.short_name;
            }
            this.$refs.addressModal.visible = false;
        },
        submitFun() {
            this.$refs.addForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                this.seoDomainBlurFun().then((data) => {
                    if (!data) {
                        return;
                    }
                    const { limitTmeType } = this;
                    this.curTimeZone = Number(this.form.timeZone);
                    if (limitTmeType.type === 'day') {
                        this.$refs['DaySet'].checkFrom().then((_) => {
                            this.dayBusiness();
                        });
                    } else if (limitTmeType.type === 'week') {
                        this.$refs['WeekSet'].checkFrom().then((_) => {
                            this.weekBusiness();
                        });
                    }
                });
            });
        },
        //按天设置
        dayBusiness() {
            const { limitTmeType } = this;
            let businessTimeList = this.getDayBusiness();
            let params = {
                ...this.form,
                businessTime: JSON.stringify(businessTimeList),
                updateBusinessInfoDTO: {
                    availableType: limitTmeType.availableType,
                    merchantId: this.$router.currentRoute.params.id,
                    type: 1,
                    updateBusinessTime: {
                        businessTimeList
                    }
                }
            };
            this.updateCurMerchant(params);
        },
        //按周
        weekBusiness() {
            const { limitTmeType } = this;
            let businessTimeList = this.getWeekBusiness();
            let params = {
                ...this.form,
                businessTime: JSON.stringify(businessTimeList),
                updateBusinessInfoDTO: {
                    availableType: limitTmeType.availableType,
                    merchantId: this.$router.currentRoute.params.id,
                    // reservationInterval: ''
                    type: 1,
                    updateBusinessTime: {
                        businessTimeList
                    }
                }
            };
            this.updateCurMerchant(params);
        },
        updateCurMerchant(params) {
            updateMerchant(params).then(async (res) => {
                if (params.updateBusinessInfoDTO.merchantId == this.merchantDetail?.merchantId) {
                    this.$store.commit('user/UPDATE_TIMEZONE', Number(params.timeZone));
                }
                this.$message.success();
                //静默登录不需要回到列表页面
                if (this.visitToken) {
                    this.$router.go(-1);
                } else {
                    //非静默登录
                    const detail = await getMerchantDetail({ merchantId: this.$router.currentRoute.params.id });
                    if (detail) {
                        this.$store.commit('user/SET_MERCHANT_DETAIL', detail);
                    }
                    getMerchantList().then((list) => {
                        this.$store.commit('user/UPDATE_MERCHANT_LIST', list);
                        this.$router.replace({ name: 'apps-merchant-list' });
                    });
                }
            });
        },
        //校验域名
        seoDomainBlurFun() {
            return new Promise((resolve, reject) => {
                this.domainError.usable = false;
                this.domainError.repeat = false;
                this.domainError.rule = false;
                if (!this.form.seoDomain?.trim()) {
                    resolve(true);
                    return;
                }
                if (/^(?!-)[a-z0-9-]+(?<!-)$/.test(this.form.seoDomain)) {
                    this.domainError.rule = false;
                } else {
                    this.domainError.rule = true;
                    return;
                }

                let params = {
                    merchantId: this.form.merchantId,
                    seoDomain: this.form.seoDomain.trim()
                };
                merchant_domain_check(params)
                    .then((data) => {
                        this.domainError.usable = data;
                        this.domainError.repeat = !data;
                        if (data) {
                            resolve(data);
                        } else {
                            reject();
                        }
                    })
                    .catch((_) => {
                        reject();
                    });
            });
        }
    }
};
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-flatpicker.scss';

.more-settings {
    cursor: pointer;
}
.popover-icon {
    width: 1.1rem;
    height: 1.1rem;
    background-size: 1rem 1rem;
    img {
        width: 1rem;
        height: 1rem;
    }
}
.domain-group {
    position: relative;
    .msg-label {
        color: #0695d4;
    }
}
</style>
