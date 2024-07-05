<template>
    <!--编辑备注-->
    <Modal v-model="visible" :title="$t('editRemark')" size="md" @confirm="handleConfirm" @cancel="visible = false">
        <b-row class="mb-20">
            <b-col>
                <validation-observer ref="remarkForm" #default="{ invalid }">
                    <validation-provider #default="{ errors }" :name="$t('remark')" rules="max:200">
                        <b-form-group :label="$t('remark')">
                            <b-form-textarea id="textarea-default" v-model="remark" rows="6" />
                        </b-form-group>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </validation-observer>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
export default {
    props: {
        curItem: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            visible: false,
            remark: ''
        };
    },
    watch: {
        curItem(newVal) {
            this.remark = newVal.remark || '';
        }
    },
    methods: {
        handleConfirm() {
            this.$refs.remarkForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                this.$emit('confirm', this.remark);
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
