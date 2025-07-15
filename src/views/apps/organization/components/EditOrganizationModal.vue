<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="md" @confirm="confirm" @cancel="cancel">
        <div class="py-40 px-32">
            <validation-observer ref="form" #default="{ invalid }">
                <b-form-group class="form-group-required" :label="$t('organizationName')">
                    <validation-provider #default="{ errors }" :name="$t('organizationName')" vid="classification" rules="required">
                        <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                            <b-form-input v-model="obj.name" :placeholder="$t('organizationNameRequire')" maxlength="100" />
                        </b-input-group>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </validation-observer>
        </div>
    </Modal>
</template>

<script>
export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        item: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    data() {
        return {
            visible: false,
            obj: {}
        };
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.obj = JSON.parse(JSON.stringify(this.item));
                }
            },
            immediate: true
        }
    },
    methods: {
        confirm({ showSubmitLoading }) {
            this.$refs.form.validate().then((success) => {
                if (!success) {
                    return;
                }
                showSubmitLoading(true);
                this.$emit('confirm', this.obj, showSubmitLoading);
            });
        },
        cancel() {
            this.reset();
            this.visible = false;
        },
        reset() {
            this.obj = {};
        }
    }
};
</script>

<style lang="scss" scoped></style>
