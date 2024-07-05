<template>
    <!--账单详情-->
    <Modal v-model="visible" modalType="detail" :title="$t('billDetail')" @confirm="" @cancel="visible = false">
        <b-row class="d-flex justify-content-center mb-20">
            <b-col lg="10" md="12" sm="12">
                <div class="font-weight-bolder mb-24 mt-24">仓山万达旗舰店M0001</div>
                <div class="detail--content">
                    <div class="itemWrp">
                        <!--套餐名称-->
                        <div class="itemWrp-title">套餐名称</div>
                        <div class="itemWrp-text">等位中给</div>
                    </div>
                    <div class="itemWrp">
                        <!--有效期-->
                        <div class="itemWrp-title">有效期</div>
                        <div class="itemWrp-text">2022-12-12 至 2023-12-12</div>
                    </div>
                    <div class="itemWrp">
                        <div class="itemWrp-title">订单号</div>
                        <div class="itemWrp-text">线上取号</div>
                    </div>
                    <div class="itemWrp">
                        <div class="itemWrp-title">金额</div>
                        <div class="itemWrp-text">线上取号</div>
                    </div>
                    <div class="itemWrp">
                        <div class="itemWrp-title">状态</div>
                        <div class="itemWrp-text">线上取号</div>
                    </div>
                    <div class="itemWrp">
                        <div class="itemWrp-title">支付方式</div>
                        <div class="itemWrp-text">自主到店</div>
                    </div>
                    <div class="itemWrp">
                        <div class="itemWrp-title">付款时间</div>
                        <div class="itemWrp-text flex-column">
                            <div>07:58:11 PM</div>
                            <div>2022-12-31</div>
                        </div>
                    </div>
                    <div class="itemWrp">
                        <div class="itemWrp-title">生效时间</div>
                        <div class="itemWrp-text flex-column">
                            <div>07:58:11 PM</div>
                            <div>2022-12-31</div>
                        </div>
                    </div>
                    <div class="itemWrp" style="width: 100%">
                        <div class="itemWrp-title" style="width: 17.5%">订单详情</div>
                        <div class="itemWrp-text">自主到店</div>
                    </div>
                    <div class="itemWrp" style="width: 100%">
                        <div class="itemWrp-title" style="width: 17.5%">套餐详情</div>
                        <div class="itemWrp-text">自主到店sdf士大夫士大夫但是士大夫说的</div>
                    </div>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
export default {
    data() {
        return {
            visible: false
        };
    }
};
</script>

<style lang="scss" scoped>
.detail {
    &--header {
        width: 100%;
        padding: 0 10%;
        margin-top: 2.85rem;
        display: flex;
        &--item {
            width: 33%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            .fontBold {
                font-weight: 400;
                color: #333333;
            }
            .remark {
                font-weight: 400;
                color: #999999;
            }
        }
    }
    &--content {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        border: 1px solid #e6e6e6;
        .itemWrp {
            width: 50%;
            display: flex;
            justify-content: flex-start;
            &-title {
                width: 35%;
                background-color: #f5f5fa;
                display: flex;
                justify-content: flex-end;
                align-items: center;
                border-right: 1px solid #e6e6e6;
                padding: 0.85rem 1.14rem 0.85rem 0;
                color: #999999;
                font-size: 1rem;
                line-height: 1.71rem;
                font-weight: 400;
            }
            &-text {
                display: flex;
                justify-content: flex-start;
                align-items: center;
                padding: 0.85rem 0 0.85rem 1.42rem;
                color: #333333;
                line-height: 1.71rem;
                font-weight: 400;
                &-main {
                    color: #333333 !important;
                }
            }
            .flex-column {
                flex-direction: column;
                align-items: flex-start;
            }
            &:nth-child(n + 3) {
                border-top: 1px solid #e6e6e6;
            }
            &:nth-child(2n) {
                border-left: 1px solid #e6e6e6;
            }
        }
    }
}

.closeBtn {
    font-size: 1rem;
    margin-bottom: 4.28rem;
}
</style>
