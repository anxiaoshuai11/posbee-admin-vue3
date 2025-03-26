<template>
    <div class="preList">
        <b-form class="preList--searchWrp">
            <b-row>
                <b-col cols="12" sm="12" md="5" lg="2" xl="3">
                    <!--客户信息-->
                    <b-form-group :label="$t('customerInfo')" label-for="input-default">
                        <b-form-input v-model="keyword" :placeholder="$t('placeholder.nameMobileAndOrder')" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" sm="12" md="3" lg="2" xl="2">
                    <!--订单状态-->
                    <b-form-group :label="$t('orderStatus')" label-for="input-default">
                        <v-select v-model="orderStatus" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="orderStatusOption" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" sm="12" md="3" lg="2" xl="2">
                    <!--来源渠道-->
                    <b-form-group :label="$t('source')" label-for="input-default">
                        <v-select v-model="source" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="sourceOption" :clearable="false" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" sm="12" md="5" lg="2" xl="2" class="picker-container">
                    <!-- <MobileDatePicker ref="MobileDatePicker" class="lg-dis-none md-dis-none sm-dis-none" @change="mobileDateChange">
                    </MobileDatePicker> -->
                    <!--预约时间-->
                    <b-form-group :label="$t('reservationTime')" label-for="input-default" class="xs-dis-none">
                        <!--开始日期 /结束日期 -->
                        <el-date-picker
                            v-model="datePicker"
                            type="daterange"
                            align="right"
                            :start-placeholder="$t('startDate')"
                            :end-placeholder="$t('endDate')"
                            format="yyyy-MM-dd"
                            :default-time="['00:00:00', '23:59:59']"
                        ></el-date-picker>
                    </b-form-group>
                </b-col>
                <b-col cols="12" sm="12" md="4" lg="4" xl="2">
                    <div class="d-flex justify-content-end pt-24 ml-lg-4 ml-md-1 ml-sm-0">
                        <!--查询-->
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="queryList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn w-94 cancel-btn" variant="outline-primary" @click="resetSearchBtn">{{ $t('reset') }}</b-button>
                    </div>
                </b-col>
            </b-row>
            <b-row></b-row>
        </b-form>
        <!--table容器-->
        <div class="preList--tableCard mt-1">
            <div class="preList--tableCard--header">
                <b-tabs>
                    <b-tab
                        :title-item-class="['w-lg-112', 'w-sm-98', 'w-sm-90']"
                        :title="item.title"
                        :active="item.active"
                        @click="changeTableTab(index)"
                        v-for="(item, index) in statusTabs"
                        :key="index"
                    ></b-tab>
                </b-tabs>
            </div>
            <Table :tableData="tableData" :totalRows="totalRows"></Table>
        </div>
    </div>
</template>

<script>
import Table from './components/Table';
import TableSet from '@/components/TableSet/TableSet';
import { mapState } from 'vuex';
import { get_pre_list } from '@/api/modules/pre';

