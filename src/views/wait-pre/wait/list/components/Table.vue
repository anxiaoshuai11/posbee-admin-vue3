<template>
    <div class="position-relative">
        <b-table
            class="position-relative"
            :items="tableData"
            responsive="lg"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            no-sort-reset
            hover
            no-local-sorting
            :empty-text="$t('tableNoData')"
        >
            <template v-slot:head(actions)>
                <div class="d-flex justify-content-between algin-items-center" style="min-width: 10rem">
                    <span class="mr-1">{{ $t('actions') }}</span>
                </div>
            </template>
            <template #cell(userInfo)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ item.customerName }}</div>
                    <div class="color999">{{ item.mobile }}</div>
                </div>
            </template>
            <template #cell(waitInfo)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ setTableInfo(item) }}</div>
                    <!--<div class="color333">5号桌</div>-->
                </div>
            </template>
            <template #cell(createTime)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ setCreatTime(item).hhss }}</div>
                    <div class="color999">{{ setCreatTime(item).year }}</div>
                </div>
            </template>
            <!-- <template #cell(waitTime)="{item}">
                <div class="ws-noWrp">
                    <div class="color333">{{startTimeReduceFun(item).reduce}}</div>
                    <div style="color: #999999">{{startTimeReduceFun(item).text}}</div>
                </div>
            </template> -->
            <template #cell(orderStatus)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ setOrderStatus(item) }}</div>
                    <!--<div class="color999">部分到达</div>-->
                </div>
            </template>
            <template #cell(source)="{ item }">
                <div class="color333 ws-noWrp">{{ setSource(item) }}</div>
            </template>
            <template #cell(actions)="{ item }">
                <ActionDropdown @action="actionFun" :item="item"></ActionDropdown>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => $bus.$emit('updateWaitList', val)" />

        <div class="position-absolute d-flex align-items-center px-2 right-0 top-0" style="border-top: 1px solid #ebe9f1; background-color: #f3f2f7; height: 38.5px">
            <TableSet :headerType="1" :defaultColumns="defaultColumns" @change="tableHeaderChange"></TableSet>
        </div>

        <DetailModel ref="DetailModel" :waitId="curItem.waitId"></DetailModel>
        <RemarkModal ref="RemarkModal" :curItem="curItem" @confirm="remarkSubmit"></RemarkModal>
        <ArrivalModal ref="ArrivalModal" :status="curItem.status" @confirm="updateStatus"></ArrivalModal>
        <EstimatedTimeModal ref="EstimatedTimeModal" :curItem="curItem"></EstimatedTimeModal>
    </div>
</template>

<script>
import DetailModel from './DetailModal';
import RemarkModal from '@/components/RemarkModal/RemarkModal';
import ArrivalModal from './ArrivalModal';
import EstimatedTimeModal from './EstimatedTimeModal';
import ActionDropdown from './ActionDropdown';
import { mapState } from 'vuex';
import { formatAMPM, dateFormate, formatSeconds } from '@/utils/time';
import { update_wait_status, update_wait_remark } from '@/api/modules/wait';

