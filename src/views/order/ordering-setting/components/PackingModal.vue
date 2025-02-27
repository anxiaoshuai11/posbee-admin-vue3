<template>
    <Modal v-model="visible" :title="$t('editPackage')" @confirm="confirm" @cancel="cancel">
        <b-row>
            <b-col cols="12" md="4"></b-col>
            <b-col cols="12" md="8">
                <div class="font-medium-2 mt-2">{{ $t('package') }}</div>
                <validation-observer ref="packfeeForm">
                    <b-form-radio class="my-2" v-model="selected" name="some-radios" value="1">
                        {{ $t('fixedPrice') }}
                        <validation-provider #default="{ errors }" name="packFeeCents" vid="packFeeCents" rules="postivedigits">
                            <b-input-group prepend="$" class="input-group-merge mt-1">
                                <b-form-input :disabled="disabledA" v-model="packFeeCents"></b-form-input>
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-radio>
                    <b-form-radio class="" v-model="selected" name="some-radios" value="2">
                        {{ $t('pricePercent') }}
                        <validation-provider #default="{ errors }" name="packFeePercent" vid="packFeePercent" rules="postivedigits">
                            <b-input-group append="%" class="input-group-merge mt-1">
                                <b-form-input :disabled="disabledB" v-model="packFeePercent"></b-form-input>
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-radio>
                </validation-observer>

                <div v-show="selected === '2'">
                    <div class="font-medium-2 my-2">{{ $t('caluWay') }}</div>
                    <div class="">
                        <b-form-radio v-for="item in modeOptions" :key="item.value" :value="item.value" class="mb-20" v-model="modeValue">
                            {{ item.text }}
                        </b-form-radio>
                    </div>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>
<script>
import { ValidationProvider, ValidationObserver } from 'vee-validate';
import { multiply100, divide100 } from '@/utils/calculate';
export default {
    components: {
        ValidationProvider,
        ValidationObserver
    },
    props: {
        formData: {
            type: [Array, Object],
            default: () => []
        }
    },
    data() {
        return {
            visible: false,
            modeValue: 2,
            packFeeCents: '',
            packFeePercent: '',
            modeOptions: [
                { text: this.$t('beforeDiscount'), value: 2 },
                { text: this.$t('afterDiscount'), value: 3 }
            ],
            selected: '1',
            disabledA: false,
            disabledB: true
        };
    },
    watch: {
        selected(newVal) {
            if (newVal === '1') {
                this.disabledB = true;
                this.disabledA = false;
                this.packFeePercent = '';
            } else if (newVal === '2') {
                this.disabledA = true;
                this.disabledB = false;
                this.packFeeCents = '';
            }
        },
        visible(newVal) {
            if (newVal) {
                let { formData } = this;
                if (formData.packFeeType !== 1) {
                    this.disabledA = true;
                    this.disabledB = false;
                    this.packFeePercent = this.formatBy100(formData.packFeePercent, 2);
                    this.selected = '2';
                    this.modeValue = formData.packFeeType;
                } else {
                    this.disabledB = true;
                    this.disabledA = false;
                    this.packFeeCents = this.except100(formData.packFeeCents);
                    this.selected = '1';
                }
            }
        }
    },

    methods: {
        confirm({ hideModal, showSubmitLoading }) {
            this.$refs.packfeeForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                let type = '';
                if (this.selected == 1) {
                    // 固定金额
                    type = 1;
                } else if (this.selected == 2) {
                    // 订单百分比
                    //  type->2 优惠前金额  type->3 优惠后金额
                    this.modeValue == 2 ? (type = 2) : (type = 3);
                }
                let data = {
                    type: type,
                    packFeeCents: multiply100(Number(this.packFeeCents)),
                    packFeePercent: divide100(Number(this.packFeePercent))
                };
                this.$emit('confirm', { hideModal, showSubmitLoading }, data);
            });
        },
        cancel() {
            this.visible = false;
            this.selected = '1';
            this.packFeeCents = '';
            this.packFeePercent = '';
        }
    }
};
</script>

<style lang="scss" scoped>
// .packing-modal{
//     border: 1px solid #000;
//     padding: 0 auto !important;
// }
</style>
