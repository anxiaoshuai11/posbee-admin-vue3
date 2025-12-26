<template>
    <div class="market">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('giftCard')"></SubTitle>

                <!-- TAB 页签：当开启 Factor4 时显示 -->
                <div v-if="isFactor4Enabled">
                    <b-tabs v-model="activeTabIndex" @input="handleTabChange">
                        <b-tab title="Factor4"></b-tab>
                        <b-tab title="Front"></b-tab>
                    </b-tabs>
                </div>
            </div>
        </div>

        <div class="default-card marketHeader">
            <div class="item">
                <span class="sendfont">{{ $t('createCardTime') }}</span>
                <el-date-picker
                    style="width: 250px"
                    v-model="sendTime"
                    type="daterange"
                    range-separator="-"
                    :start-placeholder="$t('startTime')"
                    :end-placeholder="$t('endTime')"
                    :default-time="['00:00:00', '23:59:59']"
                ></el-date-picker>
            </div>
            <div class="item">
                <span class="sendfont">{{ $t('giftCardNum') }}</span>
                <el-input v-model="form.giftCardNum" :placeholder="$t('giftCardNum')" />
            </div>
            <div class="item" v-if="!visitToken">
                <span class="sendfont">{{ $t('createCardStore') }}</span>
                <p-select v-model="form.merchantId" @change="getEmployeeList">
                    <p-option v-for="item in storeList" :key="item.merchantId" :label="item.merchantName" :value="item.merchantId"></p-option>
                </p-select>
            </div>
            <div class="item">
                <span class="sendfont">{{ $t('employee') }}</span>
                <p-select v-model="form.userId">
                    <p-option v-for="item in employeeList" :key="item.accountId" :label="item.nickName" :value="item.accountId"></p-option>
                </p-select>
            </div>
            <div class="item">
                <span class="sendfont">{{ $t('cardCount') }}</span>
                <div class="d-flex">
                    <el-input :placeholder="$t('minNumber')" @input="onlyNumber($event, 'remainAmountMin')" v-model="form.remainAmountMin" style="width: 100px" />
                    <div style="padding: 5px">~</div>
                    <el-input :placeholder="$t('maxNumber')" @input="onlyNumber($event, 'remainAmountMax')" v-model="form.remainAmountMax" style="width: 100px" />
                </div>
            </div>
            <div style="margin-left: 30px">
                <el-button type="primary" @click="search">{{ $t('query') }}</el-button>
                <el-button class="resetBtn cancel-btn" @click="resetSearchBtn">{{ $t('reset') }}</el-button>
            </div>
        </div>
        <div v-loading="loading" class="default-card marketBody">
            <p-table ref="filterTable" :data="listDetail.pageVOs.list" :summary-method="getSummaries" show-summary @sort-change="sortChange" style="width: 100%; height: 60vh; overflow: auto">
                <p-table-column label="#" type="index" width="60"></p-table-column>
                <p-table-column property="giftCardNum" :label="$t('giftCardNum')" width="300"></p-table-column>
                <p-table-column :label="$t('currentBalance')" sortable="custom">
                    <template slot-scope="scope">
                        <div>${{ (scope.row.remainAmount / 100).toFixed(2) }}</div>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('cumulativeTotalUsage')" sortable="custom">
                    <template slot-scope="scope">
                        <div>${{ (scope.row.cumulativeAmount / 100).toFixed(2) }}</div>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('totalAccumulatedRecharge')" sortable="custom" width="150">
                    <template slot-scope="scope">
                        <div>${{ (scope.row.purchaseAmount / 100).toFixed(2) }}</div>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('createCardTime')" sortable="custom">
                    <template slot-scope="scope">
                        <div>
                            {{ formatTime(scope.row.createTime) }}
                        </div>
                    </template>
                </p-table-column>
                <p-table-column :label="$t('lastUseTime')" sortable="custom">
                    <template slot-scope="scope">
                        <div>
                            {{ formatTime(scope.row.updateTime) }}
                        </div>
                    </template>
                </p-table-column>
                <p-table-column v-if="!visitToken" property="merchantName" :label="$t('merchant')" width="200"></p-table-column>
                <p-table-column property="userName" :label="$t('employee')" width="120"></p-table-column>
                <p-table-column :label="$t('actions')" width="80">
                    <template slot-scope="scope">
                        <el-button type="text" @click="showDetail(scope.row)">{{ $t('details') }}</el-button>
                    </template>
                </p-table-column>
            </p-table>

            <div class="marketFooter">
                <div>{{ langReplace($t('totalObj'), [listDetail.pageVOs.total]) }}</div>
                <el-pagination
                    background
                    layout=" prev, pager, next,sizes"
                    :total="listDetail.pageVOs.total"
                    :page-sizes="[10, 25, 50, 100]"
                    :current-page.sync="form.pageVO.pageNum"
                    :page-size.sync="form.pageVO.pageSize"
                    @current-change="search"
                    @size-change="search"
                ></el-pagination>
            </div>
        </div>
        <div>
            <el-dialog :title="$t('giftCardDetail')" :visible.sync="showDialog" width="60%" @close="itemDetail = {}" top="50px" destroy-on-close>
                <Dialogs :itemDetail="itemDetail" :source="form.source" />
                <span slot="footer" class="dialog-footer">
                    <el-button @click="(showDialog = false), (itemDetail = {})">{{ $t('closeModals') }}</el-button>
                </span>
            </el-dialog>
        </div>
    </div>
