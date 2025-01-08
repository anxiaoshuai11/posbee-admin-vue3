<template>
    <div class="position-relative">
        <b-table
            class="position-relative"
            :items="tableData"
            responsive="lg"
            :fields="tableColumns"
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            show-empty
            hover
            no-local-sorting
            primary-key="id"
            :empty-text="$t('tableNoData')"
        >
            <template v-slot:head(actions)>
                <div class="d-flex justify-content-between algin-items-center" style="min-width: 10rem">
                    <span class="mr-1">{{ $t('actions') }}</span>
                </div>
            </template>
            <template #cell(customerInfo)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ item.customerName }}</div>
                    <div class="color999">{{ item.mobile }}</div>
                </div>
            </template>
            <template #cell(customerNum)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ item.customerNum }}</div>
                </div>
            </template>
            <template #cell(tableName)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ setPreTable(item.tableName) }}</div>
                </div>
            </template>
            <template #cell(reservationTime)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ setTime(item.reservationTime).hhss }}</div>
                    <div class="color999">{{ setTime(item.reservationTime).year }}</div>
                </div>
            </template>
            <template #cell(createTime)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ setTime(item.createTime).hhss }}</div>
                    <div class="color999">{{ setTime(item.createTime).year }}</div>
                </div>
            </template>
            <template #cell(orderStatus)="{ item }">
                <div class="ws-noWrp">
                    <div class="color333">{{ setOrderStatus(item) }}</div>
                    <!--<div class="color999">部分到达</div>-->
                </div>
            </template>
            <template #cell(source)="{ item }">
                <div class="color333 ws-noWrp">{{ setSource(item) }}</div>
            </template>
            <template #cell(remark)="{ item }">
                <div class="" v-if="item.remark" v-b-tooltip.hover :title="item.remark">
                    <div class="color333 w-120 text-truncate">{{ item.remark }}</div>
                </div>
            </template>
            <template #cell(actions)="{ item }">
                <ActionDropdown @action="actionFun" :item="item"></ActionDropdown>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => $bus.$emit('updatePreList', val)" />

        <div class="position-absolute d-flex align-items-center px-2 right-0 top-0" style="border-top: 1px solid #ebe9f1; background-color: #f3f2f7; height: 38.5px">
            <TableSet :headerType="2" :defaultColumns="defaultColumns" @change="tableHeaderChange"></TableSet>
        </div>

        <DetailModel ref="DetailModel" :rid="curItem.rid"></DetailModel>
        <ActionModel ref="ActionModel" :actionType="actionType" :rid="curItem.rid"></ActionModel>
        <RemarkModal ref="RemarkModal" :curItem="curItem" @confirm="remarkSubmit"></RemarkModal>
        <ArrivalModal ref="ArrivalModal" :status="curItem.status" @confirm="updateStatus"></ArrivalModal>
        <!--<EstimatedTimeModal ref="EstimatedTimeModal" :curItem="curItem"></EstimatedTimeModal>-->
    </div>
</template>

<script>
import DetailModel from './DetailModal';
import ActionModel from './Actions';
import RemarkModal from '@/components/RemarkModal/RemarkModal';
import ArrivalModal from './ArrivalModal';
// import EstimatedTimeModal from './EstimatedTimeModal'
import ActionDropdown from './ActionDropdown';
import { mapState } from 'vuex';
import { dateFormate, formatSeconds } from '@/utils/time';
import { update_wait_status } from '@/api/modules/wait';
import { update_reservation_status, send_reservation_sms_remind, reservation_update_remark } from '@/api/modules/pre';

