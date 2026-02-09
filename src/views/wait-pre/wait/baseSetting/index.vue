<template>
    <div class="base">
        <div class="default-card p-40 p-sm-32 p-xs-28">
            <!-- 人数规模设置 -->
            <LineTitle :title="$t('populationSize')"></LineTitle>
            <PcSet :peopleSet="peopleSet" v-if="screenWidth > 480"></PcSet>
            <MobileSet :peopleSet="peopleSet" v-else></MobileSet>
            <!--是否确认要删除该人数规模-->
        </div>
        <!--线上等位设置-->
        <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('onlineWaitlistSet')"></LineTitle>
            <div class="mt-2 pt-36 d-flex color333 flex-start">
                <!--在线等位功能开关-->
                <span class="mr-1">{{ $t('onlineAllelicSwitch') }}</span>
                <b-form-checkbox v-model="waitSwitch" name="check-button" v-permiss="$route.name" switch inline @change="waitSwitchChange"></b-form-checkbox>
            </div>
            <hr class="invoice-spacing my-24" />
            <span class="mr-1">{{ $t('onlineWaitlistTimeLimit') }}</span>
            <div class="mt-2 color333">
                <b-row class="mt-2">
                    <b-col>
                        <b-form-radio-group id="radio-group-1" v-model="limitTmeType" :options="limitTimeTypeOption" name="radio-options"></b-form-radio-group>
                    </b-col>
                </b-row>
                <b-row v-show="limitTmeType === 1">
                    <b-col sm="12" md="12" lg="">
                        <DaySet ref="DaySet" v-model="daySetTimeArr"></DaySet>
                    </b-col>
                </b-row>
                <b-row v-show="limitTmeType === 2">
                    <b-col sm="12" md="12" lg="">
                        <WeekSet ref="WeekSet" v-model="weekSetTimeArr"></WeekSet>
                    </b-col>
                </b-row>
            </div>

            <!--设置成功后，线上等位的排队取号页面中，客户可以在以上配置的时间段提交等位订单-->
            <div class="mt-2 font-small-2 color999">{{ $t('waitLimitRemark') }}</div>
            <!--保存-->
            <b-button class="mt-20" variant="primary" @click="saveBusinessBtn">{{ $t('save') }}</b-button>
            <hr class="invoice-spacing my-24" />
            <!-- 切换模式时需要登录-->
            <div class="mt-40 d-flex align-items-center">
                <span class="mr-12">{{ $t('modeSwitchRequireLogin') }}</span>
                <b-form-checkbox v-model="modelLoginEnable" name="wait-login" switch inline></b-form-checkbox>
            </div>
            <div class="color999 font-small-3 mt-12">{{ $t('modeSwitchNoLoginAfterDisabled') }}</div>
            <SubmitButton class="mt-12" :loading.sync="loginSettingLoading" @click="loginBeforeModeSave"></SubmitButton>
        </div>
        <!--添加等位页的选项设置-->
        <WaitConfig></WaitConfig>
    </div>
</template>

<script>
import vSelect from 'vue-select';
import DaySet from '@/components/BusinessHours/DaySet';
import WeekSet from '@/components/BusinessHours/WeekSet';
import IntervalSet from './components/IntervalSet';
import WaitConfig from './components/WaitConfig';
import PcSet from './components/pcSet';
import MobileSet from './components/MobileSet';
import { mapState } from 'vuex';
import { get_wait_base_setting, set_wait_online_open, set_wait_timer, merchant_business, get_wait_setting_party, wait_model_enable_setting } from '@/api/modules/wait';
import { businessHours } from '@/mixins/businessHours';

