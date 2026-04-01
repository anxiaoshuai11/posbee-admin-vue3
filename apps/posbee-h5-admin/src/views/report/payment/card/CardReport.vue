<template>
    <div>
        <div class="default-card w-full">
            <div @touchmove.prevent>
                <div class="export-header w-full">
                    <SubTitle :title="$t('cardReport')"></SubTitle>
                </div>
                <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex">
                    <template slot="right" v-if="activeIndex === 0">
                        <el-button style="margin-top: -8px" @click="visible = true">
                            {{ $t('email') }}
                        </el-button>
                        <el-button style="margin-top: -8px" type="success" @click="exportCard">
                            {{ $t('export') }}
                        </el-button>
                        <el-button style="margin-top: -8px" type="primary" v-print="print">
                            {{ $t('printBtn') }}
                        </el-button>
                    </template>
                    <template slot="right" v-if="activeIndex === 1">
                        <el-button style="margin-top: -8px" type="success" @click="exportCustomerCard">
                            {{ $t('export') }}
                        </el-button>
                    </template>
                </Tab>
            </div>
            <FilterSearch
                class="default-card"
                ref="filterSearch"
                :key="'filterSearch' + searchRandom"
                :searchParams="searchParams"
                :search-loading="searchLoading"
                @search="searchBtnFun"
                @reset="resetSearchBtn"
            />
            <div class="default-card p-40 w-full">
                <template v-if="activeIndex === 0">
                    <Overview v-if="isMounted" :data="resultData" :start-time="startTime" :end-time="endTime" :chart-data="chartData" />
                </template>
                <template v-if="activeIndex === 1">
                    <Customer ref="customer" :data="customData" :update-table="sortingChanged" :start-time="startTime" :end-time="endTime" :order-type="searchParams.mealtype" />
                </template>
            </div>
        </div>
        <Modal v-model="visible" :title="$t('sendCardReport')" size="md">
            <b-form-group :label="$t('email')" label-for="input-default" class="mx-20 my-32">
                <validation-provider #default="{ errors }" :name="$t('email')" rules="inputRequired|email" ref="email">
                    <b-form-input v-model="email" :placeholder="$t('placeholder.inputReportEmail')" />
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
            <div class="footer" slot="footer">
                <div>
                    <b-button class="ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="visible = false">
                        {{ $t('cancel') }}
                    </b-button>
                    <b-button type="primary" class="bg-695AFF" @click="sendEmail">
                        {{ $t('send') }}
                    </b-button>
                </div>
            </div>
        </Modal>
    </div>
</template>

