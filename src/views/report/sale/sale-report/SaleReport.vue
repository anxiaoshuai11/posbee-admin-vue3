<template>
    <div>
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('salesReport')"></SubTitle>
                <el-button type="success" @click="exportOverview">{{$t('export')}}</el-button>
            </div>
            <div class="line"></div>
            <div class="default-card">
                <b-form class="px-40 pt-20">
                    <b-row>
                        <b-col cols="16">
                            <!--时间-->
                            <b-form-group :label="$t('dayTime')" label-for="input-default" class="xs-dis-none">
                                <div class="flex-row align-items-center">
                                    <!--开始日期 / 结束日期-->
                                    <el-date-picker
                                        v-model="datePicker"
                                        type="datetimerange"
                                        style="width: 460px"
                                        align="right"
                                        ref="datePicker"
                                        :start-placeholder="$t('startDate')"
                                        :end-placeholder="$t('endDate')"
                                        format="yyyy-MM-dd hh:mm:ss A"
                                        :default-time="['00:00:00', '23:59:59']"
                                    />
                                    <v-select style="width: 110px" v-model="shortcutValue" label="label" :options="shortcuts" :clearable="false" />
                                </div>
                            </b-form-group>
                        </b-col>
                        <b-col>
                            <!--就餐方式-->
                            <b-form-group :label="$t('eatWay')" label-for="input-default">
                                <v-select v-model="mealType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                                          :options="mealTypeOPtions" :clearable="false" />
                            </b-form-group>
                        </b-col>
                        <b-col>
                            <div class="ml-lg-4 ml-md-1 ml-sm-0 mt-20">
                                <!--查询-->
                                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94"
                                          @click="updateTableData">
                                    {{ $t('query') }}
                                </b-button>
                                <!--重置-->
                                <b-button class="resetBtn w-94 cancel-btn ml-16" @click="resetSearchBtn" variant="outline-primary">{{
                                        $t('reset') }}
                                </b-button>
                            </div>
                        </b-col>
                    </b-row>
                </b-form>
            </div>
            <div style="height: 770px" class="w-full mt-16 flex-row">
                <div style="width: 306px">
                    <MenuTab :scrollContainerId="scrollContainerId" :options="tapOptions" @change="getSelectArr"/>
                </div>
                <div class="w-full ml-16 bg-ffffff py-20 px-40">
                    <div class="timeTitle">{{formatAMPM(datePicker[0],'yyyy/MM/dd hh:mm AM/PM')}}-{{formatAMPM(datePicker[1],'yyyy/MM/dd hh:mm AM/PM')}}</div>
                    <div :id="scrollContainerId" class="table-content-scroll flex-column">
                        <OverView id="overview" ref="overview" :key="'overview'+random" v-if="showTab('overview')" :end-time="endTime"
                                  :start-time="startTime" :order-type="mealtype" />
                        <EatWay id="eatWay" ref="eatWay" :key="'eatWay'+random" v-if="showTab('eatWay')" :end-time="endTime"
                                   :start-time="startTime" :order-type="mealtype" />
                        <PayMethod id="paymentMethod" ref="paymentMethod" :key="'paymentMethod'+random" v-if="showTab('paymentMethod')" :end-time="endTime"
                                  :start-time="startTime" :order-type="mealtype" />
                        <CardType id="cardType" ref="cardType" :key="'cardType'+random" v-if="showTab('cardType')" :end-time="endTime"
                                   :start-time="startTime" :order-type="mealtype" />
                        <Integral id="integral" ref="integral" :key="'integral'+random" v-if="showTab('integral')" :end-time="endTime"
                                  :start-time="startTime" :order-type="mealtype" />
                        <Tax id="tax" ref="tax" :key="'tax'+random" v-if="showTab('tax')" :end-time="endTime"
                                  :start-time="startTime" :order-type="mealtype" />
                        <div class="pt-16" v-if="showTab('meal') || showTab('charge') || showTab('saleClass')">
                            <div>
                                <span class="table-title">{{ this.$t('menuAbout') }}</span>
                                <span class="table-tip ml-8">{{ this.$t('orderTimeStatistics') }}</span>
                            </div>
                        </div>
                        <Meal id="meal" ref="meal" :key="'meal'+random" v-if="showTab('meal')" :end-time="endTime"
                             :start-time="startTime" :order-type="mealtype" />
                        <TasteLibrary id="charge" ref="charge" :key="'charge'+random" v-if="showTab('charge')" :end-time="endTime"
                              :start-time="startTime"  :order-type="mealtype" />
                        <SaleClass id="saleClass" ref="saleClass" :key="'saleClass'+random" v-if="showTab('saleClass')" :end-time="endTime"
                              :start-time="startTime" :order-type="mealtype" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption, tapOptions } from '../../option'
