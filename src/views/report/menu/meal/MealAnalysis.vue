<template>
    <div>
        <MaskMenu :options="menuOptions"/>
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('mealAnalysis')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportMealAnalysis">{{ $t('export') }}</el-button>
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
                        <b-col xl="2" lg="3" md="4">
                            <!--餐品名称-->
                            <b-form-group :label="$t('mealName')" label-for="input-default" class="m-0">
                                <b-form-input v-model="keyword" :placeholder="$t('placeholder.inputMealName')"/>
                            </b-form-group>
                        </b-col>
                        <b-col xl="3" lg="7" md="4">
                            <!--就餐方式-->
                            <b-form-group :label="$t('eatWay')" label-for="input-default">
                                <v-select v-model="mealType" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                          label="label"
                                          :options="mealTypeOPtions" :clearable="false"
                                />
                            </b-form-group>
                        </b-col>
                        <b-col xl="12" lg="5" md="4" sm="12">
                            <div class="d-flex flex-row justify-content-end mt-20 mb-1">
                                <!--查询-->
                                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94"
                                          @click="searchBtnFun"
                                >
                                    {{ $t('query') }}
                                </b-button>
                                <!--重置-->
                                <b-button class="resetBtn w-94 cancel-btn ml-16" @click="resetSearchBtn"
                                          variant="outline-primary"
                                >{{
                                        $t('reset')
                                    }}
                                </b-button>
                            </div>
                        </b-col>
                    </b-row>
                </b-form>
            </div>
            <div class="default-card p-40 w-full">
                <div class="flex-row pb-16">
                    <div>
                        <span>{{ this.$t('sumSales') }}</span>
                        <span class="color695AFF pl-8">${{ Number(this.resultData.totalAmount/100).toFixed(2) }}</span>
                    </div>
                    <div class="pl-20">
                        <span>{{ this.$t('sumSaleQuantity') }}</span>
                        <span class="color695AFF pl-8">{{ this.resultData.totalSaleNum }}</span>
                    </div>
                </div>
                <b-table bordered borderless responsive :items="tableData" :fields="tableColumns" show-empty
                         :sort-by.sync="sortBy" :sort-desc.sync="sortDesc" no-local-sorting @sort-changed="sortingChanged">
                    <template v-slot:cell(index)="data">
                        {{ data.index + 1 }}
                    </template>
                    <template v-slot:head(unitPrice)="data">
                        <TextPopoverTips :label="data.label" value="cost" text-tips="costTips"/>
                    </template>
                    <template v-slot:head(saleNum)="data">
                        <TextPopoverTips :label="data.label" value="mealOrderQuantity"
                                         text-tips="mealOrderQuantityTips"
                        />
                    </template>
                    <template v-slot:head(totalAmount)="data">
                        <TextPopoverTips :label="data.label" value="mealSaleAmount" text-tips="mealSaleAmountTips"/>
                    </template>
                    <template v-slot:cell(name)="{ item }">
                        <div class="flex-row align-items-center">
                            {{item.name}}
                            <b-img v-if="item.isDel!==1" :id="`meal-${item.mealId}`" src="@/assets/image/report/tips.svg" />
                            <b-popover :target="`meal-${item.mealId}`" triggers="hover" placement="top">
                                <div>
                                    {{langReplace($t('mealGroupTips'), [item.menuPathName.length])}}
                                    <div
                                        v-for="(item2,index) in item.menuPathName"
                                        :key="index"
                                    >
                                        {{item2}}
                                        <br />
                                    </div>
                                </div>
                            </b-popover>
                            <span v-if="item.isDel===1" class="color999">({{$t('deleted')}})</span>
                        </div>
                    </template>
                    <template #cell(totalAmount)="{ item }">
                        ${{Number(item.totalAmount/100).toFixed(2)}}
                    </template>
                    <template #cell(actions)="{ item }">
                        <b-button variant="flat-primary" class="p-0" @click="openDetail(item)">
                            {{$t('detail')}}
                        </b-button>
                    </template>
                    <template v-slot:empty>
                        <div class="empty-table">{{$t('noMoreData')}}</div>
                    </template>
                </b-table>
                <Pagination :tableData="tableData" :totalRows="total" @pagination="paginationFun"/>
            </div>
            <MealDetailPopup/>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option'
