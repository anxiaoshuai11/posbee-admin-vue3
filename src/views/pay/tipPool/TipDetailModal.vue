<template>
    <div>
        <Modal v-model="visible" :title="$t('tipDetail')" :cancel-text="$t('cancel')" body-class="custom-modal-body">
            <div class="d-flex p-20">
                <b-tabs class="tab-style" v-model="activeIndex" vertical nav-wrapper-class="nav-vertical">
                    <b-tab :title="item.employeeName ? item.employeeName : '-'" v-for="item in list" :key="item.employeeId">
                        <div>
                            <div class="mt-12">{{ item.employeeName ? item.employeeName : '-' }} 丨 {{ $t('waiter') }}</div>
                            <div class="line mb-20 mt-20"></div>
                            <div class="d-flex justify-content-between mb-12">
                                <LineTitle :title="$t('recieveTipTotal')"></LineTitle>
                                <span class="fs-24">{{ dealPrice(item.tipPoolDetailVO.totalTipAmount) }}</span>
                            </div>
                            <!-- 现金小费 -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('cashTips') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.totalTipAmount) }}</div>
                            </div>
                            <!-- 非现金小费 -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('noCashTip') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.nonCashTipAmount) }}</div>
                            </div>
                            <!-- 总消费 -->
                            <div class="d-flex justify-content-between align-items-center mt-12 mb-12 total-text">
                                <div>{{ $t('totalTips') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.totalTipAmount) }}</div>
                            </div>
                            <!-- 现金gratuity -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('cashGratuity') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.cashGratuityAmount) }}</div>
                            </div>
                            <!-- 非现金gratuity -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('noCashGratuity') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.nonCashGratuityAmount) }}</div>
                            </div>
                            <!-- 总Gratuity -->
                            <div class="d-flex justify-content-between align-items-center mt-12 mb-12 total-text">
                                <div>{{ $t('totalGratuity') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.totalTipAmount) }}</div>
                            </div>
                            <!-- 现金服务费 -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('cashServiceCharge') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.cashServiceChargeAmount) }}</div>
                            </div>
                            <!-- 非现金服务费 -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('noCashServiceCharge') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.nonCashServiceChargeAmount) }}</div>
                            </div>
                            <!-- 总服务费 -->
                            <div class="d-flex justify-content-between align-items-center mt-12 mb-12 total-text">
                                <div>{{ $t('totalGratuity') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.totalServiceChargeAmount) }}</div>
                            </div>
                            <div class="line mb-20 mt-20"></div>
                            <!-- 贡献出的菜品金额 -->
                            <div class="d-flex justify-content-between mb-12">
                                <LineTitle :title="$t('contributionOutMealPrice')"></LineTitle>
                                <!-- <span>$20.72</span> -->
                            </div>
                            <b-table
                                ref="blackListTable"
                                class="position-relative mt-2"
                                :items="item.tipPoolDetailVO.contributionSaleAndMeal"
                                striped
                                responsive
                                :fields="tableColumns"
                                primary-key="id"
                                show-empty
                                :empty-text="$t('tableNoData')"
                            >
                                <template #cell(amount)="{ item }">
                                    {{ dealPrice(item.amount) }}
                                </template>
                                <template #cell(taxNetSales)="{ item }">
                                    {{ dealPrice(item.taxNetSales) }}
                                </template>
                                <template #cell(distributionAmount)="{ item }">
                                    {{ dealPrice(item.distributionAmount) }}
                                </template>
                                <template v-slot:empty>
                                    <div class="empty-table">
                                        <img src="@/assets/image/report/nodata.svg" alt="" />
                                        {{ $t('noMoreData') }}
                                    </div>
                                </template>
                            </b-table>
                            <div class="line mb-20 mt-20"></div>
                            <!-- 从当前小费池获得 -->
                            <div class="d-flex justify-content-between mb-12">
                                <LineTitle :title="$t('fromCurrentTipPool')"></LineTitle>
                            </div>
                            <!-- 获得的现金小费 -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('earnCashTip') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.earnedTip.earnedCashTip) }}</div>
                            </div>
                            <!-- 获得的非现金小费 -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('earnNoCashTip') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.earnedTip.earnedNonCashTip) }}</div>
                            </div>
                            <!-- 获得的现金Gratuity -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('earnCashGratuity') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.earnedTip.earnedCashGratuity) }}</div>
                            </div>
                            <!-- 获得的非现金Gratuity -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('earnNoCashGratuity') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.earnedTip.earnedNonCashGratuity) }}</div>
                            </div>
                            <!-- 获得的现金服务费 -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('earnCashServiceCharge') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.earnedTip.earnedCashServiceCharge) }}</div>
                            </div>
                            <!-- 获得的非现金服务费 -->
                            <div class="d-flex justify-content-between align-items-center mb-8">
                                <div>- {{ $t('earnNoCashServiceCharge') }}</div>
                                <div>{{ dealPrice(item.tipPoolDetailVO.earnedTip.earnedNonCashServiceCharge) }}</div>
                            </div>
                        </div>
                    </b-tab>
                </b-tabs>
            </div>
            <template #footer>
                <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="visible = false">{{ $t('closeModals') }}</b-button>
            </template>
        </Modal>
    </div>
</template>
<script>
export default {
    data() {
        return {
            visible: false,
            tableColumns: [
                {
                    key: 'sourceName',
                    label: this.$t('resource')
                },
                {
                    key: 'amount',
                    label: this.$t('reportAmount')
                },
                {
                    key: 'distributionRatio',
                    label: this.$t('divideRatio')
                },
                {
                    key: 'distributionAmount',
                    label: this.$t('amountCeded')
                }
            ],
            activeIndex: 0,
            list: []
        };
    },
    methods: {
        openModal(detail, index) {
            this.visible = true;
            this.activeIndex = index;
            this.list = detail;
        }
    }
};
</script>
<style lang="scss" scoped>
.total-text {
    font-weight: 600;
    font-size: 15px;
}
.tab-style {
    flex: 1;
    padding-right: 15px;
}
</style>
