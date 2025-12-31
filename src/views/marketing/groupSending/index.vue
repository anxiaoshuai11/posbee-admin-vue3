<template>
    <div class="market">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('sendMsgCtrl')"></SubTitle>
            </div>
        </div>
        <div class="default-card p-20">
            <b-row>
                <b-col lg="8" md="6" sm="12">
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
                        <span>{{ smsNumber }}</span>
                    </div>
                </b-col>
                <b-col lg="2" md="3" sm="12">
                    <div class="d-flex justify-content-end">
                        <b-button class="px-24 ml-12" variant="primary" size="small" @click="addMsg">{{ $t('groupSending') }}</b-button>
                    </div>
                </b-col>
            </b-row>
        </div>
        <div v-loading="loading" class="default-card marketBody">
            <p-table ref="filterTable" :data="tableData" style="width: 100%; height: 530px; overflow: auto" :header-cell-style="{ background: '#f3f2f7' }" @sort-change="sortChange">
                <p-table-column type="selection" width="55"></p-table-column>
                <p-table-column :label="$t('SMSContent')" min-width="300">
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
                        <b-button variant="flat-primary" class="p-0 mr-1" @click="showDetail(scope.row)">{{ $t('details') }}</b-button>
                        <b-button variant="flat-primary" class="p-0" @click="sendAgains(scope.row)">{{ $t('sendAgain') }}</b-button>
                    </template>
                </p-table-column>
            </p-table>
            <Pagination :tableData="tableData" :totalRows="tableTotal" @pagination="paginationFun" />
        </div>
        <Modal :title="$t('SMSdetail')" v-model="dialogVisible" size="md">
            <MessageDetail :key="dialogKey" />
            <span slot="footer" class="dialog-footer">
                <SubmitButton variant="outline-primary" :loading.sync="sendAgainLoading" class="cancel-btn mr-1" @click="openSend">{{ $t('sendAgain') }}</SubmitButton>
                <b-button variant="primary" @click="dialogVisible = false">{{ $t('confirmBtn') }}</b-button>
            </span>
        </Modal>
        <Modal :title="$t('sendAgain')" v-model="sendAgainDialog" size="md">
            <div class="sendAgainContent">
                <div class="sendAgainContent-header">
                    {{ langReplace($t('sendMsgContent'), [`${selectDictLabel(sendTypeList, itemObj.sendType)}(${itemObj.sendNum}${$t('peopleunit')}) ${itemObj.tagText}`]) }}
                </div>
                <div class="sendAgainContent-body">
                    <div class="msgTitle">{{ $t('SMSContent') }}:</div>
                    <div class="msgContent" v-html="itemObj.contentHtml"></div>
                </div>
            </div>
            <span slot="footer" class="dialog-footer">
                <b-button class="resetBtn ws-noWrp cancel-btn" variant="outline-primary" @click="sendAgainDialog = false">{{ $t('cancel') }}</b-button>
                <SubmitButton class="ml-12" :text="$t('confirmBtn')" :loading.sync="sendAgainLoading" @click="openSend" />
            </span>
        </Modal>
        <SendAddPopup ref="sendAddPopup" @pageList="search" />
        <SendLimitRemind ref="sendLimitRemind" :sendNum="itemObj.sendNum" :sendType="itemObj.sendType" :tag="itemObj.tag" @submit="confirmSend" />
    </div>
