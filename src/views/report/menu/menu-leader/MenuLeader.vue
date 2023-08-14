<template>
    <div>
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('menuLeaderboard')"></SubTitle>
                <el-button type="success" @click="exportMenuRank">{{$t('export')}}</el-button>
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
            <div class="default-card p-md-40 p-lg-20 w-full mt-16">
                <MealSaleTop :key="random" ref="meal" :end-time="endTime"
                             :start-time="startTime"  :order-type="mealtype"/>
                <TasteSaleTop :key="random" ref="taste" :end-time="endTime"
                              :start-time="startTime"  :order-type="mealtype"/>
                <SaleClassTop :key="random" ref="saleClass" :end-time="endTime"
                              :start-time="startTime"  :order-type="mealtype"/>
            </div>
            <MealDetailPopup />
            <TasteDetailPopup />
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option'
import { formatAMPM, timeCount } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import { export_report_menu_rank } from '@/api/modules/report'
import CardType from '@/views/report/sale/sale-report/components/CardType.vue'
import MealDetailPopup from '@/views/report/components/MealDetailPopup.vue'
import TasteDetailPopup from '@/views/report/components/TasteDetailPopup.vue'
import SaleClassTop from '@/views/report/menu/menu-leader/components/SaleClassTop.vue'
import TasteSaleTop from '@/views/report/menu/menu-leader/components/TasteSaleTop.vue'
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue'

export default {
    components: { TasteDetailPopup, MealDetailPopup, CardType, SaleClassTop, TasteSaleTop, MealSaleTop },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask:false,
            menuOptions: [...reportOption],
            // 就餐方式
            mealType: { label: this.$t('all') },
            datePicker: timeCount(0,1),
            shortcuts: shortcuts.map((item=>({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime(),
            }))),
            shortcutValue: this.$t('today'),
            random: 0,
            dateWatch: true,
            shortcutWatch: true
        }
    },
    methods: {
        formatAMPM,
        resetSearchBtn(){
            this.shortcutValue = this.shortcuts[0]
            this.datePicker=timeCount(0,1)
            this.mealType={ label: this.$t('all') }
            this.random=Math.random()
        },
        updateTableData(){
            this.$refs.meal.getSaleMeal()
            this.$refs.taste.getSaleTasteLibrary()
            this.$refs.saleClass.getSaleClass()
        },
        exportMenuRank(){
            const params={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
            }
            export_report_menu_rank(params).then(response => {
                exportFileFun(response, `${this.$t('menuLeaderboard')}.xlsx`)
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
        },
    },
}
</script>

<style scoped lang="scss">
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
</style>
