<template>
    <div class="market">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('mmsCtrl')"></SubTitle>
            </div>
        </div>
        <div class="default-card p-20">
            <b-row>
                <b-col lg="8" md="7" sm="12">
                    <label class="font-small-4 mr-12">{{ $t('sendDate') }}</label>
                    <el-date-picker
                        style="max-width: 400px"
                        v-model="sendTime"
                        type="daterange"
                        range-separator="-"
                        :start-placeholder="$t('startTime')"
                        :end-placeholder="$t('endTime')"
                        :default-time="['00:00:00', '23:59:59']"
                    ></el-date-picker>
                    <div class="d-inline-block">
                        <b-button class="px-24 ml-12" variant="primary" @click="search">{{ $t('query') }}</b-button>
                        <b-button class="cancel-btn ml-16 px-24" variant="outline-secondary" @click="resetSearchBtn">{{ $t('reset') }}</b-button>
                    </div>
                </b-col>
                <b-col lg="2" md="3" sm="12">
                    <div class="d-flex justify-content-end sendMsgNumber">
                        <span>{{ $t('realSendMsg') }}：</span>
                        <span>{{ mmsNumber }}</span>
                    </div>
                </b-col>
                <b-col lg="2" md="2" sm="12">
                    <div class="d-flex justify-content-end">
                        <b-button class="px-24" variant="primary" size="small" @click="addMsg">{{ $t('sendMms') }}</b-button>
                    </div>
                </b-col>
            </b-row>
        </div>
        <div v-loading="loading" class="default-card marketBody">
            <p-table ref="filterTable" :data="tableData" style="width: 100%; height: 530px; overflow: auto" :header-cell-style="{ background: '#f3f2f7' }" @sort-change="sortChange">
                <p-table-column type="selection" width="55"></p-table-column>
                <p-table-column :label="$t('MMSContent')" min-width="300">
                    <template #default="scoped">
                        <span :title="scoped.row.content" class="msgContentSpan">{{ scoped.row.content }}</span>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('sendState')" width="120">
                    <template slot-scope="scope">
                        <div :class="{ faild: scope.row.status == 3 }">{{ scope.row.status == 1 ? $t('notSend') : scope.row.status == 2 ? $t('sendSuccess') : $t('sendFail') }}</div>
                    </template>
                </p-table-column>
                <p-table-column prop="sendTime" :formatter="fordata" :label="$t('sendTime')" sortable="custom" width="200" column-key="sendTime"></p-table-column>
                <p-table-column prop="sendNum" align="center" :label="$t('sendNum')" width="120"></p-table-column>
                <p-table-column :label="$t('actions')" width="200">
                    <template slot-scope="scope">
                        <b-button variant="flat-primary" class="p-0" @click="showDetail(scope.row)">{{ $t('details') }}</b-button>
                    </template>
                </p-table-column>
            </p-table>
            <Pagination :tableData="tableData" :totalRows="tableTotal" @pagination="paginationFun" />
        </div>
        <Modal :title="$t('MMSdetail')" v-model="dialogVisible" size="md">
            <MessageDetail :key="dialogKey" />
            <span slot="footer" class="dialog-footer">
                <b-button variant="primary" @click="dialogVisible = false">{{ $t('confirmBtn') }}</b-button>
            </span>
        </Modal>
        <SendAddPopup ref="sendAddPopup" @pageList="search" />
        <SendLimitRemind ref="sendLimitRemind" :sendNum="itemObj.sendNum" @submit="confirmSend" />
    </div>
