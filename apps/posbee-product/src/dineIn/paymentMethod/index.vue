<template>
    <div class="paymentMethod">
        <NavBar :title="$t('paymentMethod')"></NavBar>
        <div class="content">
            <div class="payment-list">
                <div class="payment-item" v-for="(item, index) in paymentList" :key="index" @click="selectPayment(item)">
                    <div class="left">
                        <img class="icon" :src="item.icon" alt="" />
                        <span class="name">{{ item.name }}</span>
                    </div>
                    <div class="right">
                        <img class="check" v-if="selectedPayment === item.id" src="@/assets/images/common/icon_check_active.png" alt="" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            paymentList: [],
            selectedPayment: null
        };
    },
    mounted() {
        this.initData();
    },
    methods: {
        initData() {
            const query = this.$route.query;
            if (query?.paymentList) {
                this.paymentList = JSON.parse(query.paymentList);
            }
        },
        selectPayment(item) {
            this.selectedPayment = item.id;
        }
    }
};
</script>

<style lang="scss" scoped>
.paymentMethod {
    width: 100%;
    min-height: 100vh;
    background-color: #f5f5f8;
    .content {
        padding: 10px;
        .payment-list {
            .payment-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px;
                background-color: #ffffff;
                border-radius: 10px;
                margin-bottom: 10px;
                cursor: pointer;
                .left {
                    display: flex;
                    align-items: center;
                    .icon {
                        width: 24px;
                        height: 24px;
                        margin-right: 10px;
                    }
                    .name {
                        font-size: 14px;
                        color: #333333;
                    }
                }
                .right {
                    .check {
                        width: 20px;
                        height: 20px;
                    }
                }
            }
        }
    }
}
</style>
