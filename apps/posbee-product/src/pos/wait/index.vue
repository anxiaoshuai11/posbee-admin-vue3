<template>
    <div class="wait">
        <NavBar :title="$t('waitingOrders')"></NavBar>
        <div class="content">
            <Item v-for="item in list" :key="item.tid" :itemData="item" @cancelBtn="cancelBtn(item)" @click="toPageFun(item)"></Item>
        </div>
        <u-empty v-if="list.length === 0" mode="order" :text="$t('noOrders')" icon="http://cdn.uviewui.com/uview/empty/order.png"></u-empty>
        <CancelModal ref="CancelModal" @confirm="confirmCancel"></CancelModal>
    </div>
</template>

<script>
import Item from './components/Item.vue';

import { get_wait_list, wait_cancel } from '@/api/modules/order.js';
import { showLoadingToast, closeToast } from 'vant';
import { useMainStore } from '@/store'
export default {
    components: {
        Item
    },
    data() {
        return {
            pageNum: 1,
            pageSize: 10,
            hasMore: true,
            list: [],
            selectCancelOrder: {}
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        userInfo() { return useMainStore().userInfo }
    },
    mounted() {
        this.initData();
    },
    /* TODO: implement custom pull-down refresh */
    onPullDownRefresh() {
        this.pageNum = 1;
        this.list = [];
        this.hasMore = true;
        const params = this.getParams();
        this.getWaitList(params);
    },
    /* TODO: use IntersectionObserver or scroll event */
    onReachBottom() {
        const { hasMore } = this;
        if (hasMore) {
            this.pageNum += 1;
            const params = this.getParams();
            this.getWaitList(params);
        }
    },
    methods: {
        cancelBtn(item) {
            this.selectCancelOrder = item;
            this.$refs['CancelModal'].visible = true;
        },
        toPageFun(item) {
            this.$gtagFun('type_WaitToSelfDetail');
            this.$router.push({
                path: '/pos/wpDetail/index',
                query: {
                    type: 'wait',
                    tid: item.tid
                }
            });
        },
        confirmCancel() {
            this.$gtagFun('type_CancelWait');
            const { selectCancelOrder } = this;
            this.waitCancel(selectCancelOrder.tid);
        },
        async waitCancel(tid) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await wait_cancel(tid).finally(() => {
                closeToast();
            });

            if (res.code === '200') {
                this.$refs['CancelModal'].visible = false;
                this.$toast(this.$t('cancellationSuccessful'), 1000);
                setTimeout(() => {
                    this.pageNum = 1;
                    this.list = [];
                    this.hasMore = true;
                    const params = this.getParams();
                    this.getWaitList(params);
                }, 1000);
            }
        },
        async getWaitList(params) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await get_wait_list(params).finally(() => {
                closeToast();
                uni.stopPullDownRefresh();
            });
            if (res.code === '200') {
                const { list, total } = res.data;
                this.list.push(...list);

                if (this.list.length === total) {
                    this.hasMore = false;
                }
            }
        },
        initData() {
            const params = this.getParams();
            this.getWaitList(params);
        },
        getParams() {
            const merchantId = this.merchantInfo.merchantId;
            const mobile = this.userInfo.mobile;
            const { pageNum, pageSize } = this;
            const params = {
                merchantId,
                mobile,
                pageNum,
                pageSize
            };
            return params;
        }
    }
};
</script>

<style lang="scss" scoped>
.wait {
    width: 100%;
    min-height: 100vh;
    background-color: #f7f7f7;

    .content {
        width: inherit;
        padding: 0 16px 16px 16px;
        box-sizing: border-box;
    }
}
</style>