export default {
    components: {
        DetailModel,
        RemarkModal,
        ArrivalModal,
        EstimatedTimeModal,
        ActionDropdown
    },
    props: {
        tableData: {
            type: Array,
            default: () => []
        },
        totalRows: {
            type: [Number, String],
            default: 0
        },
        sourceOption: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            //点击时的当前列表信息
            curItem: {},
            //排序类型
            sortBy: 'createTime',
            //默认降序
            sortDesc: true,
            tableColumns: [
                //客户信息
                { key: 'userInfo', label: '客户信息', i18Label: 'customerInfo', active: true, class: '' },
                //等位信息
                { key: 'waitInfo', label: '等位信息', i18Label: 'waitInfo', active: true, class: '' },
                //提交时间
                { key: 'createTime', label: '提交时间', i18Label: 'creatTime', sortable: true, active: true },
                //等待/预估时长
                // { key: 'waitTime', label: '等待/预估时长', i18Label: 'waitEstimatedTime', active: true, class: 'w-200' },
                //订单状态
                { key: 'orderStatus', label: '订单状态', i18Label: 'orderStatus', active: true },
                //来源渠道
                { key: 'source', label: '来源渠道', i18Label: 'source', active: true },
                //备注
                { key: 'remark', label: '备注', i18Label: 'remark', active: true },
                //操作
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            defaultColumns: []
        };
    },
    computed: {
        ...mapState('wait', ['orderStatusOption']),
        ...mapState('user', ['userInfo'])
    },
    watch: {
        sortDesc(newVal) {
            let orderby = newVal ? `${this.sortBy} desc` : `${this.sortBy} asc`;
            this.$bus.$emit('updateWaitList', undefined, orderby);
        }
    },
    mounted() {
        this.defaultColumns = this.tableColumns;
    },
    methods: {
        actionFun(btn, row) {
            this.curItem = row;
            const { type } = btn;
            let ticketNum = row.ticketNum || '-';

            if (type === 'seat') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认入座？
                    content: `${row.customerName} (${ticketNum}) ${this.$t('confirm.seat')}`,
                    confirmCallback: () => {
                        this.updateStatus(4);
                    }
                });
            } else if (type === 'detail') {
                this.$refs['DetailModel'].visible = true;
            } else if (type === 'remark') {
                this.$refs['RemarkModal'].visible = true;
            } else if (type === 'arrivalState') {
                this.$refs['ArrivalModal'].visible = true;
            } else if (type === 'waitTime') {
                this.$refs['EstimatedTimeModal'].visible = true;
            } else if (type === 'signIn') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认签到？
                    content: `${row.customerName} (${ticketNum}) ${this.$t('confirm.signIn')}`,
                    confirmCallback: () => {
                        this.updateStatus(7);
                    }
                });
            } else if (type === 'finish') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认已就餐完成？
                    content: `${row.customerName} (${ticketNum})  ${this.$t('confirm.mealFinished')}`,
                    confirmCallback: () => {
                        this.updateStatus(8);
                    }
                });
            } else if (type === 'restore') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    // 是否确认恢复等位？
                    content: `${row.customerName} (${ticketNum}) ${this.$t('confirm.restoreAlleles')}`,
                    confirmCallback: () => {
                        this.updateStatus(1);
                    }
                });
            } else if (type === 'signOver') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认过号？
                    content: `${row.customerName} (${ticketNum}) ${this.$t('confirm.signOver')}`,
                    confirmCallback: () => {
                        this.updateStatus(3);
                    }
                });
            } else if (type === 'delete') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认删除？customerNum
                    content: `${row.customerName} (${ticketNum}) ${this.$t('confirm.delete')}`,
                    confirmCallback: () => {
                        this.updateStatus(9);
                    }
                });
            }
        },
        updateStatus(status) {
            let params = {
                status,
                waitId: this.curItem?.waitId
            };
            update_wait_status(params).then((res) => {
                this.$bus.$emit('updateWaitList');
                this.$bus.$emit('confirmModal', { visible: false });
                this.$refs['ArrivalModal'].visible = false;
                this.$message.success();
            });
        },
        closeDetailDialog() {
            this.$refs['DetailModel'].visible = false;
        },
        setTableInfo(item) {
            if (!item.ticketNum && !item.customerNum) {
                return '';
            }
            return `${item.ticketNum || '-'} (${item.customerNum || '-'})`;
        },
        setCreatTime(item) {
            return {
                hhss: formatAMPM(item.createTime, 'hh:mm:ss am/pm'),
                year: formatAMPM(item.createTime, 'yyyy-MM-dd')
            };
        },
        startTimeReduceFun(item) {
            let obj = {
                reduce: '',
                text: ''
            };
            if (item.timerStartTime) {
                let startObj = { ...JSON.parse(item.timerStartTime) };
                let mm = (Date.now() - startObj.startTime) / 1000;
                obj.reduce = formatSeconds(mm);
            }
            if (item.timeStart) {
                let option = { ...JSON.parse(item.timeStart) };
                obj.text = option.text;
            }
            return obj;
        },
        setSource(item) {
            let obj = this.sourceOption?.find((obj) => item.joinType == obj.value);
            return obj ? obj.label : '-';
        },
        setOrderStatus(item) {
            let obj = this.orderStatusOption?.find((obj) => item.status == obj.value);
            return obj ? obj.label : '-';
        },
        //表头改变了
        tableHeaderChange(val) {
            this.tableColumns = val.filter((it) => it.key !== 'check');
        },
        remarkSubmit(remark) {
            update_wait_remark({
                remark,
                waitId: this.curItem.waitId
            }).then(() => {
                this.$refs['RemarkModal'].visible = false;
                this.$message.success();
                //更新
                this.$bus.$emit('updateWaitList');
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
