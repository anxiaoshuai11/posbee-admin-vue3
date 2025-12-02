<template>
    <div class="market">
        <div class="w-100 mb-12 d-flex align-items-center">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('enoughMoneySend')"></SubTitle>
            </div>
        </div>
        <div class="default-card p-20 d-flex justify-content-between align-items-center">
            <b-row class="align-items-center">
                <b-col cols="12" md="4" sm="12">
                    <!--活动名称-->
                    <b-form-group :label="$t('activityName')" label-for="input-default">
                        <b-form-input class="w-200" v-model="keyWord" :placeholder="$t('pleaseEnter')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4" sm="12">
                    <!--状态-->
                    <b-form-group :label="$t('status')" label-for="input-default">
                        <v-select
                            class="w-200"
                            v-model="state"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            :clearable="false"
                            :placeholder="$t('all')"
                            :options="stateTabs"
                            :reduce="(option) => option.value"
                        />
                    </b-form-group>
                </b-col>
                <b-col cols="12" md="4" sm="12">
                    <div class="d-flex">
                        <!--查询-->
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="mr-10 px-md-16 px-lg-24" @click="getList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn px-md-16 px-lg-24 cancel-btn" variant="outline-primary" @click="reset">{{ $t('reset') }}</b-button>
                    </div>
                </b-col>
            </b-row>
            <b-row>
                <b-col>
                    <div class="d-flex">
                        <!--创建Happy Hour-->
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="creatFun">
                            {{ $t('createPromotion') }}
                        </b-button>
                    </div>
                </b-col>
            </b-row>
        </div>
        <div class="position-relative mt-20" v-loading="loading">
            <b-table
                :items="tableData"
                responsive
                :fields="tableColumns"
                show-empty
                primary-key="id"
                hover
                :empty-text="$t('tableNoData')"
                no-sort-reset
                :sort-by.sync="sortBy"
                :sort-desc.sync="sortDesc"
                no-local-sorting
            >
                <template #cell(enName)="{ item }">
                    <div class="w-184 text-ellipsis">{{ item.enName }}</div>
                </template>
                <template #cell(zhName)="{ item }">
                    <div class="w-184 text-ellipsis">{{ item.zhName }}</div>
                </template>

                <template #cell(discountRate)="{ item }">{{ formatDiscountRate(item.minimumSpendAmountList) }}</template>
                <template #cell(activityWeeks)="{ item }">
                    <div style="min-width: 130px">
                        {{ formatWeekDays(JSON.parse(item.activityWeeks)) }}
                    </div>
                </template>
                <template #cell(activityTimes)="{ item }">
                    <div style="min-width: 136px">
                        {{ Date.intlDateTimeFormat({ timestamp: JSON.parse(item.activityTimes)[0].startTime, format: 'hh:mm a' }) }} -
                        {{ Date.intlDateTimeFormat({ timestamp: JSON.parse(item.activityTimes)[0].endTime, format: 'hh:mm a' }) }}
                    </div>
                </template>
                <template #cell(startEnd)="{ item }">
                    <div style="min-width: 180px">
                        {{ Date.intlDateTimeFormat({ timestamp: item.startDay, format: 'MM/DD/YYYY' }) }} -
                        {{ item.alwaysEnable ? $t('longTerm') : Date.intlDateTimeFormat({ timestamp: item.endDay, format: 'MM/DD/YYYY' }) }}
                    </div>
                </template>
                <template #cell(activityEnable)="{ item }">
                    <div style="min-width: 60px">
                        {{ item.activityEnable ? $t('enable') : $t('deactivate') }}
                    </div>
                </template>

                <template #cell(actions)="{ item }">
                    <div class="ws-noWrp">
                        <b-button variant="flat-primary" class="p-0 mr-10" @click="editFun(item)">{{ $t('edit') }}</b-button>
                        <b-button variant="flat-primary" class="p-0 mr-10" @click="copyFun(item)">{{ $t('copy') }}</b-button>
                        <b-button variant="flat-primary" class="p-0" @click="delFun(item)">{{ $t('delete') }}</b-button>
                    </div>
                </template>
            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
        </div>
    </div>
