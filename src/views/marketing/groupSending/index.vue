<template>
    <div class="market">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('sendMsgCtrl')"></SubTitle>
            </div>
        </div>
        <div class="default-card marketHeader d-flex justify-content-between">
            <div>
                <span class="sendfont">{{ $t('sendDate') }}</span>
                <el-date-picker
                    style="width: 50%"
                    v-model="sendTime"
                    type="daterange"
                    range-separator="-"
                    :start-placeholder="$t('startTime')"
                    :end-placeholder="$t('endTime')"
                    :default-time="['00:00:00', '23:59:59']"
                ></el-date-picker>
                <el-button class="px-24 ml-12" type="primary" @click="search">{{ $t('query') }}</el-button>
                <el-button class="resetBtn cancel-btn ml-16 px-24" @click="resetSearchBtn">{{ $t('reset') }}</el-button>
            </div>
            <el-button class="px-24 ml-12" type="primary" size="small" @click="addMsg">{{ $t('groupSending') }}</el-button>
        </div>
        <div v-loading="loading" class="default-card marketBody">
            <el-table ref="filterTable" :data="tableData.list" style="width: 100%; height: 530px; overflow: auto" :header-cell-style="{ background: '#f3f2f7' }" @sort-change="sortChange">
                <el-table-column type="selection" width="55"></el-table-column>
                <el-table-column :label="$t('SMSContent')" min-width="300">
                    <template #default="scoped">
                        <span :title="scoped.row.content" class="msgContentSpan">{{ scoped.row.content }}</span>
                    </template>
                </el-table-column>
                <el-table-column :label="$t('sendState')" width="120">
                    <template slot-scope="scope">
                        <div :class="{ faild: scope.row.status == 3 }">{{ scope.row.status == 1 ? $t('notSend') : scope.row.status == 2 ? $t('sendSuccess') : $t('sendFail') }}</div>
                    </template>
                </el-table-column>
                <el-table-column prop="sendTime" :formatter="fordata" :label="$t('sendTime')" sortable="custom" width="200" column-key="sendTime"></el-table-column>
                <el-table-column prop="sendNum" align="center" :label="$t('sendNum')" width="120"></el-table-column>
                <el-table-column :label="$t('actions')" width="200">
                    <template slot-scope="scope">
                        <el-button type="text" @click="showDetail(scope.row)">{{ $t('details') }}</el-button>
                        <el-button type="text" @click="sendAgains(scope.row)">{{ $t('sendAgain') }}</el-button>
                    </template>
                </el-table-column>
            </el-table>
            <div class="marketFooter">
                <div>{{ langReplace($t('totalObj'), [tableData.total]) }}</div>
                <el-pagination
                    background
                    layout=" prev, pager, next,sizes"
                    :total="tableData.total"
                    :page-sizes="[10, 25, 50, 100]"
                    :current-page.sync="searchParam.pageNum"
                    :page-size.sync="searchParam.pageSize"
                    @current-change="search"
                    @size-change="search"
                ></el-pagination>
            </div>
        </div>
        <Modal :title="$t('SMSdetail')" v-model="dialogVisible" size="md">
            <MessageDetail :key="dialogKey" />
            <span slot="footer" class="dialog-footer">
                <el-button @click="openSend">{{ $t('sendAgain') }}</el-button>
                <el-button type="primary" @click="dialogVisible = false">{{ $t('confirmBtn') }}</el-button>
            </span>
        </Modal>
        <Modal :title="$t('sendAgain')" v-model="sendAgainDialog" size="md">
            <div class="sendAgainContent">
                <div class="sendAgainContent-header">
                    {{ langReplace($t('sendMsgContent'), [selectDictLabel(sendTypeList, itemObj.sendType) + '(' + itemObj.sendNum + $t('peopleunit') + ')']) }}
                </div>
                <div class="sendAgainContent-body">
                    <div class="msgTitle">{{ $t('SMSContent') }}:</div>
                    <div class="msgContent" v-html="itemObj.contentHtml"></div>
                </div>
            </div>
            <span slot="footer" class="dialog-footer">
                <b-button class="resetBtn ws-noWrp cancel-btn" variant="outline-primary" @click="sendAgainDialog = false">{{ $t('cancel') }}</b-button>
                <SubmitButton class="ml-12" :loading="submitLoading" :text="$t('confirmBtn')" @click="openSend" />
            </span>
        </Modal>
        <div class="sendAddBox" :class="toggleClass">
            <SendAdd :drawer.sync="drawer" :key="sendKey" />
        </div>
        <SendLimitRemind ref="sendLimitRemind" :sendNum="itemObj.sendNum" @submit="confirmSend" />
    </div>