import MenuTab from '../../components/MenuTab.vue'
import { formatAMPM, timeCount } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import { export_report_overview } from '@/api/modules/report'
import OverView from './components/OverView.vue'
import PayMethod from './components/PayMethod.vue'
import EatWay from './components/EatWay.vue'
import CardType from './components/CardType.vue'
import Integral from './components/Integral.vue'
import Tax from './components/Tax.vue'
import Meal from './components/Meal.vue'
import TasteLibrary from './components/TasteLibrary.vue'
import SaleClass from './components/SaleClass.vue'
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue'
export default {
    components: { MealSaleTop, MenuTab, OverView, PayMethod, EatWay, CardType, Integral, Tax, Meal, TasteLibrary, SaleClass },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask:false,
            menuOptions: [...reportOption],
            tapOptions: [...tapOptions],
            // 就餐方式
            mealType: { label: this.$t('all') },
            datePicker: timeCount(0,1),
            showTableArr: [],
            shortcuts: shortcuts.map((item=>({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime(),
            }))),
            shortcutValue: this.$t('today'),
            scrollContainerId: 'overviewContainer',
            random: 0,
            dateWatch: true,
            shortcutWatch: true
        }
    },
    methods: {
        formatAMPM,
        getSelectArr(arr){
            this.showTableArr=arr
        },
        showTab(label) {
            const result= this.showTableArr.filter((item)=>item.label===label)
            return result.length===1
        },
        updateTableData(){
            this.$refs.overview.getSaleOverview()
            this.$refs.eatWay.getSaleOrderType()
            this.$refs.paymentMethod.getSalePay()
            this.$refs.cardType.getSaleCard()
            this.$refs.integral.getSalePoint()
            this.$refs.tax.getSaleTax()
            this.$refs.meal.getSaleMeal()
            this.$refs.charge.getSaleTasteLibrary()
            this.$refs.saleClass.getSaleClass()
        },
        resetSearchBtn(){
            this.shortcutValue = this.shortcuts[0]
            this.datePicker=timeCount(0,1)
            this.mealType={ label: this.$t('all') }
            this.random=Math.random()
        },
        exportOverview(){
            const params={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
            }
            export_report_overview(params).then(response => {
                exportFileFun(response, `${this.$t('salesReport')}.xlsx`)
            })
        }
    },
    watch: {
        shortcutValue(newVal){
            if(this.dateWatch){
                this.shortcutWatch=false
                this.datePicker=newVal.time
                if(newVal.value==='diy'){
                    //确保值更新后在聚焦
                    setTimeout(()=>{
                        this.$refs.datePicker.focus()
                    },500)
                }
                // 联动时防止进行二次更新
                setTimeout(()=>{
                    this.shortcutWatch=true
                },500)
            }
        },
        datePicker(newVal){
            if (this.shortcutWatch){
                this.dateWatch=false
                let isDiy=true
                this.shortcuts.forEach((item)=>{
                    if(item.time.length>0 && item.time[0].getTime()-newVal[0].getTime()===0 && item.time[1].getTime()-newVal[1].getTime()===999){
                        this.shortcutValue={ label: item.label }
                        isDiy=false
                    }
                })
                if(isDiy) this.shortcutValue={ label: this.$t('diy') }
                this.datePicker=newVal
                // 联动时防止进行二次更新
                setTimeout(()=>{
                    this.dateWatch=true
                },500)
            }
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.datePicker?.length) {
                return this.datePicker[0]?.getTime()
            }
            return null
        },
        endTime() {
            if (this.datePicker?.length) {
                return this.datePicker[1]?.getTime()
            }
            return null
        },
        mealtype() {
            let obj = this.mealTypeOPtions.find(item => item.label === this.mealType.label)
            return obj?.value || ''
        }
    },
}
</script>

<style scoped lang="scss">
.timeTitle{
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
.table-content-scroll{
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
