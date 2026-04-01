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
                            <b-form-group label-for="timezone">
                                <template #label>
                                    <span>{{ $t('timezone') }}</span>
                                    <span v-if="form.timeZoneObj.value" class="mr-8">
                                        <span class="mr-8">(UTC{{ utcShow(form.timeZoneObj.value) }})</span>
                                        <img v-show="form.timeZoneObj.isDaylightSavingTime" width="14" height="14" src="../../../../assets/image/common/icon_daylight_saving_time.png" alt="" />
                                    </span>
                                </template>
                                <v-select id="timezone" v-model="form.timeZoneObj" label="label" :clearable="false" :options="timezoneOptions" @input="commonDstCheck(form.timeZoneObj.zone)" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!-- Field: merchantID -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('merID')" vid="merchantId" rules="required">
                            <b-form-group :label="$t('merID')" label-for="address">
                                <b-form-input id="merchantId" v-model="form.mid" readonly :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('merID')" />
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
                        <b-button :disabled="loading" type="submit" variant="primary" class="mb-1 mb-sm-0 mr-0 mr-sm-1" :block="$store.getters['app/currentBreakPoint'] === 'xs'">
                            <b-spinner v-show="loading" class="mr-12" small />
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
import { get_aws_sts, get_dict } from '@/api/modules/common';
import { get_merchant_detail, update_merchant, get_merchant_list } from '@/api/modules/merchant';
import { required, email } from '@validations';
import DaySet from '@/components/NewBusinessHours/DaySet';
import WeekSet from '@/components/NewBusinessHours/WeekSet';
import state_json from '@/utils/states_titlecase.json';
import AddressSelectModal from '../merchant-add/AddressMaps.vue';
import { BFormSelect } from 'bootstrap-vue';
import { ValidationProvider, ValidationObserver, extend } from 'vee-validate';
import { merchant_domain_check } from '@/api/modules/merchant';

import { mapState, mapActions } from 'vuex';
import { businessHours } from '@/mixins/businessHours';
import { common_dst_check } from '@/api/modules/common';
import axios from 'axios';
import { merchantLoginType } from '@/mixins/merchantLoginType';