</template>
<script>
import { get_member_sms_list } from '@/api/modules/message';
import SendAdd from './components/sendAdd.vue';
import MessageDetail from './components/messageDetail.vue';
import SendLimitRemind from './components/sendLimitRemind.vue';
import { getRandomKey } from '@/utils/tools';
import { mapState } from 'vuex';
export default {
    components: {
        SendAdd,
        MessageDetail,
        SendLimitRemind
    },
    data() {
        return {
            toggleClass: '',
            drawer: false,
            dialogVisible: false,
            sendAgainDialog: false,
            searchParam: {
                startTime: '',
                endTime: '',
                pageSize: 25,
                pageNum: 1,
                merchantId: null,
                orderBy: 'send_time desc'
            },
            itemObj: {},
            sendKey: 'sendKey',
            loading: false,
            dialogKey: 'dialogKey',
            sendTypeList: [
                { value: 1, label: this.$t('all'), name: this.$t('all'), memberNum: 0 },
                { value: 2, label: this.$t('havePoint'), name: this.$t('havePoint'), memberNum: 0 },
                { value: 3, label: this.$t('noPoint'), name: this.$t('noPoint'), memberNum: 0 },
                { value: 4, label: this.$t('lessThan7'), name: this.$t('lessThan7'), memberNum: 0 },
                { value: 5, label: this.$t('lessThan30'), name: this.$t('lessThan30'), memberNum: 0 },
                { value: 6, label: this.$t('moreThan30'), name: this.$t('moreThan30'), memberNum: 0 },
                { value: 7, label: this.$t('moreThan60'), name: this.$t('moreThan60'), memberNum: 0 },
                { value: 8, label: this.$t('moreThan90'), name: this.$t('moreThan90'), memberNum: 0 }
            ],
            submitLoading: false
        };
    },
    computed: {
        ...mapState('message', ['list', 'monthSendNum']),
        ...mapState('user', ['merchantDetail']),
        tableData() {
            return this.list;
        },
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
    watch: {
        drawer: {
            handler(val) {
                this.toggleClass = val ? 'showPopup' : '';
                if (!val) {
                    this.search();
                }
            }
        }
    },
    mounted() {
        this.search();
    },
    methods: {
        resetSearchBtn() {
            this.sendTime = [];
            this.search();
        },
        filterHandler(value, row, column) {
            const property = column['property'];
            return row[property] === value;
        },
        async showDetail(item) {
            this.itemObj = item;
            await this.$store.dispatch('message/getDetail', item.taskId);

            this.dialogVisible = true;
        },
        async sendAgains(item) {
            this.itemObj = item;
            await this.getMemberNum();
            this.submitLoading = false;
            this.sendAgainDialog = true;
        },
        //获取会员范围人数
        async getMemberNum() {
            const res = await get_member_sms_list({
                merchantId: this.merchantDetail.merchantId
            });
            this.sendTypeList.forEach((item1) => {
                const match = res.find((item2) => item2.type === item1.value);
                if (match) {
                    item1.memberNum = match.num;
                }
            });
        },
        addMsg() {
            this.sendKey = getRandomKey(5);
            this.drawer = true;
        },
        async search() {
            this.loading = true;
            const param = {
                startTime: this.searchParam.startTime ? Date.localTimestampToTimezone({ timestamp: this.searchParam.startTime }) : null,
                endTime: this.searchParam.endTime ? Date.localTimestampToTimezone({ timestamp: this.searchParam.endTime }) : null,
                pageSize: this.searchParam.pageSize,
                pageNum: this.searchParam.pageNum,
                merchantId: this.merchantDetail.merchantId,
                orderBy: this.searchParam.orderBy
            };
            await this.$store.dispatch('message/getList', param);
            this.$store.dispatch('message/getMonthSendNum', { merchantId: this.merchantDetail.merchantId });
            this.loading = false;
        },
        openSend() {
            const monthSmsTotal = this.monthSendNum + this.itemObj.sendNum;
            if (monthSmsTotal > 100) {
                this.$refs.sendLimitRemind.visible = true;
            } else {
                this.confirmSend();
            }
        },
        async confirmSend() {
            if (this.submitLoading) {
                return;
            }
            this.submitLoading = true;
            this.$refs.sendLimitRemind.submitLoading = true;
            await this.$store.dispatch('message/sendAgain', this.itemObj.taskId);
            this.submitLoading = false;
            this.$refs.sendLimitRemind.submitLoading = false;
            this.$refs.sendLimitRemind.visible = false;
            this.$message.success();
            this.sendAgainDialog = false;
            this.dialogVisible = false;
            this.search();
        },
        closeDrawer() {
            //初始化form
            this.$store.commit('message/SET_MESSAGE_INFO', {
                content: '', //短信内容
                sendTime: new Date(), //发送时间
                sendType: 1, //会员范围
                startDate: null, //定时日期
                startTime: null //定时时间
            });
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

    .marketHeader {
        padding: 21px;

        .sendfont {
            margin-right: 13px;
        }

        .btns {
            margin-left: 10px;
        }
    }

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

::v-deep .el-dialog {
    min-width: 500px;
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
</style>