import { formatAMPM, timeCount, getDateTimeZone } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import CardType from '@/views/report/sale/sale-report/components/CardType.vue'
import MealDetailPopup from '@/views/report/components/MealDetailPopup.vue'
import TasteDetailPopup from '@/views/report/components/TasteDetailPopup.vue'
import SaleClassTop from '@/views/report/menu/menu-leader/components/SaleClassTop.vue'
import TasteSaleTop from '@/views/report/menu/menu-leader/components/TasteSaleTop.vue'
import MealSaleTop from '@/views/report/menu/menu-leader/components/MealSaleTop.vue'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import { export_report_meal_analysis, report_sale_meal_list } from '@/api/modules/report'
import { langReplace } from '@/utils/tools'
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue'

export default {
    components: {
        TextPopoverTips,
        TasteDetailPopup,
        MealDetailPopup,
        CardType,
        SaleClassTop,
        TasteSaleTop,
        MealSaleTop,
        ShortcutDatePicker
    },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            resultData: {},
            menuOptions: [...reportOption],
            // 就餐方式
            mealType: { label: this.$t('all') },
            datePicker: timeCount(0, 1),
            shortcuts: shortcuts.map((item=>({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.getTime(),
            }))),
            keyword: '',
            tableData: [],
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'name',
                    label: this.$t('mealName'),
                    sortable: true
                },
                {
                    key: 'unitPrice',
                    label: this.$t('cost')
                },
                {
                    key: 'saleNum',
                    label: this.$t('saleQuantity'),
                    sortable: true
                },
                {
                    key: 'totalAmount',
                    label: this.$t('saleAmount'),
                    sortable: true
                },
                {
                    key: 'actions',
                    label: this.$t('actions'),
                }
            ],
            sortBy: 'totalAmount',
            //默认降序
            sortDesc: true,
            orderBy: 'totalAmount desc',
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            total: 0,
        }
    },
    methods: {
        langReplace,
        formatAMPM,
        resetSearchBtn() {
            this.keyword = ''
            this.mealType = { label: this.$t('all') }
            this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
            this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
            this.sortBy = 'totalAmount'
            this.sortDesc = true
            this.orderBy = 'totalAmount desc'
            this.getSaleMeal()
        },
        searchBtnFun() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            if(this.$refs.shortcutDatePicker.dateValue===null){
                this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
                this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
            }
            this.pagination.pageNum = 1
            this.getSaleMeal()
        },
        exportMealAnalysis() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
                keyword: this.keyword
            }
            export_report_meal_analysis(params)
                .then(response => {
                    exportFileFun(response, `${this.$t('mealAnalysis')}.xlsx`)
                })
        },
        getSaleMeal() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
                keyword: this.keyword,
                orderBy: this.orderBy,
                pageVO: this.pagination
            }
            report_sale_meal_list(data)
                .then((res) => {
                    this.resultData = res
                    this.tableData = res.mealReportPage.list
                    this.total = res.mealReportPage.total
                })
        },
        paginationFun(val) {
            this.pagination = val
            this.getSaleMeal()
        },
        openDetail(item) {
            this.$store.commit('report/SET_MEAL_DETAIL', {
                visible: true,
                mealId: item.mealId,
                orderType: this.mealtype,
                startTime: this.startTime,
                endTime: this.endTime
            })
        },
        //当表格排序发生更改时触发
        sortingChanged(ctx) {
            if(ctx.sortDesc) this.orderBy = ctx.sortBy+' desc'
            if(!ctx.sortDesc) this.orderBy = ctx.sortBy+' asc'
            this.getSaleMeal()
        },
    },
    created() {
        this.$nextTick(()=>{
            this.getSaleMeal()
        })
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
