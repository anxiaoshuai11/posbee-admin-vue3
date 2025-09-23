<template>
    <div>
        <b-form class="px-20 pt-20">
            <b-row>
                <b-col lg="5" md="12" sm="12">
                    <b-form-group :label="$t('dayTime')" class="xs-dis-none w-100">
                        <ShortcutDatePicker :datePicker.sync="datePicker" :shortcuts="shortcuts" :shortValue.sync="shortValue" :disabledDays="180" @shortChange="shortChange"></ShortcutDatePicker>
                    </b-form-group>
                </b-col>
                <b-col lg="2" md="6" sm="12">
                    <!--评分-->
                    <b-form-group :label="$t('rating')">
                        <v-select v-model="rating" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="ratingOptions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col lg="2" md="6" sm="12">
                    <!--服务生-->
                    <b-form-group :label="$t('server')">
                        <v-select v-model="server" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="serverOptions" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col lg="3" md="6" sm="12">
                    <!--关键词搜索-->
                    <b-form-group :label="$t('searchKeywords')">
                        <b-form-input v-model="keywords" :placeholder="$t('searchKeywordsPlaceholder')" />
                    </b-form-group>
                </b-col>
                <b-col lg="3" md="6" sm="12" class="d-flex align-items-center">
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94 mr-10" @click="searchBtn">{{ $t('query') }}</b-button>
                    <b-button class="w-94 resetBtn cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{ $t('reset') }}</b-button>
                </b-col>
            </b-row>
        </b-form>
        <b-row class="px-20 mt-20">
            <b-col class="d-flex align-items-center">
                <RatingTotal :starTotal="tableTotal" :data="starData"></RatingTotal>
            </b-col>
        </b-row>

        <div class="px-20 mt-20">
            <p-table :data="tableData" style="width: 100%" :header-cell-style="{ background: '#f3f2f7' }">
                <p-table-column :label="$t('reviewTime')">
                    <template slot-scope="{ row }">
                        {{ Date.intlDateTimeFormat({ timestamp: row.createTime, format: 'MM/DD/YYYY hh:mm:ss A' }) }}
                    </template>
                </p-table-column>
                <p-table-column :label="$t('rating')">
                    <template slot-scope="{ row }">
                        <Star :value="row.star"></Star>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('reviewContent')">
                    <template slot-scope="{ row }">
                        {{ row.comment || '-' }}
                    </template>
                </p-table-column>
                <p-table-column :label="$t('customerName')">
                    <template slot-scope="{ row }">
                        {{ row.customerName || '-' }}
                    </template>
                </p-table-column>
                <p-table-column :label="$t('customerPhone_2')">
                    <template slot-scope="{ row }">
                        {{ row.customerPhone || '-' }}
                    </template>
                </p-table-column>
                <p-table-column :label="$t('server')">
                    <template slot-scope="{ row }">
                        {{ row.waiterName || '-' }}
                    </template>
                </p-table-column>
                <p-table-column :label="$t('orderDate')">
                    <template slot-scope="{ row }">
                        {{ row.orderCode ? Date.intlDateTimeFormat({ timestamp: row.orderTime, format: 'MM/DD/YYYY hh:mm:ss A' }) : '-' }}
                    </template>
                </p-table-column>
                <p-table-column :label="$t('relatedOrderNumber')">
                    <template slot-scope="{ row }">
                        {{ row.orderCode ? `#${row.orderCode}` : '-' }}
                    </template>
                </p-table-column>
            </p-table>
        </div>
        <Pagination :tableData="tableData" :totalRows="tableTotal" @pagination="paginationFun" />
    </div>
</template>
<script>
import { ratingOptionsFun } from '@/dictionary/review.js';
import ShortcutDatePicker from '@/components/ShortcutDatePicker/ShortcutDatePicker.vue';
import { timeCount } from '@/utils/time';
import { shortcuts } from '@/views/report/option';
import { account_employee_list } from '@/api/modules/order';
import { mapState } from 'vuex';
import RatingTotal from './RatingTotal.vue';
import { merchant_review_config_list, merchant_review_star_stats } from '@/api/modules/review';
import Star from './Star.vue';

export default {
    components: {
        ShortcutDatePicker,
        RatingTotal,
        Star
    },
    data() {
        return {
            datePicker: timeCount(0, 1),
            //评分
            rating: ratingOptionsFun()[0],
            ratingOptions: ratingOptionsFun(),
            server: [],
            serverOptions: [],
            keywords: '',
            shortcuts: shortcuts.map((item) => ({
                label: `${this.$t(item.text)}`,
                value: item.value,
                time: item.valueOf()
            })),
            shortValue: 0,
            tableData: [],
            tableTotal: 0,
            pageNum: 1,
            pageSize: 10,
            starData: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'userInfo']),
        startTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.datePicker[0], format: 'MM/DD/YYYY hh:mm:ss A' });
        },
        endTime() {
            return Date.convertToTimeStringInTimezone({ timeString: this.datePicker[1], format: 'MM/DD/YYYY hh:mm:ss A' });
        },
        merchantId() {
            return this.merchantDetail.merchantId || this.userInfo.merchantId;
        }
    },
    created() {
        this.getAccountEmployeeList();
        this.getPageList();
    },
    methods: {
        getAccountEmployeeList() {
            //获取服务生
            account_employee_list({
                merchantId: this.merchantId,
                status: '1,2,4',
                leaveMonth: 3
            }).then((res) => {
                let list = (res || []).map((item) => ({
                    label: item.name,
                    value: item.accountId
                }));
                list.unshift({
                    label: this.$t('all'),
                    value: ''
                });
                this.serverOptions = list;
                this.server = list[0];
            });
        },
        getPageList() {
            let starParams = {
                merchantId: this.merchantDetail.merchantId,
                star: this.rating?.value ? Number(this.rating?.value) : '',
                startTime: this.startTime,
                endTime: this.endTime,
                keyword: this.keywords,
                waiterId: String(this.server?.value || '')
            };
            merchant_review_star_stats(starParams).then((res) => {
                this.starData = res || [];
            });
            let listParams = {
                orderBy: 'create_time desc',
                pageNum: this.pageNum,
                pageSize: this.pageSize,
                ...starParams
            };
            merchant_review_config_list(listParams).then((res) => {
                this.tableData = res.list || [];
                this.tableTotal = res.total || 0;
            });
        },
        searchBtn() {
            this.pageNum = 1;
            this.tableData = [];
            this.tableTotal = 0;
            this.getPageList();
        },
        resetSearchBtn() {
            this.shortValue = 0;
            this.pageNum = 1;
            this.keywords = '';
            this.rating = ratingOptionsFun()[0];
            this.server = this.serverOptions[0];
        },
        paginationFun(val) {
            this.pageNum = val.pageNum;
            this.pageSize = val.pageSize;
            this.getPageList();
        },
        shortChange(val) {
            this.shortValue = val;
        }
    }
};
</script>

<style scoped lang="scss">
.name {
    font-weight: 600;
}
</style>