</template>
<script>
import { getRandomKey } from '@/utils/tools';
import { mapState } from 'vuex';
import { organization_merchant_list } from '@/api/modules/organization';
import { get_user_list } from '@/api/modules/employee.js';
import { get_gift_card_list, get_factor_gift_setting } from '@/api/modules/giftCard.js';
import Dialogs from './components/Dialog.vue';
export default {
    components: {
        Dialogs
    },
    data() {
        return {
            storeList: [],
            employeeList: [],
            isFactor4Enabled: false, // 是否开启 Factor4
            activeTab: 'factor4', // 当前选中的TAB名称，默认Factor4
            activeTabIndex: 0, // 当前选中的TAB索引，默认0（Factor4）
            form: {
                merchantId: null,
                cardCreateBeginTime: '',
                cardCreateEndTime: '',
                giftCardNum: '',
                userId: null,
                remainAmountMin: null,
                remainAmountMax: null,
                source: 2, // 1-礼品卡 2-F4礼品卡，默认Factor4
                pageVO: {
                    pageNum: 1,
                    pageSize: 25
                },
                orders: [
                    {
                        asc: false,
                        column: 'cardCreateBeginTime'
                    }
                ]
            },
            listDetail: {
                pageVOs: {
                    list: []
                }
            },
            loading: false,
            showDialog: false,
            itemDetail: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'visitToken']),
        sendTime: {
            get() {
                return [this.form.cardCreateBeginTime, this.form.cardCreateEndTime];
            },
            set(val) {
                this.form.cardCreateBeginTime = val && val.length ? val[0].getTime() : '';
                this.form.cardCreateEndTime = val && val.length ? val[1].getTime() : '';
                // [this.searchParam.startTime, this.searchParam.endTime] = val
            }
        }
    },

    mounted() {
        //免密登录不需要调用门店列表接口，已经固定了门店
        if (this.visitToken) {
            this.form.merchantId = this.merchantDetail.merchantId;
            this.checkFactor4Enabled();
            this.getEmployeeList();
        } else {
            this.getStoreList();
        }
    },
    methods: {
        // 检查是否开启 Factor4
        checkFactor4Enabled() {
            if (!this.form.merchantId) {
                return;
            }
            get_factor_gift_setting({
                merchantId: this.form.merchantId
            })
                .then((data) => {
                    this.isFactor4Enabled = data?.isEnable === 1;
                    // 如果开启Factor4，根据当前TAB设置source；如果未开启，设置为1
                    if (this.isFactor4Enabled) {
                        this.form.source = this.activeTabIndex === 0 ? 2 : 1;
                    } else {
                        this.form.source = 1;
                        this.activeTab = 'factor4'; // 重置TAB（虽然不会显示）
                        this.activeTabIndex = 0;
                    }
                    // 初始化完成后执行搜索
                    if (this.visitToken || this.storeList.length > 0) {
                        this.search();
                    }
                })
                .catch(() => {
                    this.isFactor4Enabled = false;
                    this.form.source = 1;
                    this.activeTab = 'factor4';
                    if (this.visitToken || this.storeList.length > 0) {
                        this.search();
                    }
                });
        },
        getStoreList() {
            organization_merchant_list({
                organizationId: this.merchantDetail.organizationId
            }).then((res) => {
                this.storeList = res;

                this.form.merchantId = this.merchantDetail.merchantId;
                this.checkFactor4Enabled();
                this.getEmployeeList();
            });
        },
        getEmployeeList() {
            let param = {
                merchantId: this.form.merchantId,
                status: '0,1,3,4'
            };
            get_user_list(param).then((res) => {
                let array = res;
                array.unshift({
                    accountId: null,
                    nickName: this.$t('allOptions')
                });
                this.form.userId = null;
                this.employeeList = array;
            });
            // 切换门店时重新检查Factor4设置
            this.checkFactor4Enabled();
        },
        search() {
            const param = this.deepClone(this.form);
            param.cardCreateBeginTime = Date.localTimestampToTimezone({ timestamp: param.cardCreateBeginTime });
            param.cardCreateEndTime = Date.localTimestampToTimezone({ timestamp: param.cardCreateEndTime });
            param.remainAmountMin = this.form.remainAmountMin * 100;
            param.remainAmountMax = this.form.remainAmountMax ? this.form.remainAmountMax * 100 : null;
            // 如果未开启Factor4，不传source字段（或传1）
            if (!this.isFactor4Enabled) {
                delete param.source;
            }
            this.loading = true;
            get_gift_card_list(param)
                .then((res) => {
                    this.listDetail = res;
                })
                .finally(() => {
                    this.loading = false;
                });
        },
        formatTime(time) {
            return Date.intlDateTimeFormat({ timestamp: time, format: 'hh:mm a MM/DD/YYYY' });
        },
        sortChange(val) {
            this.form.orders[0].asc = val.order == 'ascending';
            switch (val.column.label) {
                case `${this.$t('currentBalance')}`:
                    this.form.orders[0].column = 'remainAmount';
                    break;
                case `${this.$t('cumulativeTotalUsage')}`:
                    this.form.orders[0].column = 'cumulativeAmount';
                    break;
                case `${this.$t('totalAccumulatedRecharge')}`:
                    this.form.orders[0].column = 'purchaseAmount';
                    break;
                case `${this.$t('createCardTime')}`:
                    this.form.orders[0].column = 'createTime';
                    break;
                case `${this.$t('lastUseTime')}`:
                    this.form.orders[0].column = 'updateTime';
                    break;
            }
            this.search();
        },
        getSummaries(param) {
            const { columns, data } = param;
            const sums = [];
            columns.forEach((column, index) => {
                if (index === 0) {
                    sums[index] = this.$t('total');
                    return;
                }
                if (index === 2) {
                    sums[index] = '$' + (this.listDetail.remainAmount / 100).toFixed(2);
                    return;
                }
                if (index === 3) {
                    sums[index] = '$' + (this.listDetail.cumulativeAmount / 100).toFixed(2);
                    return;
                }
                if (index === 4) {
                    sums[index] = '$' + (this.listDetail.purchaseTotalAmount / 100).toFixed(2);
                    return;
                }
            });

            return sums;
        },
        showDetail(item) {
            this.showDialog = true;
            this.itemDetail = item;
        },
        resetSearchBtn() {
            (this.form = {
                merchantId: null,
                cardCreateBeginTime: '',
                cardCreateEndTime: '',
                giftCardNum: '',
                userId: null,
                remainAmountMin: null,
                remainAmountMax: null,
                source: this.isFactor4Enabled ? (this.activeTab === 'factor4' ? 2 : 1) : 1,
                pageVO: {
                    pageNum: 1,
                    pageSize: 25
                },
                orders: [
                    {
                        asc: false,
                        column: 'cardCreateBeginTime'
                    }
                ]
            }),
                (this.form.merchantId = this.merchantDetail.merchantId);
            this.getEmployeeList();
        },
        // 处理TAB切换
        handleTabChange(tabIndex) {
            // 更新activeTab名称
            this.activeTab = tabIndex === 0 ? 'factor4' : 'front';
            // 切换TAB时重置筛选项
            this.form.cardCreateBeginTime = '';
            this.form.cardCreateEndTime = '';
            this.form.giftCardNum = '';
            this.form.userId = null;
            this.form.remainAmountMin = null;
            this.form.remainAmountMax = null;
            this.form.pageVO.pageNum = 1;
            // 根据TAB设置source：factor4=2, front=1
            this.form.source = tabIndex === 0 ? 2 : 1;
            // 重新搜索
            this.search();
        },
        onlyNumber(value, name) {
            // 阻止非数字字符输入
            this.form[name] = value.replace(/[^\d]/g, '');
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
        display: flex;
        flex-wrap: wrap;
        align-items: end;
        .item {
            display: flex;
            flex-direction: column;

            margin-right: 10px;
            .sendfont {
                margin-bottom: 10px;
            }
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
    .maketotals {
        padding: 15px 20px;
        display: flex;
        align-items: center;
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

::v-deep .table-wrapper {
    position: relative;
}
::v-deep .el-table__header-wrapper {
    position: sticky;
    top: 0;
    z-index: 2;
}

::v-deep .el-table__footer-wrapper {
    position: sticky;
    bottom: 0;
    z-index: 2;
}

::v-deep .el-table::before {
    display: none !important;
}
</style>
