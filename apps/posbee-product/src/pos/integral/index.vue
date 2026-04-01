<template>
    <div class="integral">
        <NavBar :title="$t('pointsDetails')">
            <template #right>
                <div class="rightWrp" @click.stop="openDatePopup">
                    <img class="icon" src="../../assets/images/mine/reservationOrder.png" alt="date icon" />
                </div>
            </template>
        </NavBar>
        <div class="totalWrp">
            <div class="totalWrp--total">
                <span class="totalWrp--total-text">{{ $t('totalPoints') }}</span>
                <span class="totalWrp--total-num">{{ totalPoints }}</span>
                <div class="totalWrp--total--rulesWrp" v-if="showRule" role="button" @click="updateintegralSettings">
                    <span class="text">{{ $t('rules') }}</span>
                    <!-- <img class="icon" src="../../assets/images/common/icon_right_white.png" alt="right arrow icon" /> -->
                </div>
            </div>
        </div>
        <div class="content">
            <div class="content--card">
                <div class="content--card--ulWrp" v-for="item in filterDataByMonth" :key="item.id">
                    <div class="content--card--ulWrp-date">
                        {{ $dayjs(item.month).format('MM/YYYY') }}
                    </div>
                    <div v-for="(time, index) in item.list" :key="index">
                        <Item :itemData="time"></Item>
                    </div>
                </div>
            </div>
        </div>
        <div class="divide" v-if="isBottom">
            {{ $t('viewMorePoints') }}
            <span role="button" @click="openDatePopup">{{ $t('selectTime') }}</span>
        </div>
        <!-- 选择时间 -->
        <DatePopup ref="DatePopup" @selectTime="selectTime"></DatePopup>
        <RulesModal ref="RulesModal" :IntegralRule="integralSettings"></RulesModal>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
    </div>
</template>

<script>
import Item from './components/Item.vue';
import DatePopup from './components/DatePopup.vue';
import RulesModal from './components/RulesModal.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import { get_point_list } from '@/api/modules/order.js';
import { showLoadingToast, closeToast } from 'vant';
import { convertToTimeStringInTimezone } from '@/utils/time.js';
import { useMainStore } from '@/store'
import { useSettingStore } from '@/store/setting'
export default {
    components: {
        Item,
        DatePopup,
        RulesModal,
        NavBar,
        LoginTimeoutModal
    },
    data() {
        return {
            pageVO: {
                pageNum: 1,
                pageSize: 20
            },
            startTime: '',
            endTime: '',
            list: [],
            totalPoints: 0,
            hasMore: true,
            // 是否到底部
            isBottom: false
        };
    },
    mounted() {
        this.initData();
    },
    computed: {
        integralSettings() { return useSettingStore().integralSettings },
        merchantDetail() { return useMainStore().merchantDetail },

        showRule() {
            return this.integralSettings.redeemEnable || this.integralSettings.orderObtainEnable || this.integralSettings.expireType === 2;
        },
        filterDataByMonth() {
            return this.list.reduce((filteredData, item) => {
                const createTime = this.$dayjs(item.createTime);
                const month = createTime.startOf('month').valueOf(); // 获取该月份的起始时间的毫秒时间戳
                const foundGroup = filteredData.find((group) => group.month === month);
                if (foundGroup) {
                    foundGroup.list.push(item); // 向已存在的分组中添加数据
                } else {
                    filteredData.push({
                        month,
                        list: [item]
                    }); // 创建一个新分组，并将数据添加到该分组中
                }
                return filteredData;
            }, []);
        }
    },
    /* TODO: implement custom pull-down refresh */
    onPullDownRefresh() {
        this.pageVO.pageNum = 1;
        this.list = [];
        this.hasMore = true;
        const data = this.getData();
        this.getPointList(data);
    },
    /* TODO: use IntersectionObserver or scroll event */
    onReachBottom() {
        const { hasMore } = this;
        if (hasMore) {
            this.pageVO.pageNum += 1;
            const params = this.getData();
            this.getPointList(params);
        } else {
            this.isBottom = true;
        }
    },
    methods: {
        getintegralSettings(...args) { return useSettingStore().getintegralSettings(...args) },
        updateintegralSettings() {
            this.getintegralSettings(this.merchantDetail.merchantId);
            this.$refs['RulesModal'].visible = true;
        },
        selectTime(res) {
            const { startTime, endTime } = res;

            this.startTime = convertToTimeStringInTimezone({
                timeString: `${startTime} 00:00:00`,
                format: 'YYYY-MM-DD HH:mm:ss'
            });
            this.endTime = convertToTimeStringInTimezone({
                timeString: `${endTime} 23:59:59`,
                format: 'YYYY-MM-DD HH:mm:ss'
            });

            this.pageVO.pageNum = 1;
            this.list = [];
            this.hasMore = true;
            const { pageVO } = this;
            const merchantId = this.merchantDetail.merchantId;
            const data = {
                merchantId,
                startTime: this.startTime,
                endTime: this.endTime,
                pageVO
            };
            this.getPointList(data);
        },
        async getPointList(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const res = await get_point_list(data).finally(() => {
                if (typeof window !== 'undefined' && typeof window.uni !== 'undefined' && typeof window.uni.stopPullDownRefresh === 'function') {
                    window.uni.stopPullDownRefresh();
                }
                closeToast();
            });
            if (res.code === '200') {
                const { list, pageNum, totalPage } = res.data.merchantPointsTransactionList;
                this.list.push(...list);
                this.totalPoints = res.data.totalPoints;
                if (pageNum >= totalPage) {
                    this.hasMore = false;
                }
            }
        },
        initData() {
            this.startTime = this.$dayjs().subtract(1, 'y').valueOf();
            this.endTime = this.$dayjs().valueOf();
            const date = this.getData();
            this.getPointList(date);
        },
        getData() {
            const merchantId = this.merchantDetail.merchantId;
            const { startTime, endTime, pageVO } = this;
            const data = {
                merchantId,
                startTime,
                endTime,
                pageVO
            };
            return data;
        },
        openDatePopup() {
            this.$refs['DatePopup'].visible = true;
        }
    }
};
</script>

