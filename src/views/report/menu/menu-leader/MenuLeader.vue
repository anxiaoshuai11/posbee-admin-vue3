<template>
    <div>
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('menuLeaderboard')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportMenuRank">{{$t('export')}}</el-button>
            </div>
            <div class="line"></div>
            <div class="default-card">
                <b-form class="px-40 pt-20">
                    <b-row>
                        <b-col cols="12" xl="7" lg="9" md="12">
                            <!--时间-->
                            <b-form-group :label="$t('dayTime')" label-for="input-default" class="xs-dis-none">
                                <ShortcutDatePicker ref="shortcutDatePicker" :date-picker.sync="datePicker" :shortcuts="shortcuts"/>
                            </b-form-group>
                        </b-col>
                        <b-col xl="2" lg="3" md="6">
                            <!--就餐方式-->
                            <b-form-group :label="$t('eatWay')" label-for="input-default">
                                <v-select v-model="mealType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                                          :options="mealTypeOPtions" :clearable="false" />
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
                                <b-button class="resetBtn cancel-btn ml-16 px-24" @click="resetSearchBtn" variant="outline-primary">{{
                                        $t('reset') }}
                                </b-button>
                            </div>
                        </b-col>
                    </b-row>
                </b-form>
            </div>
            <div class="default-card p-40 w-full mt-16" v-if="isMounted">
                <MealSaleTop :key="'meal'+random" ref="meal" :end-time="endTime"
                             :start-time="startTime"  :order-type="mealtype"/>
                <TasteSaleTop :key="'taste'+random" ref="taste" :end-time="endTime"
                              :start-time="startTime"  :order-type="mealtype"/>
                <SaleClassTop :key="'saleClass'+random" ref="saleClass" :end-time="endTime"
                              :start-time="startTime"  :order-type="mealtype"/>
            </div>
            <MealDetailPopup />
            <TasteDetailPopup />
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option'
import { formatAMPM, timeCount, getDateTimeZone } from '@/utils/time'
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
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue'

export default {
    components: { ShortcutDatePicker, TasteDetailPopup, MealDetailPopup, CardType, SaleClassTop, TasteSaleTop, MealSaleTop },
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
            random: 0,
            isMounted: false
        }
    },
    methods: {
        formatAMPM,
        resetSearchBtn(){
            this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
            this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
            this.mealType={ label: this.$t('all') }
            this.random=Math.random()
        },
        updateTableData(){
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            if(this.$refs.shortcutDatePicker.dateValue===null){
                this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
                this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
                this.random=Math.random()
            }else {
                this.$refs.meal.getSaleMeal()
                this.$refs.taste.getSaleTasteLibrary()
                this.$refs.saleClass.getSaleClass()
            }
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
    created() {
        this.$nextTick(()=>{
            this.isMounted=true
        })
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            if (this.$refs.shortcutDatePicker.dateValue?.length) {
                return Date.getDateTimeZone(this.$refs.shortcutDatePicker.dateValue[0]?.getTime())
            }
            return null
        },
        endTime() {
            if (this.$refs.shortcutDatePicker.dateValue?.length) {
                return Date.getDateTimeZone(this.$refs.shortcutDatePicker.dateValue[1]?.getTime())
            }
            return null
        },
        mealtype() {
            let obj = this.newMealTypeOPtions.find(item => item.label === this.mealType.label)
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