export default {
    components: {
        BFormSelect,
        ValidationProvider,
        ValidationObserver,
        DaySet,
        WeekSet,
        AddressSelectModal
    },
    mixins: [businessHours, merchantLoginType],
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
                //当前选择的时区对象
                timeZoneObj: {},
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
            },
            loading: false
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
        get_dict({ code: 'BUSINESS_TIME' }).then((res) => {
            this.weekDayOptions = res.codeValue.map((x) => ({ value: x.value, text: x.label }));
        });
        get_dict({ code: 'TIME_ZONE' }).then((res) => {
            let list = res.codeValue?.filter((item) => !['America/Asuncion', 'Pacific/Fiji'].includes(item.zone));
            this.timezoneOptions = list?.map((item) => {
                item.isDaylightSavingTime = false;
                return item;
            });
            this.getMerchantDetail();
        });
        this.stateOptions = state_json.map((x) => ({ value: x.abbreviation, text: x.name }));
    },
    methods: {
        ...mapActions('merchant', ['getBirthdayContent', 'updateBirthdayContent']),
        getMerchantDetail() {
            get_merchant_detail({ merchantId: this.$router.currentRoute.params.id }).then((res) => {
                let obj = this.timezoneOptions.find((item) => item.zone === res.timeZoneName);
                //如果timeZoneName没有值则默认字典第一个
                if (!obj) {
                    obj = this.timezoneOptions[0];
                }
                this.curTimeZone = obj.zone;
                this.commonDstCheck(obj.zone);
                this.form = {
                    address: res.address,
                    businessTime: this.isJSON(res.businessTime) ? JSON.parse(res.businessTime) : [],
                    contactMobile: res.concatMobile || '',
                    logo: res.logo || '',
                    merchantId: this.$router.currentRoute.params.id,
                    merchantName: res.merchantName || '',
                    timeZoneObj: obj,
                    floor: res.floor || '',
                    state: res.state || '',
                    announcement: res.announcement || '',
                    mid: res.mid,
                    seoDomain: res.seoDomain
                };

                if (res.businessTimeType) this.limitTmeType = this.limitTimeTypeOption.find((item) => item.availableType === res.businessTimeType);
                if (res.businessTimeType == 1 && this.form.businessTime.length) {
                    this.setDayAvailableTimeVO(JSON.parse(res.businessTime));
                }
                if (res.businessTimeType == 2 && res.businessTimeList.hasOwnProperty('1')) {
                    this.setWeekAvailableTimeVO(res.businessTimeList);
                }
            });
        },
        //判断是否在夏令时
        commonDstCheck(timeZoneName) {
            if (!timeZoneName) {
                return;
            }
            let params = {
                timestamp: Date.now(),
                timeZoneName
            };
            common_dst_check(params).then((res) => {
                this.timezoneOptions.map((item) => {
                    if (item.zone === timeZoneName) {
                        item.isDaylightSavingTime = res;
                    }
                });
                if (this.form.timeZoneObj?.zone === timeZoneName) {
                    this.form.timeZoneObj.isDaylightSavingTime = res;
                }
            });
        },
        isJSON(str) {
            return typeof str == 'string';
        },
        removeItem(idx) {
            this.form.businessTime.splice(idx, 1);
        },
        inputImageRenderer() {
            const file = this.$refs.refInputEl.files[0];
            get_aws_sts().then((res) => {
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
            this.form = { ...this.form, ...val };
            this.$refs.addressModal.visible = false;
            if (!val?.timeZoneId) {
                return;
            }
            let obj = this.timezoneOptions.find((item) => item.zone === val.timeZoneId);
            this.form.timeZoneObj = obj ? obj : this.timezoneOptions[0];
            this.commonDstCheck(this.form.timeZoneObj.zone);
        },
        submitFun() {
            this.$refs.addForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                if (this.loading) {
                    return;
                }
                this.loading = true;
                this.seoDomainBlurFun()
                    .then((data) => {
                        if (!data) {
                            return;
                        }
                        if (this.form.timeZoneObj?.zone) {
                            this.curTimeZone = this.form.timeZoneObj.zone;
                        }

                        if (this.limitTmeType.type === 'day') {
                            this.$refs['DaySet']
                                .checkFrom()
                                .then((_) => {
                                    this.dayBusiness();
                                })
                                .catch(() => {
                                    this.loading = false;
                                });
                        } else if (this.limitTmeType.type === 'week') {
                            this.$refs['WeekSet']
                                .checkFrom()
                                .then((_) => {
                                    this.weekBusiness();
                                })
                                .catch(() => {
                                    this.loading = false;
                                });
                        }
                    })
                    .catch(() => {
                        this.loading = false;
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
        async updateCurMerchant(params) {
            params.timeZone = params.timeZoneObj.value;
            params.timeZoneName = params.timeZoneObj.zone;
            // 为处理存量数据 没有经纬度 但想要这个数据 又不想打开地图 只能走接口获取了
            if (!params.longitude && !params.latitude && params.address) {
                // 地址转经纬度
                try {
                    const apiKey = 'AIzaSyDUeQ5qx5kojkQaHv6TtBV3fPwzEc98tro';
                    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(params.address)}&key=${apiKey}`;
                    const response = await axios.get(url, { timeout: 5000 });
                    if (response.data?.results[0]?.geometry?.location) {
                        const location = response.data.results[0].geometry.location;
                        // 经纬度解析 获取详细信息
                        const getOther = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.lat},${location.lng}&key=${apiKey}`;
                        const res = await axios.get(getOther, { timeout: 5000 });
                        const results = res.data.results;
                        var city, state, zipCode;
                        // 解析地址组件
                        for (var i = 0; i < results[0].address_components.length; i++) {
                            var component = results[0].address_components[i];
                            // 获取城市
                            if (component.types.indexOf('locality') !== -1) {
                                city = component.long_name;
                            }
                            // 获取州
                            if (component.types.indexOf('administrative_area_level_1') !== -1) {
                                state = component.short_name;
                            }
                            // 获取邮政编码
                            if (component.types.indexOf('postal_code') !== -1) {
                                zipCode = component.long_name;
                            }
                        }
                        params = { ...params, city, state, zipCode, longitude: location.lng, latitude: location.lat };
                    }
                } catch (err) {
                    this.$message.error(this.$t('getLatLongError'));
                }
            }
            update_merchant(params)
                .then(async () => {
                    //静默登录不需要回到列表页面
                    if (!this.visitToken) {
                        const rawOrganizationList = await get_merchant_list();
                        const list = this.filterLoginTypeOrganizations(rawOrganizationList);
                        this.$store.commit('user/UPDATE_ORGANIZATION_LIST', list);
                    }
                    //非静默登录
                    const detail = await get_merchant_detail({ merchantId: this.merchantDetail.merchantId });
                    if (detail) {
                        this.$store.commit('user/SET_MERCHANT_DETAIL', detail);
                    }
                    this.$message.success();
                    this.loading = false;
                    this.$router.go(-1);
                })
                .finally(() => {
                    this.loading = false;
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
        },
        utcShow(val) {
            return Number(val) > 0 ? `+${val}` : val;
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