export default {
    components: {
        DetailModel,
        ActionModel,
        RemarkModal,
        ArrivalModal,
        // EstimatedTimeModal,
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
        }
    },
    data() {
        //1->预约时间升序 2->预约时间降序 3->创建时间升序 4->创建时间降序
        this.sortArr = [
            //预约时间降序
            { sort: 2, sortBy: 'reservationTime', sortDesc: true },
            //预约时间升序
            { sort: 1, sortBy: 'reservationTime', sortDesc: false },
            //创建时间 降序
            { sort: 4, sortBy: 'createTime', sortDesc: true },
            //创建时间升序
            { sort: 3, sortBy: 'createTime', sortDesc: false }
        ];
        return {
            //点击时的当前列表信息
            curItem: {},
            //action弹窗的类型
            actionType: 'add',
            //排序类型
            sortBy: 'createTime',
            //默认降序
            sortDesc: true,
            tableColumns: [
                //客户信息
                { key: 'customerInfo', label: this.$t('customerInfo'), i18Label: 'customerInfo', active: true },
                //预约人数
                { key: 'customerNum', label: this.$t('numberOfGuests'), i18Label: 'numberOfGuests', active: true },
                //预约桌台
                { key: 'tableName', label: this.$t('preTable'), i18Label: 'preTable', active: true },
                //预约时间
                { key: 'reservationTime', label: this.$t('preDinnerTime'), i18Label: 'preDinnerTime', sortable: true, active: true },
                //提交时间
                { key: 'createTime', label: this.$t('creatTime'), i18Label: 'creatTime', sortable: true, active: true },
                //订单状态
                { key: 'orderStatus', label: this.$t('orderStatus'), i18Label: 'orderStatus', active: true },
                //来源渠道
                { key: 'source', label: this.$t('source'), i18Label: 'source', active: true },
                //备注
                { key: 'remark', label: this.$t('remark'), i18Label: 'remark', active: true },
                //操作
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            //订单状态
            orderStatusOption: [
                { label: this.$t('allStates'), value: '' },
                { label: this.$t('hasReserved'), value: '1' },
                { label: this.$t('seated'), value: '6' },
                { label: this.$t('missd'), value: '9' },
                { label: this.$t('buinessCancel'), value: '2' },
                { label: this.$t('userCancel'), value: '3' }
            ],
            defaultColumns: []
        };
    },
    computed: {
        ...mapState('pre', ['sourceOption']),
        ...mapState('user', ['userInfo']),
        orderby() {
            return {
                sortBy: this.sortBy,
                sortDesc: this.sortDesc
            };
        }
    },
    watch: {
        orderby(newVal) {
            let obj = this.sortArr.find((item) => item.sortBy === newVal.sortBy && item.sortDesc === newVal.sortDesc);
            this.$bus.$emit('updatePreList', undefined, obj.sort);
        }
    },
    mounted() {
        this.defaultColumns = this.tableColumns;
    },
    methods: {
        actionFun(btn, row) {
            this.curItem = row;
            const { type } = btn;
            let customerNum = row.customerNum || '-';

            if (type === 'seat') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认入座
                    content: `${row.customerName} ${this.$t('confirm.seat')}`,
                    confirmCallback: () => {
                        this.updateStatus(6);
                    }
                });
            } else if (type === 'detail') {
                this.$refs['DetailModel'].visible = true;
            } else if (type === 'remark') {
                this.$refs['RemarkModal'].visible = true;
            } else if (type === 'arrivalState') {
                this.$refs['ArrivalModal'].visible = true;
            } else if (type === 'waitTime') {
                // this.$refs['EstimatedTimeModal'].visible = true
            } else if (type === 'signIn') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认签到
                    content: `${row.customerName} ${this.$t('confirm.signIn')}`,
                    confirmCallback: () => {
                        this.updateStatus(8);
                    }
                });
            } else if (type === 'finish') {
                // this.$bus.$emit('confirmModal', {
                //   visible: true,
                //   content: `${row.customerName}(${ticketNum}) 是否确认已就餐完成？`,
                //   confirmCallback: () => {
                //     this.updateStatus(8)
                //   },
                // })
            } else if (type === 'restore') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认恢复等位
                    content: `${row.customerName} ${this.$t('confirm.restoreReservation')}`,
                    confirmCallback: () => {
                        this.updateStatus(1);
                    }
                });
            } else if (type === 'delete') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: `${row.customerName} ${this.$t('confirm.delete')}`,
                    confirmCallback: () => {
                        this.updateStatus(7);
                    }
                });
            } else if (type === 'addPre') {
                this.actionType = 'add';
                this.$refs['ActionModel'].visible = true;
            } else if (type === 'editPre') {
                this.actionType = 'edit';
                this.$refs['ActionModel'].visible = true;
            } else if (type === 'remindTime') {
                let params = {
                    merchantId: this.userInfo.merchantId,
                    rid: this.curItem.rid,
                    time: 10
                };
                send_reservation_sms_remind(params).then(() => {
                    this.$message.success();
                });
            } else if (type === 'cancel') {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    //是否确认取消
                    content: `${row.customerName} ${this.$t('confirm.cancel')}`,
                    confirmCallback: () => {
                        this.updateStatus(2);
                    }
                });
            }
        },
        updateStatus(status) {
            let params = {
                status,
                rid: this.curItem.rid
            };
            update_reservation_status(params).then((res) => {
                this.$bus.$emit('updatePreList');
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
                return '-';
            }
            return `${item.tableName || '-'} (${item.customerNum || '-'})`;
        },
        setTime(time) {
            return {
                hhss: Date.intlDateTimeFormat({ timestamp: new Date(time).getTime(), format: 'hh:mm:ss a' }),
                year: Date.intlDateTimeFormat({ timestamp: new Date(time).getTime(), format: 'yyyy-MM-dd' })
            };
        },
        setSource(item) {
            let obj = this.sourceOption?.find((obj) => item.joinType == obj.value);
            return obj ? obj.label : '-';
        },
        setOrderStatus(item) {
            let obj;
            this.orderStatusOption?.map((i) => {
                i.value.split(',').find((val) => {
                    if (item.status == val) {
                        obj = i;
                    }
                });
            });
            return obj ? obj.label : '-';
            //let obj = this.orderStatusOption?.find(obj => item.status == obj.value)
            // return obj ? obj.label : '-'
        },
        setPreTable(tables) {
            try {
                // 尝试将字符串转换为数组
                const parsedTables = JSON.parse(tables);

                if (Array.isArray(parsedTables) && parsedTables.length > 0) {
                    // 如果转换后的结果是数组且不为空，则将数组转化为逗号间隔的字符串
                    return parsedTables.join(', ');
                } else if (typeof parsedTables === 'string' && parsedTables.trim() !== '') {
                    // 如果转换后的结果是非空字符串，则原样返回
                    return parsedTables;
                } else {
                    // 对于空数组或空字符串，返回 "--"
                    return '--';
                }
            } catch (error) {
                // 如果解析失败，说明 tables 本身就是普通字符串，直接返回
                if (typeof tables === 'string' && tables.trim() !== '') {
                    return tables;
                } else {
                    // 对于空字符串，返回 "--"
                    return '--';
                }
            }
        },
        //表头改变了
        tableHeaderChange(val) {
            this.tableColumns = val.filter((it) => it.key !== 'check');
        },
        //修改备注
        remarkSubmit(remark) {
            reservation_update_remark({
                remark,
                rid: this.curItem.rid
            }).then(() => {
                this.$message.success();
                this.$refs['RemarkModal'].visible = false;
                this.$bus.$emit('updatePreList');
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