export default {
    components: {
        vSelect,
        DaySet,
        WeekSet,
        IntervalSet,
        WaitConfig,
        PcSet,
        MobileSet
    },
    mixins: [businessHours],
    data() {
        this.limitTimeTypeOption = [
            //不限制
            { value: 3, text: this.$t('noLimit'), availableType: 3 },
            //按天设置
            { value: 1, text: this.$t('dailySetting'), availableType: 1 },
            //按周设置
            { value: 2, text: this.$t('weeklySetting'), availableType: 2 }
        ];
        return {
            waitSwitch: false,
            limitTmeType: 3,
            peopleSet: [
                { tableName: 'small', serialName: 'A', minNum: 1, maxNum: 2 },
                { tableName: 'medium', serialName: 'B', minNum: 3, maxNum: 4 },
                { tableName: 'large', serialName: 'C', minNum: 6, maxNum: 8 }
            ],
            curIndex: 0,
            screenWidth: 0,
            loginSettingLoading: false,
            //切换模式时需要登录
            modelLoginEnable: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.getWaitSetting();
        this.getPersonSize();
    },
    methods: {
        saveBusinessBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let baseParams = {
                availableType: this.limitTmeType,
                merchantId: this.merchantDetail.merchantId,
                // reservationInterval
                type: 2
            };
            if (this.limitTmeType === 1) {
                this.$refs['DaySet']
                    .checkFrom()
                    .then((res) => {
                        this.dayBusiness(baseParams);
                    })
                    .catch((error) => {
                        console.log('按天设置校验失败', error);
                    });
            } else if (this.limitTmeType === 2) {
                this.$refs['WeekSet']
                    .checkFrom()
                    .then((res) => {
                        this.weekBusiness(baseParams);
                    })
                    .catch((error) => {
                        console.log('按周设置校验失败', error);
                    });
            } else if (this.limitTmeType === 3) {
                this.unlimitBusiness(baseParams);
            }
        },
        //不限制
        unlimitBusiness(baseParams) {
            let businessTimeList = [];
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            };
            merchant_business(params).then((res) => {
                this.$message.success();
            });
        },
        //保存按天设置
        dayBusiness(baseParams) {
            let businessTimeList = this.getDayBusiness();
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            };
            merchant_business(params).then((res) => {
                this.$message.success();
            });
        },
        //保存按周设置
        weekBusiness(baseParams) {
            let businessTimeList = this.getWeekBusiness();
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            };
            merchant_business(params).then((res) => {
                this.$message.success();
            });
        },
        //获取页面配置
        async getWaitSetting() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            get_wait_base_setting(params).then((res) => {
                if (!res) {
                    return;
                }
                const { onlineWaitlistOpen, padWaitlistOpen, dayAvailableTimeVO, weekAvailableTimeVO } = res;
                this.waitSwitch = !!onlineWaitlistOpen && !!padWaitlistOpen;
                //按天或按周
                this.limitTmeType = res.availableByType;
                //按天
                if (dayAvailableTimeVO?.length) {
                    this.setDayAvailableTimeVO(dayAvailableTimeVO);
                }

                //按周
                if (weekAvailableTimeVO.hasOwnProperty('1')) {
                    this.setWeekAvailableTimeVO(weekAvailableTimeVO);
                }
                this.modelLoginEnable = res.modelLoginEnable === 1;
            });
        },
        //在线等位开关设置
        waitSwitchChange(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            let params = {
                merchantId: this.merchantDetail.merchantId,
                status: val ? 1 : 0
            };
            set_wait_online_open(params).then(
                (res) => {
                    this.$message.success();
                },
                (err) => {
                    this.waitSwitch = !val;
                }
            );
        },
        getPersonSize() {
            this.screenWidth = document.body.clientWidth;
            get_wait_setting_party({
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                if (res?.length) {
                    this.peopleSet = res.map((item) => {
                        item.tableName = item.partyTypeName;
                        return item;
                    });
                }
            });
        },
        loginBeforeModeSave({ showSubmitLoading }) {
            showSubmitLoading(true);
            let params = {
                merchantId: this.merchantDetail.merchantId,
                modelLoginEnable: this.modelLoginEnable ? 1 : 0
            };
            wait_model_enable_setting(params)
                .then(() => {
                    this.$message.success();
                })
                .catch(() => {
                    this.modelLoginEnable = !this.modelLoginEnable;
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        }
    }
};
</script>

<style lang="scss" scoped>
.base {
    width: 100%;
}
.border-b {
    border-bottom: 1px solid #d6d5d5;
}
</style>
