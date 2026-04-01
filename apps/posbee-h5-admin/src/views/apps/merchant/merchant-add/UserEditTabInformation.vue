<template>
    <div>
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
                <!--Merchant Information-->
                <h4 class="mb-0 ml-50">{{ $t('merchantInformation') }}</h4>
            </div>
            <b-form class="mt-1">
                <b-row>
                    <!-- Field: Mobile -->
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

                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('address')" vid="address" rules="required">
                            <b-form-group :label="$t('detailAddress')" label-for="address">
                                <b-form-input id="address" v-model="form.address" readonly @click="handleFocus" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('detailAddress')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('floor')" vid="houseNum" rules="">
                            <b-form-group :label="$t('houseNumber')" label-for="houseNum">
                                <b-form-input id="houseNum" v-model="form.floor" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('placeholder.floorNumber')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!--时区-->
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

                    <!-- Field: saleCode -->
                    <b-col cols="12" md="6" lg="4">
                        <validation-provider #default="{ errors }" :name="$t('saleCode')" vid="saleCode" rules="">
                            <b-form-group :label="$t('saleCode')" label-for="saleCode">
                                <b-form-input id="saleCode" v-model="form.saleCode" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('saleCode')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <b-col cols="12" md="12" lg="12">
                        <validation-provider #default="{ errors }" vid="floor" rules="">
                            <b-form-group class="domain-group">
                                <div class="d-flex">
                                    <label>{{ $t('customizeDomain') }}</label>
                                    <div id="domain-tip-create" class="popover-icon ml-8"></div>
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
                                <b-popover target="domain-tip-create" triggers="hover" placement="top">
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
                    <!--Business Hours-->
                    <h4 class="mb-0 ml-50">{{ $t('businessHours') }}</h4>
                </div>
                <b-row class="mt-2">
                    <b-col cols="12" lg="2" md="4">
                        <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title" :options="limitTimeTypeOption" :clearable="false" />
                    </b-col>
                </b-row>
                <b-row>
                    <b-col sm="12" md="12" lg="7">
                        <DaySet ref="DaySet" v-model="daySetTimeArr" v-if="limitTmeType.type === 'day'"></DaySet>
                        <WeekSet ref="WeekSet" v-model="weekSetTimeArr" v-if="limitTmeType.type === 'week'"></WeekSet>
                    </b-col>
                </b-row>

                <b-row class="mt-2">
                    <b-col class="d-flex align-items-center">
                        <SubmitButton :text="$route.query.type == 'home' ? $t('saveAndEnterMerchant') : $t('save')" :loading="submitLoading" @click="addMerchant" />
                        <!--Reset-->
                        <b-button variant="outline-secondary ml-20" class="w-90" :block="$store.getters['app/currentBreakPoint'] === 'xs'" @click="resetForm">
                            {{ isEmployee ? $t('cancel') : $t('reset') }}
                        </b-button>
                    </b-col>
                </b-row>
            </b-form>
        </validation-observer>

        <AddressSelectModal ref="addressModal" :address.sync="form.address" @handleConfirm="handleConfirm"></AddressSelectModal>
    </div>
</template>