</template>
<script>
import SendAddPopup from './components/SendAddPopup.vue';
import MessageDetail from './components/MessageDetail.vue';
import SendLimitRemind from './components/SendLimitRemind.vue';
import { mapState } from 'vuex';
import { get_msg_list } from '@/api/modules/message';
import { get_sms_number } from '@/api/modules/marketing';
export default {
    components: {
        SendAddPopup,
        MessageDetail: MessageDetail,
        SendLimitRemind: SendLimitRemind
    },
    data() {
        return {
            dialogVisible: false,
            searchParam: {
                startTime: '',
                endTime: '',
                pageSize: 10,
                pageNum: 1,
                merchantId: null,
                orderBy: 'send_time desc'
            },
            itemObj: {},
            loading: false,
            dialogKey: 'dialogKey',
            tableData: [],
            tableTotal: 0,
            mmsNumber: 0
        };
    },
    computed: {
        ...mapState('message', ['monthSendNum']),
        ...mapState('user', ['merchantDetail']),
        sendTime: {
            get() {
                return [this.searchParam.startTime, this.searchParam.endTime];
            },
            set(val) {
                const startTime = val && val.length ? val[0].getTime() : '';
                const endTime = val && val.length ? val[1].getTime() : '';
                this.searchParam.startTime = startTime;
                this.searchParam.endTime = endTime;
                // [this.searchParam.startTime, this.searchParam.endTime] = val
            }
        }
    },
    mounted() {
        this.search();
    },
    methods: {
        getSmsNumber() {
            get_sms_number({
                merchantId: this.merchantDetail.merchantId,
                startTime: this.searchParam.startTime,
                endTime: this.searchParam.endTime,
                type: 2
            }).then((res) => {
                this.mmsNumber = res;
            });
        },
        resetSearchBtn() {
            this.sendTime = [];
            this.search();
        },
        async showDetail(item) {
            try {
                this.itemObj = item;
                await this.$store.dispatch('message/getDetail', item.taskId);
                this.dialogVisible = true;
            } catch (error) {
                console.error('获取详情失败:', error);
                this.$message.error('获取详情失败，请重试');
            }
        },
        addMsg() {
            this.$refs.sendAddPopup.visible = true;
        },
        search() {
            this.tableTotal = 0;
            this.searchParam.pageNum = 1;
            this.getPageList();
            this.getSmsNumber();
        },
        getPageList() {
            if (this.loading) {
                return;
            }
            this.loading = true;
            const params = {
                type: 2,
                startTime: this.searchParam.startTime ? Date.localTimestampToTimezone({ timestamp: this.searchParam.startTime }) : null,
                endTime: this.searchParam.endTime ? Date.localTimestampToTimezone({ timestamp: this.searchParam.endTime }) : null,
                pageSize: this.searchParam.pageSize,
                pageNum: this.searchParam.pageNum,
                merchantId: this.merchantDetail.merchantId,
                orderBy: this.searchParam.orderBy
            };
            get_msg_list(params)
                .then((res) => {
                    this.tableData = res.list || [];
                    this.tableTotal = res.total || 0;
                    this.$store.dispatch('message/getMonthSendNum', { merchantId: this.merchantDetail.merchantId });
                })
                .finally(() => {
                    this.loading = false;
                });
        },
        paginationFun(val) {
            this.searchParam.pageSize = val.pageSize;
            this.searchParam.pageNum = val.pageNum;
            this.getPageList();
        },
        async confirmSend({ showSubmitLoading }) {
            showSubmitLoading && showSubmitLoading(true);
            await this.$store.dispatch('message/sendAgain', this.itemObj.taskId);
            showSubmitLoading && showSubmitLoading(false);
            this.$refs.sendLimitRemind.visible = false;
            this.$message.success();
            this.dialogVisible = false;
            this.search();
        },
        //格式化时间
        fordata(row) {
            return Date.intlDateTimeFormat({ timestamp: row.sendTime, format: 'MM/DD/YYYY hh:mm a' });
        },
        sortChange(val) {
            this.searchParam.orderBy = val.order == 'ascending' ? 'send_time asc' : 'send_time desc';
            this.search();
        }
    }
};
</script>
<style lang="scss" scoped>
.market {
    display: flex;
    flex-direction: column;
    flex: 1;

    .marketBody {
        margin-top: 20px;
        padding: 5px;
        flex: 1;

        .msgContentSpan {
            display: -webkit-box;
            text-overflow: ellipsis;
            overflow: hidden;
            -webkit-line-clamp: 1;
            -webkit-box-orient: vertical;
            white-space: pre-line;
        }

        .faild {
            color: red;
        }
    }

    .marketFooter {
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 15px 20px;
    }
}

.sendAgainContent {
    padding: 0 30px;

    &-header {
        font-weight: bolder;
    }

    &-body {
        margin-top: 30px;

        .msgTitle {
        }

        .msgContent {
            font-size: 16px;
            margin-top: 10px;
            font-weight: bolder;
            word-wrap: break-word;
        }
    }
}
.sendAddBox {
    width: 100vw;
    height: 100vh;
    position: fixed;
    top: 100vh;
    left: 0;
    z-index: 1040;
    transition: all 500ms;
}
.showPopup {
    top: 0;
}

.sendMsgNumber {
    color: #333333;
    font-weight: bold;
    margin-top: 5px;
    font-size: 16px;
}
</style>
