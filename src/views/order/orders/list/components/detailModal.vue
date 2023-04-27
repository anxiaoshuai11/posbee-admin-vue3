<template>
    <Modal v-model="isShowDialog" modalType="detail" title="订单详情" @confirm="" @cancel="dialogClose">
        <LineTitle title="订单详情"></LineTitle>
        <b-form @submit.prevent>
            <b-row>
                <b-col cols="12" v-for="(item, index) in infoForm" :key="index">
                    <b-form-group :label="item.label" label-for="h-first-name" label-cols-md="2">
                        <b-form-input id="h-first-name" v-model="item.text" />
                    </b-form-group>
                </b-col>
            </b-row>
        </b-form>
        <LineTitle title="餐品详情"></LineTitle>
        <ul class="list-unstyled">
            <b-media tag="li" class="my-1 p-16" v-for="item in 3" :key="item" style="border:1px solid #ccc;">
                <template v-slot:aside>
                    <b-img blank blank-color="#cba" width="72" alt="placeholder"></b-img>
                </template>
                <div class="d-flex justify-content-between">
                    <div>
                        <h5 class="mt-0 mb-1">商品名称商品名称</h5>
                        <p class="mb-0 color999">商品规格</p>
                        <p class="mb-0 color999">商品规格</p>
                        <p class="mb-0 color999">商品规格</p>
                    </div>
                    <div class="d-flex font-weight-bolder">
                        <div>x2</div>
                        <div class="ml-2">$35.00</div>
                    </div>
                </div>
                <div v-if="notes" class="color999 mt-1">备注备注备注备注备注</div>
            </b-media>

        </ul>
        <div class="notes">备注： 无</div>
        <div class="line mt-1"></div>
        <div class="mt-1">
            <b-form @submit.prevent>
                <b-row>
                    <b-col cols="12" v-for="(item, index) in payInfoForm" :key="index">
                        <b-form-group :label="item.label" label-for="h-first-name" label-cols-md="10">
                            <b-form-input id="h-first-name" v-model="item.text" />
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </div>
        <div class="line mt-1 mb-1"></div>
        <LineTitle title="退款详情"></LineTitle>
        <b-form @submit.prevent class="mt-1">
            <b-row>
                <b-col cols="12" v-for="(item, index) in refundInfoForm" :key="index">
                    <b-form-group :label="item.label" label-for="h-first-name" label-cols-md="2">
                        <b-form-input id="h-first-name" v-model="item.text" />
                    </b-form-group>
                </b-col>
            </b-row>
        </b-form>
    </Modal>
</template>
<script>
export default {
    props: {
        isShowDialog: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            infoForm: [
                { label: '订单号', text: "20221231058265" },
                { label: '单号', text: "#2" },
                { label: '客户信息', text: "李敏(+251131)" },
                { label: '点餐渠道', text: "在线点餐" },
                { label: '就餐方式', text: "外卖" },
                { label: '订单状态', text: "配送中" },
                { label: '取餐码', text: "A002" },
                { label: '预计送达时间', text: "2022-12-08 08:58:00" },
            ],
            payInfoForm: [
                { label: '积分点券', text: "20221231058265" },
                { label: '优惠券', text: "#2" },
                { label: '小费', text: "李敏(+251131)" },
                { label: '打包费', text: "在线点餐" },
                { label: '配送费', text: "外卖" },
                { label: '平台费用', text: "配送中" },
                { label: '其他费用', text: "A002" },
                { label: '总计', text: "2022-12-08 08:58:00" },
            ],
            refundInfoForm:[
                { label: '退款订单', text: "20221231058265" },
                { label: '退款时间', text: "#2" },
                { label: '退款金额', text: "李敏(+251131)" },
                { label: '退款状态', text: "在线点餐" },
                { label: '操作人', text: "外卖" },
                { label: '退款原因', text: "配送中" },
                { label: '预计送达时间', text: "A002" },
            ]
        };
    },
    methods: {
        dialogClose() {
            this.$emit('dialogClose');
        }
    }
}


</script>
<style lang="scss" scoped>
.form-control {
    border: none !important;
}

::v-deep .col-form-label {
    color: #999999 !important;
    text-align: right !important;
}
</style>