<script>
import AWS from 'aws-sdk';
import { get_aws_sts, get_dict } from '@/api/modules/common';
import { add_merchant, set_last_merchant, get_merchant_list } from '@/api/modules/merchant';
import state_json from '@/utils/states_titlecase.json';
import AddressSelectModal from './AddressMaps.vue';
import { BFormSelect } from 'bootstrap-vue';
import { ValidationProvider, ValidationObserver, extend } from 'vee-validate';
import DaySet from '@/components/BusinessHours/DaySet';
import WeekSet from '@/components/BusinessHours/WeekSet';
import { get_merchant_detail } from '@/api/modules/merchant';
import { businessHours } from '@/mixins/businessHours';
import { merchant_domain_check } from '@/api/modules/merchant';
import { mapGetters } from 'vuex';
import { get_function_switch } from '@/api/modules/permission';
import { common_dst_check } from '@/api/modules/common';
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
                logo: '',
                merchantName: '',
                address: '',
                contactMobile: '',
                //当前选择的时区对象
                timeZoneObj: {},
                businessTime: [],
                saleCode: '',
                state: '', // 州
                floor: '', // 楼层
                seoDomain: ''
            },
            timezoneOptions: [],
            weekDayOptions: [],
            limitTmeType: { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            stateOptions: [],
            submitLoading: false,
            domainError: {
                usable: false,
                repeat: false,
                rule: false
            }
        };
    },
    computed: {
        ...mapGetters('user', ['isEmployee']),
        showDomainError() {
            const { domainError } = this;
            return domainError.usable || domainError.repeat || domainError.rule;
        }
    },
    mounted() {
        extend('phone', {
            validate: (value) => {
                return value.length <= 10 && /^\d+$/.test(value);
            },
            message: `{_field_}${this.$t('typeError')}`
        });
        get_dict({ code: 'TIME_ZONE' }).then((res) => {
            let list = res.codeValue?.filter((item) => !['America/Asuncion', 'Pacific/Fiji'].includes(item.zone));
            this.timezoneOptions = list?.map((item) => {
                item.isDaylightSavingTime = false;
                return item;
            });
            //时区默认第一个
            this.form.timeZoneObj = this.timezoneOptions[0];
            this.commonDstCheck(this.form.timeZoneObj.zone);
        });
        get_dict({ code: 'BUSINESS_TIME' }).then((res) => {
            this.weekDayOptions = res.codeValue.map((x) => ({ value: x.value, text: x.label }));
        });
        this.stateOptions = state_json.map((x) => ({ value: x.abbreviation, text: x.name }));
    },
    methods: {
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
                state: '',
                seoDomain: ''
            };
            if (this.isEmployee) {
                this.$router.go(-1);
            }
        },
        addMerchant() {
            const rule_1 = new Promise((resolve, reject) => {
                this.$refs.addForm.validate().then((success) => {
                    if (!success) {
                        reject();
                        return;
                    }
                    resolve();
                });
            });
            const rule_2 = new Promise((resolve, reject) => {
                this.form.seoDomain = this.form.seoDomain.trim();
                if (/^(?!-)[a-z0-9-]+(?<!-)$/.test(this.form.seoDomain) || !this.form.seoDomain) {
                    this.domainError.rule = false;
                } else {
                    this.domainError.rule = true;
                }
                let params = {
                    merchantId: '',
                    seoDomain: this.form.seoDomain
                };
                merchant_domain_check(params).then((data) => {
                    this.domainError.usable = !data;
                    this.domainError.repeat = !data;
                    if (this.showDomainError) {
                        reject();
                    } else {
                        resolve();
                    }
                });
            });
            Promise.all([rule_1, rule_2]).then((_) => {
                //防止生成多个一样的店铺
                if (this.submitLoading) {
                    return;
                }
                this.submitLoading = true;
                this.debounceFun(() => {
                    const { limitTmeType } = this;
                    if (limitTmeType.type === 'day') {
                        this.$refs['DaySet'].checkFrom().then((_) => {
                            this.dayBusiness();
                        });
                    } else if (limitTmeType.type === 'week') {
                        this.$refs['WeekSet'].checkFrom().then((_) => {
                            this.weekBusiness();
                        });
                    }
                }, 300)();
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
                    // merchantId: '',
                    // reservationInterval: ''
                    type: 1,
                    updateBusinessTime: {
                        businessTimeList
                    }
                }
            };
            this.addNewMerchant(params);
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
                    // merchantId: '',
                    // reservationInterval: ''
                    type: 1,
                    updateBusinessTime: {
                        businessTimeList
                    }
                }
            };
            this.addNewMerchant(params);
        },
        //添加新的店铺
        addNewMerchant(params) {
            this.seoDomainBlurFun().then((data) => {
                if (!data) {
                    return;
                }
                if (!params.seoDomain?.trim()) {
                    params.seoDomain = params.merchantName
                        ?.toLowerCase()
                        ?.replace(/[^a-z0-9-]/g, '')
                        .replace(/-/g, '');
                }
                params.timeZoneName = params.timeZoneObj.zone;
                params.timeZone = params.timeZoneObj.value;
                params.organizationId = this.$route.query.oId;

                add_merchant(params)
                    .then((res) => {
                        const merchantId = res.id;
                        this.$message.success();
                        this.getMerchantDetailAjax(merchantId);
                        get_function_switch(merchantId).then((res) => {
                            //保存功能开关权限
                            this.$store.commit('user/SET_SWITCH_PERMISSION', res);
                        });
                        set_last_merchant({ merchantId }).then((_) => {
                            get_merchant_list().then(async (rawOrganizationList) => {
                                const list = this.filterLoginTypeOrganizations(rawOrganizationList);
                                this.$store.commit('user/UPDATE_USERINFO', { merchantId });
                                this.$store.commit('user/UPDATE_ORGANIZATION_LIST', list);
                                const org = list.find((org) => org.merchantList.some((mer) => mer.merchantId === merchantId));
                                this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', org);
                                await this.$store.dispatch('menu/getMenuList', { merchantId });
                                if (this.$route.query.type == 'home') {
                                    this.$router.replace({ name: 'home' });
                                } else {
                                    this.$router.replace({ name: 'apps-merchant-list' });
                                }
                            });
                        });
                    })
                    .finally(() => {
                        this.submitLoading = false;
                    });
            });
        },
        commonDstCheck(timeZoneName) {
            if (!timeZoneName) {
                return;
            }
            this.curTimeZone = timeZoneName;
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
        //获取新的门店详情
        async getMerchantDetailAjax(merchantId) {
            const res = await get_merchant_detail({ merchantId });
            if (res) {
                //跟新virtualMobile字段
                this.$store.commit('user/UPDATE_VIRTUALMOBILE', res.businessMobile);
                this.$store.commit('user/SET_MERCHANT_DETAIL', res);
            }
        },
        handleFocus() {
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
                    merchantId: '',
                    seoDomain: this.form.seoDomain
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

<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-flatpicker.scss';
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
    .error-msg {
        position: absolute;
        top: 50%;
        right: -54%;
    }
    .msg-label {
        color: #0695d4;
    }
}
</style>