<style lang="scss" scoped>
.rightWrp {
    width: 32.5px;
    height: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 25px;

    .icon {
        width: 32.5px;
        height: 32.5px;
        margin: 0;
    }
}

.integral {
    width: 100%;
    min-height: 100vh;
    background-color: #f5f5f5;
}

.totalWrp {
    width: inherit;
    height: 60px;
    padding: 0 16px;
    box-sizing: border-box;
    color: #333333;
    margin-top: 12px;

    &--total {
        width: inherit;
        height: inherit;
        background-color: #ffffff;
        border-radius: 8px;
        display: flex;
        align-items: center;
        padding: 0 16px;
        box-sizing: border-box;
        position: relative;

        &-text {
            color: #333333;
            font-size: 14px;
            font-weight: bold;
            line-height: 19.5px;
        }

        &-num {
            color: #7469f4;
            font-size: 18px;

            font-weight: 500;
            line-height: 25px;
            margin-left: 5px;
        }

        &--rulesWrp {
            height: 25px;
            padding: 5px 15px;
            position: absolute;
            right: 10px;
            border: 0.5px solid #7469f4;
            display: flex;
            align-items: center;

            border-radius: 25px;

            .text {
                font-weight: 500;
                font-size: 14px;
                line-height: 19.5px;
                color: #7469f4;
            }

            .icon {
                width: 12px;
                height: 12px;
                margin: 0;
            }
        }
    }
}

.content {
    width: 100%;
    padding: 0 16px 16px 16px;
    box-sizing: border-box;
    margin-top: 10px;

    &--card {
        width: 100%;
        background-color: #ffffff;
        border-radius: 8px;
        overflow: hidden;

        &--ulWrp {
            width: 100%;
            padding: 0 16px 16px 16px;
            box-sizing: border-box;

            &-date {
                width: inherit;
                height: 52px;
                border-bottom: 0.5px dotted #dfdfdf;
                display: flex;
                align-items: center;
                font-size: 16px;
                line-height: 22.5px;
                font-weight: 500;
            }
        }
    }
}

.divide {
    margin-bottom: 16px;
    text-align: center;
    font-size: 13px;
    color: #666;

    > text {
        color: #ff3a3a;
    }
}
</style>
