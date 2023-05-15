<template>
    <Modal v-model="packingModal" title="编辑小费" @confirm="confirm" @cancel="cancel">

        <b-row class="px-40">
            <b-col cols="12" md="12">
                <div class="font-medium-2 mt-2">打包费</div>
                <b-form-radio class="my-2" v-model="selected" name="some-radios" value="A">固定金额（单笔订单）
                    <b-input-group prepend="$" class="input-group-merge mt-1">
                        <b-form-input :disabled="disabledA"></b-form-input>
                    </b-input-group>
                </b-form-radio>
                <b-form-radio class="" v-model="selected" name="some-radios" value="B">订单金额的百分比（单笔订单）
                    <b-input-group append="%" class="input-group-merge mt-1">
                        <b-form-input :disabled="disabledB"></b-form-input>
                    </b-input-group>
                </b-form-radio>

                <div v-show="selected === 'B'">
                    <div class="font-medium-2 my-2">计算方式</div>
                    <div class="">
                        <b-form-radio v-for="item in modeOptions" :key="item.value" :value="item.value" class="mb-20"
                            v-model="modeValue">
                            {{ item.text }}
                        </b-form-radio>
                    </div>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>
<script>
export default {
    props: {
        packingModal: {
            type: Boolean,
            default: false
        }
    },
    watch: {
        packingModal: {
            handler(newVal) {
                this.packingModal = newVal
            },
            immediate: true,
        },

        selected(newVal) {
            console.log(newVal, ">>>>>");
            if (newVal === 'A') {
                this.disabledB = true
                this.disabledA = false
            } else if (newVal === 'B') {
                this.disabledA = true
                this.disabledB = false
            }
        }
    },
    data() {
        return {
            modeValue: 2,
            modeOptions: [
                { text: '按优惠前金额计算', value: 1 },
                { text: '按优惠后金额计算', value: 2 },
            ],
            selected: "A",
            disabledA: false,
            disabledB: true,
        };
    },
    methods: {
        confirm() {
            this.$emit('confirm');
        },
        cancel() {
            this.$emit('cancel')
        }
    }
}

</script>

<style lang="scss" scoped>
// .packing-modal{
//     border: 1px solid #000;
//     padding: 0 auto !important;
// }
</style>