export default {
    components: {
        Table,
        TableSet
    },
    data() {
        return {
            datePicker: [],
            keyword: '',
            orderStatus: { label: this.$t('allStates'), value: '' },
            source: { label: this.$t('allSource'), value: '' },
            statusTabs: [
                //全部记录
                { status: '1,2,3,4,,5,6,7,8,9,10', title: this.$t('totalRecord'), active: true },
                //预约中
                { status: '1', title: this.$t('hasReserved'), active: false },
                //已入座
                { status: '6', title: this.$t('seated'), active: false },
                //已过号
                { status: '9', title: this.$t('missd'), active: false },
                //已取消
                { status: '2,3', title: this.$t('cancelled'), active: false }
            ],
            //渠道
            sourceOption: [
                { label: this.$t('allSource'), value: '' },
                { label: 'H5', value: '1' },
                { label: 'KIOSK', value: '2' },
                { label: 'PAD', value: '3' },
                { label: 'Google', value: '4' },
                { label: 'Apple Maps', value: '5' }
            ],
            //订单状态
            orderStatusOption: [
                { label: this.$t('allStates'), value: '' },
                { label: this.$t('hasReserved'), value: '1' },
                { label: this.$t('seated'), value: '6' },
                { label: this.$t('missd'), value: '9' },
                { label: this.$t('cancelled'), value: '2,3' }
            ],

            tableData: [],

            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            //列表的排序
            orderby: 4,
            totalRows: 0
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        joinType() {
            let obj = this.sourceOption.find((item) => item.label === this.source.label);
            return obj ? obj.value : '';
        },
        status() {
            let obj = this.orderStatusOption.find((item) => item.label === this.orderStatus.label);
            return obj?.value || '';
        },
        tabsStatus() {
            let obj = this.statusTabs.find((item) => item.active);
            return obj?.status || '1,2,3,4,,5,6,7,8';
        },
        startTime() {
            if (this.datePicker?.length) {
                return Date.localTimestampToTimezone({ timestamp: this.datePicker[0]?.getTime() });
            }
            return '';
        },
        endTime() {
            if (this.datePicker?.length) {
                return Date.localTimestampToTimezone({ timestamp: this.datePicker[1]?.getTime() });
            }
            return '';
        }
    },
    mounted() {
        this.getOption();
        this.getPreList();
        //全局定义更新等位列表的方法
        this.$bus.$on('updatePreList', (pagination, sort) => {
            if (pagination) {
                this.pagination = pagination;
            }
            if (sort) {
                this.orderby = sort;
            }
            this.getPreList(this.status);
        });
    },
    beforeDestroy() {
        this.$bus.$off('updatePreList');
    },
    methods: {
        mobileDateChange(val) {
            if (val.hasOwnProperty('beginDate') || val.hasOwnProperty('endDate')) {
                this.datePicker = [val.beginDate, val.endDate];
            }
        },
        changeTableTab(index) {
            this.statusTabs = this.statusTabs.map((item, i) => {
                item.active = false;
                if (index === i) {
                    item.active = true;
                    this.pagination.pageNum = 1;
                    this.getPreList(item.status);
                }
                return item;
            });
        },
        getOption() {
            //保存订单状态
            this.$store.commit('pre/SET_ORDER_STATUS_OPTION', this.orderStatusOption);
            //保存来源渠道
            this.$store.commit('pre/SET_SOURCE_OPTION', this.sourceOption);
        },

        getPreList(status) {
            let params = {
                merchantId: this.merchantDetail.merchantId,
                keyword: this.keyword,
                status: status ? status : this.status ? this.status : this.tabsStatus,
                joinType: this.joinType,
                //1->预约时间升序 2->预约时间降序 3->创建时间升序 4->创建时间降序
                sort: this.orderby,
                startTime: this.startTime,
                endTime: this.endTime,
                pageVO: {
                    ...this.pagination
                }
            };
            get_pre_list(params).then((res) => {
                const { reservationVOList } = res;
                if (reservationVOList) {
                    this.tableData = reservationVOList.list;
                    this.totalRows = reservationVOList.total || 0;
                }
            });
        },
        queryList() {
            //查询状态的tabs是否包含其中,实现联动
            let obj = this.statusTabs.some((item) => item.status === this.status);
            if (obj) {
                this.statusTabs = this.statusTabs.map((item) => {
                    item.active = item.status === this.status;
                    return item;
                });
            } else {
                this.statusTabs = this.statusTabs.map((item, index) => {
                    item.active = index === 0;
                    return item;
                });
            }
            this.getPreList();
        },
        resetSearchBtn() {
            this.orderStatus = { label: this.$t('allStates'), value: '' };
            this.source = { label: this.$t('allSource'), value: '' };
            this.datePicker = [];
            this.keyword = '';
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep.app-content {
    padding: 0;
}

.preList {
    width: 100%;

    &--searchWrp {
        width: 100%;
        padding: 32px 24px;
        background-color: #ffffff;
    }

    &--tableCard {
        width: 100%;
        background-color: #ffffff;
        padding: 20px 0 0;

        &--header {
            width: 100%;
            display: flex;
            justify-content: space-between;
            padding: 0 24px;
            box-sizing: border-box;
        }
    }
}
.picker-container {
    display: flex;
    flex-grow: 1; /* 让 el-date-picker 撑满父元素的宽度 */
}
::v-deep .el-date-editor {
    width: 100% !important;
}
.resetBtn {
    margin-left: 20px;
}
</style>
