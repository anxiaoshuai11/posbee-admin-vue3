<template>
    <Modal v-model="visible" :title="$t('updatePrice')" :confirm-text="$t('confirmBtn')" :cancel-text="$t('cancel')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="d-flex justify-content-center my-40">
            <b-col lg="8" md="10" sm="12">
                <div class="d-flex align-items-center">
                    <b-form-radio v-model="priceType" name="some-radios" :value="2">
                        <span>{{ $t('byFixedAmount') }}</span>
                    </b-form-radio>
                    <b-input-group prepend="$" class="input-group-merge w-160 ml-20">
                        <b-form-input type="number" v-model="fixedPrice" />
                    </b-input-group>
                </div>
                <div class="input-tips">{{ $t('mealPriceTooltip') }}</div>
                <div class="d-flex align-items-center mt-20">
                    <b-form-radio v-model="priceType" name="some-radios" :value="3">
                        <span>{{ $t('byPercent') }}</span>
                    </b-form-radio>
                    <b-input-group append="%" class="input-group-merge w-160 ml-20">
                        <b-form-input type="number" v-model="percentage" />
                    </b-input-group>
                </div>
                <div class="input-tips">{{ $t('mealPriceByPercent') }}</div>
                <div class="d-flex align-items-center mt-20">
                    <b-form-radio v-model="priceType" name="some-radios" :value="1">
                        <span>{{ $t('setFixedPrice') }}</span>
                    </b-form-radio>
                    <b-input-group prepend="$" class="input-group-merge w-160 ml-20">
                        <b-form-input type="number" @keydown="priceKeyDowFun" v-model="unifyPrice" />
                    </b-input-group>
                </div>
                <div class="input-tips">{{ $t('setFixedPriceTip') }}</div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { mapState } from 'vuex';
import { positiveIntegerFractionalPart } from '@/utils/validators';
import { meal_others_batch_update_price } from '@/api/modules/product';
import { divide100, multiply100 } from '@/utils/calculate';

export default {
    props: {
        //模式：餐品meal、菜单menu
        mode: {
            type: String,
            default: 'meal'
        },
        //所有餐品对象数组
        allMealTable: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false,
            //统一改价
            unifyPrice: '',
            //按固定金额增减
            fixedPrice: '',
            //按百分比增减
            percentage: '',
            priceType: 1
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealIds']),
        ...mapState('menuList', ['menuType'])
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.priceType = newVal > 0 ? 2 : 1;
            }
            if (!newVal) {
                this.unifyPrice = '';
                this.fixedPrice = '';
                this.percentage = '';
            }
        }
    },
    methods: {
        submitFun() {
            const { priceType, unifyPrice, fixedPrice, percentage } = this;

            let error = false;
            let price = '';
            //金额是否小于0
            let priceZero = false;

            if (priceType === 1) {
                if (!unifyPrice) {
                    error = true;
                }
                price = multiply100(Number(unifyPrice));
            } else if (priceType === 2) {
                if (!fixedPrice) {
                    error = true;
                }
                price = multiply100(Number(fixedPrice));
            } else if (priceType === 3) {
                if (!percentage) {
                    error = true;
                }
                price = divide100(Number(percentage));
            }
            if (error) {
                this.$message.show({
                    title: this.$t('enterNumber'),
                    icon: 'none',
                    variant: 'secondary'
                });
                return;
            }
            //input输入的是负数,则需要弹出确认弹窗
            if (price < 0) {
                this.mealIds.map((item) => {
                    //按固定金额加减
                    if (priceType === 2) {
                        if (Number(item.minPrice) - Math.abs(price) < 0) {
                            priceZero = true;
                        }
                    } else if (priceType === 3) {
                        //按百分比增减
                        if (Number(item.minPrice) * (1 - Math.abs(price)) < 0) {
                            priceZero = true;
                        }
                    }
                });
            }
            let params = {
                mealIds: this.mealIds,
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType,
                price,
                priceType
            };
            //价格小于0
            if (priceZero) {
                this.priceZeroCConfirmFun(params);
            } else {
                this.priceConfirmFun(params);
            }
        },
        //价格低于0时的确认弹窗
        priceZeroCConfirmFun(params) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('priceTips'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    this.mealBatchUpdatePrice(params, { hideModal, showSubmitLoading });
                }
            });
        },
        priceConfirmFun(params) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('updatePriceSureAgain'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    this.mealBatchUpdatePrice(params, { hideModal, showSubmitLoading });
                }
            });
        },
        mealBatchUpdatePrice(params, { hideModal, showSubmitLoading }) {
            meal_others_batch_update_price(params).then((res) => {
                this.$store.dispatch('mealList/getMealList');
                hideModal();
                showSubmitLoading(false);
                this.visible = false;
                this.$message.success();
            });
        },
        priceKeyDowFun(event) {
            positiveIntegerFractionalPart(event, this.unifyPrice);
        }
    }
};
</script>

<style scoped lang="scss">
.input-tips {
    color: #999999;
    margin-top: 12px;
    padding-left: 25px;
}
</style>
