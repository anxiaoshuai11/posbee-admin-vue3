<template>
    <div class="flex-row">
        <MaskMenu :options="menuOptions" />
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('salesReport')"></SubTitle>
                <el-button type="primary">{{$t('export')}}</el-button>
            </div>
            <div class="line"></div>
            <div class="default-card">
                <b-form class="px-40 pt-20">
                    <b-row>
                        <b-col cols="12" md="4">
                            <!--时间-->
                            <b-form-group :label="$t('dayTime')" label-for="input-default" class="xs-dis-none">
                                <!--开始日期 / 结束日期-->
                                <el-date-picker
                                    v-model="datePicker"
                                    type="datetimerange"
                                    style="width: 460px"
                                    align="right"
                                    :start-placeholder="$t('startDate')"
                                    :end-placeholder="$t('endDate')"
                                    format="yyyy-MM-dd hh:mm:ss A"
                                    :default-time="['12:00:00', '08:00:00']"
                                    :picker-options="timeOptions"
                                >
                                </el-date-picker>
                            </b-form-group>
                        </b-col>
                        <b-col cols="12" md="4">
                            <!--就餐方式-->
                            <b-form-group :label="$t('eatWay')" label-for="input-default">
                                <v-select v-model="mealType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label"
                                          :options="mealTypeOPtions" :clearable="false" />
                            </b-form-group>
                        </b-col>
                        <b-col cols="12" md="4">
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
            <div class="w-full mt-16 flex-row">
                <div class="w-220 bg-ffffff min-h-420">
                    <MenuTab :options="tapOptions" @change="getSelectArr"/>
                </div>
                <div class="w-full ml-16 bg-ffffff min-h-420 p-20">
                    <div class="timeTitle">{{formatAMPM(datePicker[0])}}-{{formatAMPM(datePicker[1])}}</div>
                    <div class="flex-column">
                        <OverView ref="overview" v-if="showTab('overview')" :end-time="endTime"
                                  :start-time="startTime"  :order-type="mealtype" />
                        <EatWay ref="eatWay" v-if="showTab('eatWay')" :end-time="endTime"
                                   :start-time="startTime"  :order-type="mealtype" />
                        <PayMethod ref="paymentMethod" v-if="showTab('paymentMethod')" :end-time="endTime"
                                  :start-time="startTime"  :order-type="mealtype" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, statementOption, tapOptions } from '../../option'
import MenuTab from './components/MenuTab.vue'
import { formatAMPM, timeCount } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import OverView from './components/OverView.vue'
import PayMethod from './components/PayMethod.vue'
import EatWay from './components/EatWay.vue'
export default {
    components: { MenuTab, OverView, PayMethod, EatWay },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask:false,
            menuOptions: [...statementOption],
            tapOptions: [...tapOptions],
            // 就餐方式
            mealType: { label: this.$t('all') },
            datePicker: timeCount(0,1),
            showTableArr: [],
            timeOptions: {
                shortcuts: shortcuts.map((item=>({
                    text: `${this.$t(item.text)}`,
                    onClick: item.onClick
                })))
            }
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
        }
    },
    computed: {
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
.timeTitle{
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}
</style>
