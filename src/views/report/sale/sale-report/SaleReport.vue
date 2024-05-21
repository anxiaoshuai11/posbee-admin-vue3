<template>
    <div>
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('salesReport')" back-rou ter="report"></SubTitle>
                <el-button type="success" @click="exportOverview">{{ $t('export') }}</el-button>
            </div>
            <div class="line"></div>
            <div class="default-card">
                <b-form class="px-40 pt-20">
                    <b-row>
                        <b-col cols="12" xl="5" lg="6" md="6">
                            <!--时间-->
                            <b-form-group :label="$t('dayTime')" label-for="input-default" class="xs-dis-none">
                                <ShortcutDatePicker ref="shortcutDatePicker" :date-picker.sync="datePicker"
                                    :shortcuts="shortcuts" />
                            </b-form-group>
                        </b-col>
                        <b-col xl="2" lg="3" md="6">
                            <!--点餐渠道-->
                            <b-form-group :label="$t('orderWay')" label-for="input-default">
                                <el-select v-model="orderWay" multiple @change="changeOrderWay">
                                    <el-option v-for="item in orderWayList" :key="item.id" :label="$t(item.label)"
                                        :value="item.id">
                                    </el-option>
                                </el-select>
                            </b-form-group>
                        </b-col>
                        <b-col xl="2" lg="3" md="6">
                            <!--就餐方式-->
                            <b-form-group :label="$t('eatWay')" label-for="input-default" >
                                <el-select v-model="mealSelect" multiple @change="changemealType">
                                    <el-option v-for="item in mealTypeList" :key="item.value" :label="$t(item.label)"
                                        :value="item.value">
                                    </el-option>
                                </el-select>
                            </b-form-group>
                        </b-col>
                        <b-col xl="3" lg="12" md="6" sm="12">
                            <div class="d-flex flex-row justify-content-end mt-20 mb-1">
                                <!--查询-->
                                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-24"
                                    @click="updateTableData">
                                    {{ $t('query') }}
                                </b-button>
                                <!--重置-->
                                <b-button class="resetBtn cancel-btn ml-16 px-24" @click="resetSearchBtn"
                                    variant="outline-primary">{{
            $t('reset') }}
                                </b-button>
                            </div>
                        </b-col>
                    </b-row>
                </b-form>
            </div>
            <div class="w-full mt-16 flex-row">
                <div id="menuTab" style="width: 238px;">
                    <MenuTab :options="tapOptions" @change="getSelectArr" style="position:sticky;top:0px;" />
                </div>
                <div class="w-full bg-ffffff pt-40 pb-20 w-100 pl-24">
                    <div class="timeTitle">
                        <span>{{ datePicker[0] ? noZoneFormatAMPM(datePicker[0], 'yyyy/MM/dd hh:mm AM/PM') :
            $t('startDate') }}</span>
                        <span>-</span>
                        <span>{{ datePicker[1] ? noZoneFormatAMPM(datePicker[1], 'yyyy/MM/dd hh:mm AM/PM') :
            $t('endDate') }}</span>
                    </div>
                    <div class="d-flex flex-column" style="max-width:560px;">
                        <OverView id="overview" ref="overview" :key="'overview' + random" v-if="showTab('overview')"
                            :end-time="endTime" :start-time="startTime" :order-type="mealSelect" :order-channel="orderWay"/>
                        <EatWay id="eatWay" ref="eatWay" :key="'eatWay' + random" v-if="showTab('eatWay')"
                            :end-time="endTime" :start-time="startTime" :order-type="mealSelect" :order-channel="orderWay"/>
                        <PayMethod id="paymentMethods" ref="paymentMethods" :key="'paymentMethods' + random"
                            v-if="showTab('paymentMethods')" :end-time="endTime" :start-time="startTime"
                            :order-type="mealSelect" :order-channel="orderWay"/>
                        <CardType id="cardType" ref="cardType" :key="'cardType' + random"
                            v-if="showTab('cardType')" :end-time="endTime" :start-time="startTime"
                            :order-type="mealSelect" :order-channel="orderWay"/>

                        <Integral id="integral" ref="integral" :key="'integral' + random" v-if="showTab('integral')"
                            :end-time="endTime" :start-time="startTime" :order-type="mealSelect" :order-channel="orderWay"/>
                        <Coupon id="couponD" ref="couponD" :key="'couponD' + random"
                            v-if="showTab('couponD')" :end-time="endTime" :start-time="startTime"
                            :order-type="mealSelect" :order-channel="orderWay"/>
                        <Tax id="tax" ref="tax" :key="'tax' + random" v-if="showTab('tax')" :end-time="endTime"
                            :start-time="startTime" :order-type="mealSelect" :order-channel="orderWay"/>
                        <div class="pt-16" v-if="showTab('meal') || showTab('charge') || showTab('saleClass')">
                            <div>
                                <span class="table-title">{{ this.$t('menuAbout') }}</span>
                                <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
                            </div>
                        </div>
                        <Meal id="meal" ref="meal" :key="'meal' + random" v-if="showTab('meal')" :end-time="endTime"
                            :start-time="startTime" :order-type="mealSelect" :order-channel="orderWay"/>
                        <TasteLibrary id="charge" ref="charge" :key="'charge' + random" v-if="showTab('charge')"
                            :end-time="endTime" :start-time="startTime" :order-type="mealSelect" :order-channel="orderWay"/>
                        <SaleClass id="saleClass" ref="saleClass" :key="'saleClass' + random"
                            v-if="showTab('saleClass')" :end-time="endTime" :start-time="startTime"
                            :order-type="mealSelect" :order-channel="orderWay"/>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption, tapOptions } from '../../option'
