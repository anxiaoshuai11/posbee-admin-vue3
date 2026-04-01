<template>
    <div class="wait">
        <NavBar :title="$t('waitOrderList')"></NavBar>
        <div class="content">
            <van-pull-refresh v-model="isRefreshing" @refresh="onPullDownRefresh">
                <van-list
                    v-model:loading="listLoading"
                    :finished="finished"
                    :immediate-check="false"
                    :loading-text="$t('loading')"
                    :finished-text="list.length >= pageSize ? $t('noMoreItems') : ''"
                    @load="onListLoad"
                >
                    <div v-for="item in list" :key="item.tid">
                        <Item v-if="item.type == 1" :itemData="item" @cancelBtn="cancelBtn(item)" @click="toPageFun(item)"></Item>
                        <ReservationItem v-if="item.type == 2" :itemData="item" @cancelBtn="cancelBtn(item)" @click="toPageFun(item)"></ReservationItem>
                    </div>
                </van-list>
            </van-pull-refresh>
        </div>
        <div v-if="list.length === 0" class="empty">
            <img class="empty_img" src="../../assets/images/common/noOrder.png" alt="no orders" />
            <span class="empty_text">{{ $t('noOrders') }}</span>
        </div>
        <CancelModal ref="CancelModal" @confirm="confirmCancel"></CancelModal>
    </div>
</template>

<script>
import Item from './components/Item.vue';
import ReservationItem from './components/reservationItem.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import CancelModal from '@/components/CancelModal/CancelModal.vue';
import { reservation_cancel, wait_cancel, get_wait_reservation_list } from '@/api/modules/order.js';
import { List, PullRefresh, showLoadingToast, closeToast } from 'vant';
import 'vant/es/list/style';
import 'vant/es/pull-refresh/style';
import { useMainStore } from '@/store'
export default {
    components: {
        NavBar,
        CancelModal,
        Item,
        ReservationItem,
        [List.name]: List,
        [PullRefresh.name]: PullRefresh
    },
    data() {
        return {
            pageNum: 1,
            pageSize: 10,
            hasMore: true,
            list: [],
            total: 0,
            listLoading: false,
            finished: false,
            isRefreshing: false,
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
    methods: {
        onPullDownRefresh() {
            this.list = []
            this.total = 0;
            this.pageNum = 1;
            this.hasMore = true;
            this.finished = false;
            this.listLoading = true;
            const params = this.getParams();
            this.getWaitList(params);
        },
        onListLoad() {
            if (this.pageNum >= Math.ceil(this.total / this.pageSize) && this.total > 0) {
                this.finished = true;
                return;
            }
            if (this.hasMore) {
                this.listLoading = true;
                this.pageNum += 1;
                const params = this.getParams();
                this.getWaitList(params);
            }
        },
        cancelBtn(item) {
            this.selectCancelOrder = item;
            this.$refs['CancelModal'].visible = true;
        },
        toPageFun(item) {
            this.$gtagFun(item.type == 1 ? 'type_WaitToSelfDetail' : 'type_ReservationToSelfDetail');
            let type = item.type == 1 ? 'wait' : 'pre';
            let url =
                item.type == 1
                    ? {
                          path: '/pos/wpDetail/index',
                          query: {
                              type: type,
                              tid: item.tid
                          }
                      }
                    : {
                          path: '/pos/wpDetail/reservationIndex',
                          query: {
                              type: type,
                              tid: item.tid
                          }
                      };

            this.$router.replace(url);
        },
        confirmCancel() {
            const { selectCancelOrder } = this;
            this.$gtagFun(selectCancelOrder.type == 1 ? 'type_CancelWait' : 'type_CancelReservation');
            this.selectCancelOrder.type == 1 ? this.waitCancel(selectCancelOrder.tid) : this.reservationCancel(selectCancelOrder.tid);
        },
        eservationCancel(tid) {
            showLoadingToast({ forbidClick: false, duration: 0 });
            reservation_cancel(tid).then((res) => {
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
            }).finally(() => {
                closeToast();
            });
        },
        waitCancel(tid) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            wait_cancel(tid).then((res) => {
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
            }).finally(() => {
                closeToast();
            });
        },
        async getWaitList(params) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            get_wait_reservation_list(params).then((res) => {
                if (res.code === '200') {
                    const { list, total } = res.data;
                    this.total = total;
                    if (params.pageNum === 1) {
                        this.list = [];
                    }
                    this.list.push(...list);

                    if (this.list.length === total) {
                        this.hasMore = false;
                        this.finished = true;
                    }
                } else if (params.pageNum === 1) {
                    this.list = [];
                }
            }).finally(() => {
                closeToast();
                this.listLoading = false;
                this.isRefreshing = false;
            });
            
        },
        initData() {
            this.pageNum = 1;
            this.list = [];
            this.hasMore = true;
            this.finished = false;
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

.empty {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-top: 35vh;

    &_img {
        width: 90px;
        height: 90px;
    }

    &_text {
        color: #b9b9b9;
        font-size: 16px;
        line-height: 22px;
        margin-top: 5px;
    }
}
</style>