<script>
import { shortcuts, reportOption } from '../../option';
import { timeCount } from '@/utils/time';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';
import { exportFileFun } from '@/utils/export';
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue';
import { export_report_card_type, export_report_customer_card, report_card, report_customer_card, send_report_card_email } from '@/api/modules/report';
import CardPie from '@/views/report/payment/card/components/CardPie.vue';
import Overview from '@/views/report/payment/card/components/Overview.vue';
import Customer from '@/views/report/payment/card/components/Customer.vue';
import ShortcutDatePicker from '@/views/report/components/ShortcutDatePicker.vue';
import FilterSearch from '@/views/report/components/FilterSearch.vue';
export default {
    components: {
        ShortcutDatePicker,
        Customer,
        Overview,
        TextPopoverTips,
        FilterSearch,
        CardPie
    },
    mixins: [orderAllStatus],
    data() {
        return {
            showMask: false,
            menuOptions: [...reportOption],
            searchParams: {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                mealType: [''],
                orderWay: [''],
                shortValue: 0
            },
            searchRandom: 0,
            totalText: this.$t('total'),
            storePayText: this.$t('storePay'),
            cardPointText: this.$t('CardPoint'),
            chartData: [],
            resultData: {},
            xAxisData: [],
            tabArr: [{ text: this.$t('overview') }, { text: this.$t('customer') }],
            activeIndex: 0,
            customData: [],
            visible: false,
            email: '',
            print: {
                id: 'printMe',
                preview: false,
                previewTitle: 'print Title', // The title of the preview window. The default is 打印预览
                popTitle: 'good print',
                extraCss: '',
                extraHead: '<meta name="viewport" content="width=device-width, initial-scale=1.0,maximum-scale=1.0, user-scalable=no" >',
                previewBeforeOpenCallback(vue) {
                    console.log('正在加载预览窗口');
                },
                previewOpenCallback(vue) {
                    console.log('已经加载完预览窗口');
                },
                beforeOpenCallback(vue) {
                    vue.printLoading = true;
                    console.log('打开之前');
                },
                openCallback(vue) {
                    vue.printLoading = false;
                    console.log('执行了打印');
                },
                closeCallback(vue) {
                    console.log('关闭了打印工具');
                }
            },
            orderBy: 'totalAmount desc',
            isMounted: false,
            searchLoading: false
        };
    },
    methods: {
        resetSearchBtn() {
            this.keyword = '';
            if (this.activeIndex === 1) this.$refs.customer.reset();
            this.orderBy = 'totalAmount desc';
            this.searchParams = {
                datePicker: timeCount(0, 1),
                shortcuts: shortcuts.map((item) => ({
                    label: `${this.$t(item.text)}`,
                    value: item.value,
                    time: item.valueOf()
                })),
                orderWay: [''],
                mealType: [''],
                shortValue: 0
            };
            this.searchRandom = Math.random();
            setTimeout(() => {
                this.getCardData();
            }, 500);
        },
        searchBtnFun() {
            this.getCardData();
        },
        exportCard() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            export_report_card_type(params).then((response) => {
                exportFileFun(response, `${this.$t('cardReport')}.xlsx`);
            });
        },
        exportCustomerCard() {
            const params = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            export_report_customer_card(params).then((response) => {
                exportFileFun(response, `${this.$t('customerCardReport')}.xlsx`);
            });
        },
        getCardData() {
            let data = {
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                merchantId: this.merchantDetail.merchantId,
                orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : ''
            };
            const requests = [];
            this.searchLoading = true;
            if (this.activeIndex === 0) {
                requests.push(
                    report_card(data).then((res) => {
                        this.resultData = {
                            ...res,
                            refundAmount: (res.refundAmount / 100).toFixed(2),
                            actualAmount: (res.actualAmount / 100).toFixed(2)
                        };
                        this.chartData = res.cardTypeDetailVOList.map((item) => ({
                            ...item,
                            processAmount: (item.processAmount / 100).toFixed(2),
                            refundAmount: (item.refundAmount / 100).toFixed(2),
                            actualAmount: (item.actualAmount / 100).toFixed(2)
                        }));
                    })
                );
            }
            if (this.activeIndex === 1) {
                data = {
                    ...data,
                    orderBy: this.orderBy
                };
                requests.push(
                    report_customer_card(data).then((res) => {
                        this.customData = res;
                    })
                );
            }
            Promise.all(requests)
                .catch(() => {})
                .finally(() => {
                    this.searchLoading = false;
                });
        },
        sendEmail() {
            this.$refs.email.validate().then((result) => {
                if (!result.valid) {
                    return;
                }
                const data = {
                    startTime: this.startTime,
                    endTime: this.endTime,
                    orderType: this.searchParams.mealType && this.searchParams.mealType.length ? this.searchParams.mealType.join(',') : '',
                    merchantId: this.merchantDetail.merchantId,
                    orderChannel: this.searchParams.orderWay && this.searchParams.orderWay.length ? this.searchParams.orderWay.join(',') : '',
                    email: this.email
                };
                send_report_card_email(data).then((res) => {
                    this.$message.success();
                    this.visible = false;
                });
            });
        },
        sortingChanged(desc, by) {
            if (desc) this.orderBy = by + ' desc';
            if (!desc) this.orderBy = by + ' asc';
            this.getCardData();
        }
    },
    created() {
        this.$nextTick(() => {
            this.isMounted = true;
            if (Object.keys(this.$route.params).length > 0) {
                this.searchParams = { ...this.$route.params };
            }
            this.getCardData();
        });
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.email = '';
            }
        },
        activeIndex() {
            this.getCardData();
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[0], format: 'YYYY-MM-DD hh:mm:ss A' });
        },
        endTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.searchParams.datePicker[1], format: 'YYYY-MM-DD hh:mm:ss A' });
        }
    }
};
</script>

<style scoped lang="scss">
@media screen and (max-width: 750px) {
    .p-40 {
        padding: 20px;
    }
}
</style>
