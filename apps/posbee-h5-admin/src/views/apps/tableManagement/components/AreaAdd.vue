<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="md" @confirm="confirm" @cancel="cancel">
        <validation-observer ref="form" tag="form">
            <b-form-group class="form-group-required" :label="$t('areaName')">
                <validation-provider #default="{ errors }" :name="$t('areaName')" vid="name" rules="required">
                    <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                        <b-form-input v-model="form.name" :placeholder="$t('placeholder.areaName')" maxlength="15" />
                    </b-input-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
        </validation-observer>
    </Modal>
</template>
<script>
export default {
    props: {
        title: {
            //弹窗名
            type: String,
            default: ''
        },
        areaInfo: {
            //区域详情
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    watch: {
        areaInfo: {
            handler(newVal) {
                if (newVal.areaId) {
                    this.form = newVal;
                }
            },
            deep: true
        }
    },
    data() {
        return {
            visible: false,
            form: {}
        };
    },
    methods: {
        //提交
        confirm() {
            this.$refs.form.validate().then((success) => {
                if (!success) {
                    return;
                }
                this.$emit('confirm', this.form);
            });
        },
        //取消
        cancel() {
            this.visible = false;
            this.form = {};
        }
    }
};
</script>
<style lang="scss" scoped></style>
