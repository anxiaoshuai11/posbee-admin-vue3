<template>
    <div class="p-20">
        <DataStatistics :statistics="emailStatistics"></DataStatistics>
        <b-row class="mt-28">
            <b-col lg="2" md="3" sm="12">
                <label class="font-small-4">{{ $t('status') }}</label>
                <v-select v-model="status" :options="statusOptions" :clearable="false"></v-select>
            </b-col>
            <!--第一期先不做-->
            <!--<b-col lg="2" md="3" sm="12">
                <label class="font-small-4">{{ $t('moneyOrNot') }}</label>
                <v-select v-model="type" :options="typeOptions" :clearable="false"></v-select>
            </b-col>-->
            <b-col lg="3" md="3" sm="12">
                <label class="font-small-4">{{ $t('sendDate') }}</label>
                <div class="w-full d-flex flex-grow-1">
                    <!--开始日期 / 结束日期-->
                    <el-date-picker
                        v-model="datePicker"
                        type="daterange"
                        align="right"
                        :start-placeholder="$t('startDate')"
                        :end-placeholder="$t('endDate')"
                        format="yyyy-MM-dd"
                        :default-time="['00:00:00', '23:59:59']"
                    ></el-date-picker>
                </div>
            </b-col>
            <b-col lg="4" md="4" sm="12" class="d-flex align-items-end justify-content-start">
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="mr-12" @click="searchFun">
                    {{ $t('query') }}
                </b-button>
                <b-button class="cancel-btn" @click="resetFun" variant="outline-primary">{{ $t('reset') }}</b-button>
            </b-col>
        </b-row>
        <p-table class="mt-24" :data="tableData" style="width: 100%" :max-height="530" :header-cell-style="{ background: '#f3f2f7' }" @sort-change="">
            <p-table-column :label="$t('campaignName')" prop="campaignName">
                <template slot-scope="scope">
                    <b-link @click="actionFun('edit', scope.row)">
                        {{ scope.row.campaignName || $t('notProvided') }}
                    </b-link>
                </template>
            </p-table-column>
            <p-table-column :label="$t('status')">
                <template slot-scope="scope">
                    <div>{{ setStatusFun(scope.row) }}</div>
                </template>
            </p-table-column>
            <p-table-column prop="sendDate" :label="$t('sendDateTime')">
                <template slot-scope="scope">
                    <div>{{ setDateFun(scope.row) }}</div>
                </template>
            </p-table-column>
            <p-table-column prop="delivered" align="center" :label="$t('deliveredNumber')">
                <template slot-scope="scope">
                    <div>{{ scope.row.delivered || '--' }}</div>
                </template>
            </p-table-column>
            <p-table-column prop="opened" align="center" :label="$t('openedNumber')">
                <template slot-scope="scope">
                    <div>{{ scope.row.opened || '--' }}</div>
                </template>
            </p-table-column>
            <p-table-column :label="$t('actions')" width="200">
                <template slot-scope="scope">
                    <b-button variant="flat-primary" class="p-0 mr-1" @click="actionFun('edit', scope.row)">{{ $t('details') }}</b-button>
                    <b-button variant="flat-primary" class="p-0 mr-1" @click="actionFun('copy', scope.row)">{{ $t('copy') }}</b-button>
                    <b-button variant="flat-primary" class="p-0" v-if="scope.row.emailStatus === 3" @click="deleteEmailFun(scope.row)">{{ $t('delete') }}</b-button>
                </template>
            </p-table-column>
        </p-table>
        <Pagination :tableData="tableData" :totalRows="tableTotal" :pageNum="pagination.pageNum" :pageSize="pagination.pageSize" @pagination="paginationFun" />
    </div>
</template>

<script>
import DataStatistics from './DataStatistics.vue';
import { emailCampaignStatusOptions, emailTypeOptionsFun } from '@/dictionary/email';
import { email_batch_draft_delete, email_batch_record_list, email_batch_statistics } from '@/api/modules/email';
import { mapState } from 'vuex';

export default {
    components: {
        DataStatistics
    },
    data() {
        return {
            statusOptions: emailCampaignStatusOptions(),
            typeOptions: emailTypeOptionsFun(),
            //邮件类型
            type: emailTypeOptionsFun()[0],
            //邮件状态
            status: emailCampaignStatusOptions()[0],
            datePicker: [],
            tableData: [],
            tableTotal: 0,
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            //搜索loading
            searchLoading: false,
            //统计数据
            emailStatistics: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.getEmailBatchRecordList();
        //获取统计数据
        email_batch_statistics({ merchantId: this.merchantDetail.merchantId }).then((res) => {
            this.emailStatistics = res || {};
        });
        this.$bus.$on('updateEmailBatchRecordList', this.getEmailBatchRecordList);
    },
    beforeDestroy() {
        this.$bus.$off('updateEmailBatchRecordList', this.getEmailBatchRecordList);
    },
    methods: {
        paginationFun(val) {
            this.pagination.pageSize = val.pageSize;
            this.pagination.pageNum = val.pageNum;
            this.getEmailBatchRecordList();
        },
        searchFun() {
            this.pagination.pageNum = 1;
            this.getEmailBatchRecordList();
        },
        getEmailBatchRecordList() {
            let startDate = this.datePicker[0] ? Date.localTimestampToTimezone({ timestamp: this.datePicker[0].getTime() }) : '';
            let endDate = this.datePicker[1] ? Date.localTimestampToTimezone({ timestamp: this.datePicker[1].getTime() }) : '';
            let params = {
                condition: {
                    emailStatus: this.status.value,
                    merchantId: this.merchantDetail.merchantId,
                    startDate,
                    endDate,
                    emailType: this.type.value
                },
                pageNum: this.pagination.pageNum,
                pageSize: this.pagination.pageSize
            };
            email_batch_record_list(params).then((res) => {
                this.tableData = res.list || [];
                this.tableTotal = res.total || 0;
            });
        },
        //获取统计数据
        setStatusFun(row) {
            let status = this.statusOptions.find((item) => item.value === row.emailStatus);
            return status?.label || '--';
        },
        resetFun() {
            this.type = emailTypeOptionsFun()[0];
            this.status = emailCampaignStatusOptions()[0];
            this.datePicker = [];
        },
        deleteEmailFun(row) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('tips'),
                content: this.$t('confirm.delete'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    email_batch_draft_delete({ id: row.id })
                        .then(() => {
                            hideModal();
                            this.getEmailBatchRecordList();
                            this.$message.success();
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                }
            });
        },
        actionFun(action, row) {
            // copy 操作或草稿状态都打开编辑弹窗
            if (action === 'copy' || row.emailStatus === 3) {
                this.$emit('openEmailBuilderPopup', { action, id: row.id });
                return;
            }

            // 其他情况跳转到详情页
            this.$router.push({
                path: '/marketing/email/details',
                query: {
                    id: row.id
                }
            });
        },
        setDateFun(row) {
            //如果是草稿则不显示时间
            if (row.emailStatus === 3) {
                return '--';
            }
            return row.sendDate ? Date.intlDateTimeFormat({ timestamp: row.sendDate, format: 'MM/DD/YYYY hh:mm A' }) : '--';
        }
    }
};
</script>
<style scoped lang="scss"></style>
