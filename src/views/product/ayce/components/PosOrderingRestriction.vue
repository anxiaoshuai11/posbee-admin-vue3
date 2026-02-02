<template>
    <div class="default-card mt-12 p-20">
        <b-form-group>
            <LineTitle :title="$t('posOrderingRestrictions')"></LineTitle>
            <div class="p-16">
                <b-form-radio-group v-model="localValue" stacked @input="handleChange">
                    <b-form-radio value="prompt" class="mb-8">
                        {{ $t('posRestrictionPrompt') }}
                    </b-form-radio>
                    <b-form-radio value="strict">
                        {{ $t('posRestrictionStrict') }}
                    </b-form-radio>
                </b-form-radio-group>
                <b-button class="w-94 mt-4" variant="primary" :disabled="saving" @click="handleSave">{{ $t('save') }}</b-button>
            </div>
        </b-form-group>
    </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
    name: 'PosOrderingRestriction',
    props: {
        value: {
            type: String,
            default: 'strict'
        }
    },
    data() {
        return {
            localValue: 'strict',
            saving: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        value: {
            immediate: true,
            handler(newVal) {
                this.localValue = newVal || 'strict';
            }
        }
    },
    methods: {
        handleChange() {
            this.$emit('input', this.localValue);
        },

        async handleSave() {
            this.saving = true;
            try {
                // TODO: 调用后端API保存POS端点餐限制设置
                // await savePosRestriction({
                //     merchantId: this.merchantDetail.merchantId,
                //     posRestrictionType: this.localValue
                // });

                await new Promise((resolve) => setTimeout(resolve, 500));
                this.$message.success();
                this.$emit('save', this.localValue);
            } catch (error) {
                this.$message.show({
                    title: error.message || this.$t('saveFailed'),
                    icon: 'none',
                    variant: 'danger'
                });
            } finally {
                this.saving = false;
            }
        }
    }
};
</script>
