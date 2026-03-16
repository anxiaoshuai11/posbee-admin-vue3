<template>
    <Modal v-model="visible" :title="$t('orderDetail')" :confirmText="$t('confirmBtn')" @confirm="onCancel" @cancel="onCancel">
        <div class="detail-wrapper" v-loading="loadingNav || loadingDetail">
            <button class="nav-btn prev" :disabled="!hasPrev || loadingNav" @click="handleNavigate('prev')">
                <feather-icon icon="ChevronLeftIcon" size="20" />
            </button>
            <Details
                v-if="Object.keys(orderInfo).length"
                :itemInfos="itemInfos"
                :taxServiceFeeList="taxServiceFeeList"
                :noTaxServiceFeeList="noTaxServiceFeeList"
                :orderInfo="orderInfo"
                :subTotalInfo="subTotalInfo"
                :taxList="taxList"
                :paymentInfos="paymentInfos"
                :colsMd="4"
                :typeOptions="typeOptions"
            ></Details>
            <button class="nav-btn next" :disabled="!hasNext || loadingNav" @click="handleNavigate('next')">
                <feather-icon icon="ChevronRightIcon" size="20" />
            </button>
        </div>
    </Modal>
</template>
<script>
import { offline_order_detail } from '@/api/modules/order';
import { orderAllStatus } from '@/mixins/offlineOrderStatus';
import { mapState } from 'vuex';
import Details from './Details';
export default {
    components: {
        Details
    },
    props: {
        typeOptions: {
            type: Array,
            default: () => []
        },
        //OPF选择的服务费id
        waiveServiceChargeId: {
            type: [String, Number],
            default: 0
        }
    },
    mixins: [orderAllStatus],
    data() {
        return {
            visible: false,
            itemInfos: {},
            orderInfo: {},
            subTotalInfo: {},
            taxList: [],
            taxServiceFeeList: [],
            noTaxServiceFeeList: [],
            paymentInfos: {},
            navContext: {
                list: [],
                index: 0,
                pageNum: 1,
                pageSize: 10,
                total: 0,
                fetchPage: null
            },
            loadingNav: false,
            loadingDetail: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        hasPrev() {
            if (!this.navContext) return false;
            return this.navContext.index > 0 || this.navContext.pageNum > 1;
        },
        hasNext() {
            if (!this.navContext) return false;
            const listCount = this.navContext.list?.length || 0;
            if (listCount === 0) return false;
            if (this.navContext.index < listCount - 1) {
                return true;
            }
            const consumed = (this.navContext.pageNum - 1) * this.navContext.pageSize + listCount;
            const total = Number(this.navContext.total) || 0;
            if (total === 0 && typeof this.navContext.fetchPage === 'function') {
                return true;
            }
            return total > consumed;
        }
    },
    watch: {
        visible(val) {
            if (val) {
                window.addEventListener('keydown', this.handleKeydown);
            } else {
                window.removeEventListener('keydown', this.handleKeydown);
            }
        }
    },
    methods: {
        open(context = {}) {
            const { list = [], index = 0, pageNum = 1, pageSize = 10, total = 0, fetchPage = null, item, onPageChange = null } = context;
            this.navContext = {
                list: list.slice(),
                index,
                pageNum,
                pageSize,
                total,
                fetchPage,
                onPageChange
            };
            this.visible = true;
            const currentItem = item || this.navContext.list[this.navContext.index];
            if (currentItem) {
                this.getForm(currentItem);
            }
        },
        async getForm(item) {
            const data = {
                customerId: item.customerId || '',
                orderId: item.orderId,
                shopId: item.merchantId || this.merchantDetail.merchantId
            };
            this.loadingDetail = true;
            try {
                const res = await offline_order_detail(data);
                if (res) {
                    this.itemInfos = res.itemInfos;
                    this.orderInfo = res.orderInfo;
                    //将vip折扣放在OPF下方
                    let taxServiceFeeList = res.serviceFeeOrderVOList.filter((fee) => fee.isTax).map((item) => ({ ...item, serviceFeePrice: `$${item.serviceFeePrice}` }));
                    //查找serviceFeeOrderVOList中是否有匹配的OPF的服务费id
                    let indexOPF = res.serviceFeeOrderVOList?.findIndex((item) => item.serviceFeeId === this.waiveServiceChargeId);
                    //vip优惠
                    if (indexOPF !== -1 && res.orderInfo?.cashDiscountType === 1) {
                        taxServiceFeeList.splice(indexOPF + 1, 0, {
                            serviceFeeName: this.$t('vipDiscount'),
                            serviceFeePrice: `-$${res.orderInfo?.cashDiscount}`,
                            feeType: 0
                        });
                    }
                    this.taxServiceFeeList = taxServiceFeeList;

                    this.noTaxServiceFeeList = res.serviceFeeOrderVOList.filter((fee) => !fee.isTax);
                    this.subTotalInfo = res.subTotalInfo;
                    this.taxList = res.taxList;
                    this.paymentInfos = res.paymentInfos;
                }
            } finally {
                this.loadingDetail = false;
            }
        },
        onCancel() {
            this.itemInfos = {};
            this.orderInfo = {};
            this.subTotalInfo = {};
            this.taxList = [];
            this.taxServiceFeeList = [];
            this.noTaxServiceFeeList = [];
            this.paymentInfos = {};
            this.visible = false;
            this.navContext = {
                list: [],
                index: 0,
                pageNum: 1,
                pageSize: 10,
                total: 0,
                fetchPage: null
            };
            this.loadingNav = false;
            this.loadingDetail = false;
        },
        async handleNavigate(direction) {
            if (this.loadingNav || this.loadingDetail) return;
            if (direction === 'prev' && !this.hasPrev) return;
            if (direction === 'next' && !this.hasNext) return;
            let { index, list, pageNum } = this.navContext;
            const total = this.navContext.total || 0;
            const pageSize = this.navContext.pageSize || 10;
            const prevListLength = this.navContext.list?.length || 0;
            if (direction === 'prev') {
                index -= 1;
                if (index < 0) {
                    if (pageNum <= 1) return;
                    const targetPage = pageNum - 1;
                    const newList = await this.loadPageData(targetPage);
                    if (!newList.length) return;
                    list = newList;
                    pageNum = targetPage;
                    index = list.length - 1;
                }
            } else {
                index += 1;
                if (index >= list.length) {
                    const consumed = (pageNum - 1) * pageSize + list.length;
                    if (consumed >= total && total !== 0) return;
                    const targetPage = pageNum + 1;
                    const newList = await this.loadPageData(targetPage);
                    if (!newList.length) {
                        this.navContext.total = Math.max(total, (targetPage - 1) * pageSize + prevListLength);
                        return;
                    }
                    list = newList;
                    pageNum = targetPage;
                    index = 0;
                }
            }
            const nextItem = list[index];
            if (!nextItem) return;
            const updatedContext = {
                ...this.navContext,
                list,
                index,
                pageNum,
                item: nextItem
            };
            this.navContext = updatedContext;
            if (typeof nextItem.originType !== 'undefined' && nextItem.originType != 0) {
                this.visible = false;
                this.$emit('switch-modal', { context: updatedContext });
                return;
            }
            this.$forceUpdate();
            await this.getForm(nextItem);
        },
        async loadPageData(pageNum) {
            if (typeof this.navContext.fetchPage !== 'function') {
                return [];
            }
            this.loadingNav = true;
            try {
                const result = await this.navContext.fetchPage(pageNum, this.navContext.pageSize);
                let list = [];
                if (Array.isArray(result)) {
                    list = result;
                } else if (result && Array.isArray(result.list)) {
                    list = result.list;
                    if (typeof result.total === 'number') {
                        this.navContext.total = result.total;
                    }
                }
                if (typeof this.navContext.onPageChange === 'function') {
                    this.navContext.onPageChange(pageNum, this.navContext.pageSize, list);
                }
                return list;
            } finally {
                this.loadingNav = false;
            }
        },
        handleKeydown(event) {
            if (!this.visible) return;
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                this.handleNavigate('prev');
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                this.handleNavigate('next');
            }
        }
    },
    beforeDestroy() {
        window.removeEventListener('keydown', this.handleKeydown);
    }
};
</script>
<style lang="scss" scoped>
.detail-wrapper {
    position: relative;
    display: flex;
    align-items: stretch;
}
.nav-btn {
    width: 36px;
    border: none;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #6e6b7b;
    transition: color 0.2s;
    padding: 0;
    &:hover:enabled {
        color: #5e50ee;
    }
    &:disabled {
        cursor: not-allowed;
        color: #c2c2c2;
    }
}
.nav-btn.prev {
    margin-right: 8px;
}
.nav-btn.next {
    margin-left: 8px;
}
</style>