import MenuTab from '../../components/MenuTab.vue'
import { formatAMPM, timeCount, getDateTimeZone, noZoneFormatAMPM } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import { export_report_overview } from '@/api/modules/report'
import OverView from './components/OverView.vue'
import PayMethod from './components/PayMethod.vue'
import EatWay from './components/EatWay.vue'
import CardType from './components/CardType.vue'
import Integral from './components/Integral.vue'
import Coupon from './components/coupon.vue'
import Tax from './components/Tax.vue'
import Meal from './components/Meal.vue'
import TasteLibrary from './components/TasteLibrary.vue'
import SaleClass from './components/SaleClass.vue'
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue'
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue'

export default {
    components: { ShortcutDatePicker, MealSaleTop, MenuTab, OverView, PayMethod, EatWay, CardType, Integral, Coupon, Tax, Meal, TasteLibrary, SaleClass },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            tapOptions: [...tapOptions],

            datePicker: timeCount(0, 1),
            showTableArr: [],
            shortcuts: shortcuts.map((item => ({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime(),
            }))),
            scrollContainerId: 'overviewContainer',
            random: 0,
            orderWayList: [
                { id: '', label: this.$t('all'), name: this.$t('all'), disabled: false },
                { id: 1, label: this.$t('onlineOrder'), name: this.$t('onlineOrder'), disabled: false },
                { id: 2, label: 'POS', name: 'POS', disabled: false },
                { id: 3, label: 'Kiosk', name: 'Kiosk', disabled: false },
            ], 
            //就餐方式 orderType
            mealTypeList: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('dine'), value: '1' },  // 堂食
                { label: this.$t('delivery'), value: '2' }, // 自营外卖
                { label: this.$t('pickup'), value: '3' }, // 门店自提
                { label: this.$t('carPickUp'), value: '4' }, // 车道自提
            ],
            orderWay: [''],
            // 就餐方式
            mealSelect: ['']
        }
    },
    watch: {
    },
    // 组件挂载后添加监听事件
    mounted() {
        window.addEventListener('scroll', this.handleScroll, true)
    },
    beforeDestroy() {
        window.removeEventListener('scroll', this.handleScroll, true)
    },
    methods: {
        formatAMPM,
        noZoneFormatAMPM,
        // 我这里监听的是侧边的滚动条
        handleScroll: (e) => {
            // 滚动时，距离顶部的距离
            let scrollTop = document.documentElement.scrollTop || document.body.scrollTop || e.target.scrollTop
            // 当滚动距离大于屏幕十分之一
            document.getElementById('menuTab').style.top = scrollTop === 0 ? '288px' : scrollTop < 210 ? `${288 - scrollTop}px` : '90px'
        },
        getSelectArr(arr) {  
            this.showTableArr = arr
        },
        showTab(label) {
            const result = this.showTableArr.filter((item) => item.label === label)
            return result.length === 1
        },
        updateTableData() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            if (this.$refs.shortcutDatePicker.dateValue === null) {
                this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
                this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
                this.random = Math.random()
            } else {
                this.$refs.overview.getSaleOverview()
                this.$refs.eatWay.getSaleOrderType()
                this.$refs.paymentMethods.getSalePay()
                this.$refs.cardType.getSaleCard()
                this.$refs.integral.getSalePoint()
                this.$refs.tax.getSaleTax()
                this.$refs.couponD.getCouponList()
                this.$refs.meal.getSaleMeal()
                this.$refs.charge.getSaleTasteLibrary()
                this.$refs.saleClass.getSaleClass()
            }
        },
        resetSearchBtn() {
            this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
            this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
            this.mealSelect = ['']
            this.orderWay = ['']
            this.random = Math.random()
        },
        exportOverview() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealSelect && this.mealSelect.length ?this.mealSelect.join(','):'',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.orderWay && this.orderWay.length ? this.orderWay.join(','):''
            }
            export_report_overview(params).then(response => {
                exportFileFun(response, `${this.$t('salesReport')}.xlsx`)
            })
        },
        //点餐渠道改变
        changeOrderWay(val) {
            this.orderWay = val[val.length-1] == 0 ? [''] : this.orderWay.filter(item=>item!=0)
        },
         //就餐方式改变
         changemealType(val) {
            this.mealSelect = val[val.length-1] == 0 ? [''] : this.mealSelect.filter(item=>item!=0)
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.$refs.shortcutDatePicker.dateValue?.length) {
                return getDateTimeZone(this.$refs.shortcutDatePicker.dateValue[0]?.getTime())
            }
            return null
        },
        endTime() {
            if (this.$refs.shortcutDatePicker.dateValue?.length) {
                return getDateTimeZone(this.$refs.shortcutDatePicker.dateValue[1]?.getTime())
            }
            return null
        }
    },
}
</script>

<style scoped lang="scss">
.timeTitle {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.table-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}

.table-tip {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: normal;
    color: #666;
}

.table-content-scroll {
    height: 708px;
    overflow-x: hidden;
    overflow-y: scroll;
    -ms-overflow-style: none;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }
}
</style>
