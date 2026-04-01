<template>
    <Modal v-model="visible" size="md" :paddingZero="true" :title="$t('selectCancelOrderReason')" :confirmText="$t('confirmCancel')" @confirm="submitFun" @cancel="visible = false">
        <div class="p-40">
            <div class="mb-20">
                <span class="mr-32 fw-600 fs-24">#{{ orderInfo.orderSort }}</span>
            </div>
            <div class="mb-20">
                <span class="mr-32">{{ selectDictLabel(returMealTypeOPtions, orderInfo.orderType) }}</span>
                <span>{{ $t('timeofOrder') }}：{{ setCreatTime(orderInfo.createTime) }}</span>
            </div>
            <div class="mb-20 border-dashed"></div>
            <b-form-radio v-for="item in options" v-model="reasonType" name="some-radios" :value="item.id" :key="item.id" @change="typeChangeFun" style="margin-bottom: 20px">
                {{ item.name }}
            </b-form-radio>
            <b-form-textarea v-show="reasonType === 0" v-model="reason" id="textarea-default" maxLength="200" :placeholder="$t('enterCancelReason')" rows="3" />
            <small class="text-danger" v-show="showFromRule">{{ $t('reasonRequired') }}</small>
        </div>
        <div class="w-100 text-center tips py-12">
            <span>{{ $t('orderCancelTips') }}</span>
        </div>
    </Modal>
</template>

<script>
import { order_status_update, order_cancel_reason_list } from '@/api/modules/order';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';

export default {
    mixins: [orderAllStatus],
    data() {
        return {
            visible: false,
            reasonType: null,
            options: [],
            reason: null,
            showFromRule: false,
            orderInfo: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.visible = false;
                this.reasonType = null;
                this.reason = null;
            } else {
                order_cancel_reason_list(this.merchantDetail.merchantId).then((data) => {
                    this.options = [...data, { name: this.$t('other'), id: 0 }];
                });
            }
        }
    },
    methods: {
        submitFun({ showSubmitLoading, hideModal }) {
            if (this.reasonType === null) {
                this.showFromRule = true;
            } else if (!this.reason && this.reasonType === 0) {
                this.showFromRule = true;
            } else {
                showSubmitLoading(true);
                //取消原因类型 1:指定原因 2：自定义原因
                const data = {
                    cancelReason: this.reasonType === 0 ? this.reason : String(this.reasonType),
                    merchantId: this.merchantDetail.merchantId,
                    orderId: this.orderInfo.orderId,
                    cancelType: this.$store.state.user.visitToken ? 2 : 1,
                    cancelReasonType: this.reasonType === 0 ? 2 : 1,
                    status: 9
                };
                order_status_update(data)
                    .then((_) => {
                        showSubmitLoading(false);
                        this.$message.success();
                        this.$bus.$emit('updateOrderList');
                        hideModal();
                    })
                    .catch((_) => {
                        showSubmitLoading(false);
                    });
            }
        },
        typeChangeFun(val) {
            if (val !== 3) {
                this.showFromRule = false;
            }
        },
        setCreatTime(createTime) {
            return Date.intlDateTimeFormat({ timestamp: new Date(createTime).getTime(), format: 'MM/DD/YYYY hh:mm a' });
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep .modal-body {
    position: relative;
}
.border-dashed {
    border-bottom: 1px dashed #ebe9f1;
}
.tips {
    background-color: #fdf2e6;
    color: #a5652d;
}
::v-deep .custom-radio {
    margin-top: 20px;
}
</style>
