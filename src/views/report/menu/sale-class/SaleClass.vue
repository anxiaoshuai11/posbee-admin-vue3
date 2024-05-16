<template>
    <div>
        <MaskMenu :options="menuOptions"/>
        <div class="w-full">
            <div class="default-card p-md-40 p-lg-20 w-full flex-row align-content-center justify-content-between">
                <SubTitle :title="$t('analysisSaleClass')" back-router="report"></SubTitle>
                <el-button type="success" @click="exportSaleClassAnalysis">{{ $t('export') }}</el-button>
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
                            <!--销售分类-->
                            <b-form-group :label="$t('saleClass')" label-for="input-default" class="m-0">
                                <b-form-input v-model="keyword" :placeholder="$t('enterScaleName')"/>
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
                <b-table bordered borderless fixed striped hover :items="tableData" :fields="tableColumns" show-empty
                         :sort-by.sync="sortBy" :sort-desc.sync="sortDesc" no-local-sorting @sort-changed="sortingChanged">
                    <template v-slot:cell(index)="data">
                        {{ data.index + 1 }}
                    </template>
                    <template v-slot:cell(name)="{ item }">
                        <div>
                            {{item.name}}
                            <span v-if="item.isDelete===1" class="color999">({{$t('deleted')}})</span>
                        </div>
                    </template>
                    <template v-slot:head(saleNum)="data">
                        <TextPopoverTips :label="data.label" value="saleClassQuantity" text-tips="mealOrderQuantityTips" />
                    </template>
                    <template v-slot:head(totalAmount)="data">
                        <TextPopoverTips :label="data.label" value="saleClassAmount" text-tips="mealSaleAmountTips" />
                    </template>
                    <template #cell(totalAmount)="{ item }">
                        ${{Number(item.totalAmount/100).toFixed(2)}}
                    </template>
                    <template v-slot:empty>
                        <div class="empty-table">{{$t('noMoreData')}}</div>
                    </template>
                </b-table>
                <Pagination :tableData="tableData" :totalRows="total" @pagination="paginationFun"/>
            </div>
        </div>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option'
import { formatAMPM, timeCount, getDateTimeZone } from '@/utils/time'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { exportFileFun } from '@/utils/export'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import {
    export_report_sale_class_analysis, report_sale_class_list
} from '@/api/modules/report'
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue'

export default {
    components: {
        ShortcutDatePicker,
        TextPopoverTips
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
            tableColumns : [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'name',
                    label: this.$t('saleClassName'),
                    sortable: true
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
        formatAMPM,
        resetSearchBtn() {
            this.keyword = ''
            this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
            this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
            this.mealType = { label: this.$t('all') }
            this.sortBy = 'totalAmount'
            this.sortDesc = true
            this.orderBy = 'totalAmount desc'
            this.getSaleClass()
        },
        searchBtnFun() {
            //当清空时间选择框后，点击搜索赋予选择框初始时间
            if(this.$refs.shortcutDatePicker.dateValue===null){
                this.$refs.shortcutDatePicker.setShortcutValue(this.shortcuts[0])
                this.$refs.shortcutDatePicker.setDataValue(timeCount(0, 1))
            }
            this.pagination.pageNum = 1
            this.getSaleClass()
        },
        exportSaleClassAnalysis() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
                keyword: this.keyword
            }
            export_report_sale_class_analysis(params)
                .then(response => {
                    exportFileFun(response, `${this.$t('analysisSaleClass')}.xlsx`)
                })
        },
        getSaleClass() {
            const data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.mealtype,
                merchantId: this.merchantDetail.merchantId,
                keyword: this.keyword,
                orderBy: this.orderBy,
                pageVO: this.pagination
            }
            report_sale_class_list(data)
                .then((res) => {
                    this.resultData = res
                    this.tableData = res.reportSaleClassAnalysisList.list
                    this.total = res.reportSaleClassAnalysisList.total
                })
        },
        paginationFun(val) {
            this.pagination = val
            this.getSaleClass()
        },
        //当表格排序发生更改时触发
        sortingChanged(ctx) {
            if(ctx.sortDesc) this.orderBy = ctx.sortBy+' desc'
            if(!ctx.sortDesc) this.orderBy = ctx.sortBy+' asc'
            this.getSaleClass()
        }
    },
    created() {
        this.$nextTick(()=>{
            this.getSaleClass()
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