</template>
<script>
import { enough_money_send_page, enough_money_send_remove } from '@/api/modules/happyHour.js';
import { mapState } from 'vuex';
export default {
    components: {},
    data() {
        return {
            loading: false,
            keyWord: '',
            state: '',
            stateTabs: [
                { value: 1, label: this.$t('enable') },
                { value: 0, label: this.$t('deactivate') }
            ],
            tableData: [],
            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            totalRows: 0,
            //排序类型
            sortBy: 'createTime',
            //默认降序
            sortDesc: true,
            tableColumns: [
                { key: 'enName', label: this.$t('enName'), i18Label: 'enName' },
                { key: 'zhName', label: this.$t('zhName'), i18Label: 'zhName' },

                { key: 'discountRate', label: this.$t('minimumSpend'), i18Label: 'minimumSpend' },
                { key: 'activityWeeks', label: this.$t('weekdays'), i18Label: 'weekdays' },
                { key: 'activityTimes', label: this.$t('timePeriod'), i18Label: 'timePeriod' },
                { key: 'startEnd', label: this.$t('startEndDate'), i18Label: 'startEndDate' },
                { key: 'activityEnable', label: this.$t('status'), i18Label: 'status' },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },

    mounted() {
        this.getList();
    },
    methods: {
        //查询列表
        getList() {
            this.loading = true;
            let data = {
                condition: {
                    merchantId: this.merchantDetail.merchantId,
                    activityEnable: this.state,
                    keyWord: this.keyWord
                },
                orders: [
                    {
                        asc: false,
                        column: 'createTime'
                    }
                ],
                ...this.pagination
            };
            enough_money_send_page(data)
                .then((res) => {
                    if (res) {
                        this.tableData = res.list || [];
                        this.totalRows = res.total || 0;
                    }
                })
                .finally(() => {
                    this.loading = false;
                });
        },
        //创建
        creatFun() {
            this.$router.push({ name: 'enoughMoneySendCreate' });
        },
        //编辑
        editFun(item) {
            this.$router.push({ name: 'enoughMoneySendCreate', query: { id: item.id } });
        },
        //复制
        copyFun(item) {
            this.$router.push({ name: 'enoughMoneySendCreate', query: { id: item.id, copy: 1 } });
        },
        //删除
        delFun(item) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                //确认删除
                content: this.$t('confirm.delete'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    const params = {
                        ids: [item.id],
                        merchantId: this.merchantDetail.merchantId
                    };
                    enough_money_send_remove(params).then((res) => {
                        showSubmitLoading(false);
                        this.$message.success();
                        this.getList();
                        hideModal();
                    });
                }
            });
        },
        reset() {
            this.keyWord = '';
            this.state = '';
        },
        paginationFun(val) {
            this.pagination = val;
            this.getList();
        },
        formatWeekDays(days) {
            const map = {
                1: this.$t('mon'),
                2: this.$t('tue'),
                3: this.$t('wed'),
                4: this.$t('thu'),
                5: this.$t('fri'),
                6: this.$t('sat'),
                7: this.$t('sun')
            };

            // 判断是不是全包含
            if (days.length == 7) {
                return this.$t('everyDay');
            }

            return days
                .sort((a, b) => a - b) // 排序，保证顺序
                .map((d) => map[d])
                .join('、');
        },
        formatDiscountRate(minimumSpendAmountList) {
            let result = '';
            minimumSpendAmountList.forEach((item, index) => {
                result += '$' + item / 100 + (index !== minimumSpendAmountList.length - 1 ? '/' : '');
            });
            return result;
        }
    }
};
</script>
<style lang="scss" scoped>
.text-ellipsis {
    overflow: hidden; /* 溢出隐藏 */
    white-space: nowrap; /* 不换行 */
    text-overflow: ellipsis; /* 超出显示省略号 */
}
</style>
