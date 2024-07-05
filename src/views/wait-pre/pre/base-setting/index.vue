<template>
    <div class="default-card mt-12 p-40 p-xs-28">
        <!--预约基础设置-->
        <BaseSet :baseSetting="reservationBaseSetting"></BaseSet>
        <!--预约时间限制-->
        <!-- <DayNumSet :baseSetting="reservationBaseSetting"></DayNumSet> -->
        <!--预约到店时间限制-->
        <div>
            <span>{{ $t('onlineReservationTimeLimit') }}</span>
            <b-row class="mt-2">
                <b-col>
                    <!-- <v-select v-model="limitTmeType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title" :options="limitTimeTypeOption" :clearable="false" /> -->
                    <b-form-radio-group id="radio-group-1" v-model="limitTmeType" :options="limitTimeTypeOption" name="radio-options"></b-form-radio-group>
                </b-col>
            </b-row>
            <b-row v-show="limitTmeType === 1">
                <b-col sm="12" md="12" lg="8">
                    <DaySet ref="DaySet" v-model="daySetTimeArr"></DaySet>
                </b-col>
            </b-row>
            <b-row>
                <b-col sm="12" md="12" lg="7" v-show="limitTmeType === 2">
                    <WeekSet ref="WeekSet" v-model="weekSetTimeArr"></WeekSet>
                </b-col>
            </b-row>
            <!--客户可预约时间选项为：从开始时间开始每间隔-->
            <!--展示一个-->
            <!-- <div class="d-flex align-items-center mt-20 flex-wrap">
                <div>{{$t('optionsBookingTimeRemark')}}</div>
                <v-select class="mr-16 ml-16 ml-xs-0" style="width: 150px" v-model="interval" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="title" :options="intervalOption" :clearable="false" />
                
                <div>{{$t('showOne')}}</div>
            </div> -->
            <!--保存-->
            <b-button class="w-94 mt-4" variant="primary" @click="saveBusinessBtn">{{ $t('save') }}</b-button>
        </div>
    </div>
</template>

<script>
import BaseSet from './components/BaseSet';
import DayNumSet from './components/DayNumSet';
import DaySet from '@/components/BusinessHours/DaySet';
import WeekSet from '@/components/BusinessHours/WeekSet';
import vSelect from 'vue-select';
import { mapState } from 'vuex';
import { dateFormate } from '@/utils/time';
import { merchant_business } from '@/api/modules/wait';
import { get_base_setting } from '../../../../api/modules/pre';
import { businessHours } from '@/mixins/businessHours';

export default {
    components: {
        vSelect,
        BaseSet,
        DayNumSet,
        DaySet,
        WeekSet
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
        this.intervalOption = [
            //15分钟
            { title: `15${this.$t('minutes')}`, value: 15 },
            //30分钟
            { title: `30${this.$t('minutes')}`, value: 30 },
            //60分钟
            { title: `60${this.$t('minutes')}`, value: 60 }
        ];
        return {
            waitSwitch: true,
            limitTmeType: 3,
            interval: { title: `15${this.$t('minutes')}`, value: 15 },
            //预约基础设置
            reservationBaseSetting: {}
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    mounted() {
        this.getBaseSetting();
    },
    methods: {
        getBaseSetting() {
            //获取页面配置
            get_base_setting({ merchantId: this.userInfo.merchantId }).then((res) => {
                const { reservationBaseSetting, dayAvailableTimeVO, weekAvailableTimeVO } = res;
                this.reservationBaseSetting = reservationBaseSetting;
                this.limitTmeType = reservationBaseSetting.availableByType;

                //按天
                if (dayAvailableTimeVO?.length) {
                    this.setDayAvailableTimeVO(dayAvailableTimeVO);
                }
                //按周
                if (weekAvailableTimeVO.hasOwnProperty('1')) {
                    this.setWeekAvailableTimeVO(weekAvailableTimeVO);
                }
            });
        },
        saveBusinessBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let baseParams = {
                availableType: this.limitTmeType,
                merchantId: this.userInfo.merchantId,
                // reservationInterval
                //1->营业时间 2->等位 3->预约 4->网络点餐
                type: 3
            };

            if (this.limitTmeType === 3) {
                this.unlimitBusiness(baseParams);
            } else if (this.limitTmeType === 1) {
                this.$refs['DaySet']
                    .checkFrom()
                    .then((res) => {
                        this.dayBusiness(baseParams);
                    })
                    .catch((error) => {
                        console.log('按天设置校验失败', error);
                    });
            }
            if (this.limitTmeType === 2) {
                this.$refs['WeekSet']
                    .checkFrom()
                    .then((res) => {
                        this.weekBusiness(baseParams);
                    })
                    .catch((error) => {
                        console.log('按周设置校验失败', error);
                    });
            }
        },
        //不限制
        unlimitBusiness(baseParams) {
            let businessTimeList = [];
            let params = {
                ...baseParams,
                // reservationInterval: this.interval?.value,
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
                // reservationInterval: this.interval?.value,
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
                // reservationInterval: this.interval?.value,
                updateBusinessTime: {
                    businessTimeList
                }
            };
            merchant_business(params).then((res) => {
                this.$message.success();
            });
        }
    }
};
</script>

<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-select.scss';
</style>