</template>
<script>
import { get_member_sms_list, get_msg_list, send_again } from '@/api/modules/message';
import SendAddPopup from './components/SendAddPopup.vue';
import MessageDetail from './components/MessageDetail.vue';
import SendLimitRemind from './components/SendLimitRemind.vue';
import { mapState } from 'vuex';
import { vipRangeFun } from '@/dictionary/sms';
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
            sendAgainDialog: false,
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
            sendTypeList: vipRangeFun(),
            tableData: [],
            tableTotal: 0,
            sendAgainLoading: false,
            smsNumber: 0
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
                type: 1
            }).then((res) => {
                this.smsNumber = res;
            });
        },
        resetSearchBtn() {
            this.sendTime = [];
            this.search();
        },
        showDetail(item) {
            this.$store
                .dispatch('message/getDetail', item.taskId)
                .then((res) => {
                    try {
                        if (res.tag) {
                            // 如果 tag 是字符串，尝试解析；如果已经是数组，直接使用
                            if (typeof res.tag === 'string') {
                                const parsed = JSON.parse(res.tag);
                                // 确保解析结果是数组
                                if (Array.isArray(parsed)) {
                                    res.tag = parsed.map((item) => item.tag || item);
                                } else {
                                    res.tag = [];
                                }
                            } else if (Array.isArray(res.tag)) {
                                // 如果已经是数组，确保格式正确
                                res.tag = res.tag.map((item) => (typeof item === 'object' ? item.tag : item));
                            } else {
                                res.tag = [];
                            }
                        }
                        this.itemObj = res;
                        this.dialogVisible = true;
                    } catch (error) {
                        console.error('解析 tag 数据失败:', error);
                        // 即使解析失败，也打开弹窗，只是 tag 为空
                        if (res) {
                            res.tag = res.tag || [];
                            this.itemObj = res;
                            this.dialogVisible = true;
                        } else {
                            this.$message.error('获取详情失败，请重试');
                        }
                    }
                })
                .catch((error) => {
                    console.error('获取详情失败:', error);
                    this.$message.error('获取详情失败，请重试');
                });
        },
        sendAgains(item) {
            const p1 = new Promise((resolve, reject) => {
                this.$store
                    .dispatch('message/getDetail', item.taskId)
                    .then((res) => {
                        try {
                            if (res.tag) {
                                // 如果 tag 是字符串，尝试解析；如果已经是数组，直接使用
                                if (typeof res.tag === 'string') {
                                    const parsed = JSON.parse(res.tag);
                                    // 确保解析结果是数组
                                    if (Array.isArray(parsed)) {
                                        res.tag = parsed.map((item) => item.tag || item);
                                    } else {
                                        res.tag = [];
                                    }
                                } else if (Array.isArray(res.tag)) {
                                    // 如果已经是数组，确保格式正确
                                    res.tag = res.tag.map((item) => (typeof item === 'object' ? item.tag : item));
                                } else {
                                    res.tag = [];
                                }

                                // 生成 tagText
                                if (Array.isArray(res.tag) && res.tag.length > 0) {
                                    let tagText = '';
                                    res.tag.forEach((item, index) => {
                                        tagText += `[${item}]${index === res.tag.length - 1 ? '' : ','}`;
                                    });
                                    res.tagText = tagText;
                                } else {
                                    res.tagText = '';
                                }
                            } else {
                                res.tag = [];
                                res.tagText = '';
                            }
                            this.itemObj = res;
                            resolve(res);
                        } catch (error) {
                            console.error('解析 tag 数据失败:', error);
                            // 即使解析失败，也继续流程，只是 tag 为空
                            if (res) {
                                res.tag = res.tag || [];
                                res.tagText = '';
                                this.itemObj = res;
                                resolve(res);
                            } else {
                                reject(error);
                            }
                        }
                    })
                    .catch((error) => {
                        console.error('获取详情失败:', error);
                        reject(error);
                    });
            });
            const p2 = new Promise((resolve, reject) => {
                this.getMemberNum()
                    .then((res) => {
                        resolve(res);
                    })
                    .catch(() => {
                        reject();
                    });
            });
            Promise.all([p1, p2]).then(() => {
                this.sendAgainDialog = true;
            });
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
            this.$refs['sendAddPopup'].visible = true;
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
        openSend({ showSubmitLoading }) {
            const monthSmsTotal = this.monthSendNum + this.itemObj.sendNum;
            if (monthSmsTotal > 500) {
                this.$refs.sendLimitRemind.visible = true;
            } else {
                this.confirmSend({ showSubmitLoading });
            }
        },
        confirmSend({ showSubmitLoading }) {
            showSubmitLoading(true);
            send_again(this.itemObj.taskId)
                .then(() => {
                    this.$refs.sendLimitRemind.visible = false;
                    this.$message.success();
                    this.sendAgainDialog = false;
                    this.dialogVisible = false;
                })
                .finally(() => {
                    showSubmitLoading(false);
                    this.search();
                });
        },
        //格式化时间
        fordata(row) {
            return Date.intlDateTimeFormat({ timestamp: row.sendTime, format: 'MM/DD/YYYY hh:mm a' });
        },
        sortChange(val) {
            this.searchParam.orderBy = val.order === 'ascending' ? 'send_time asc' : 'send_time desc';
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
