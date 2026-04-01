<template>
    <Modal v-model="visible" :title="$t('edit')" :cancel-text="$t('cancel')" size="md" @confirm="confirm" @cancel="cancel">
        <div class="py-40 px-32">
            <b-form-group class="form-group-required" :label="$t('menuName')">
                <validation-provider #default="{ errors }" :name="$t('menuName')" vid="classification" rules="required">
                    <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                        <b-form-input v-model="obj.name" :placeholder="$t('menuNameRequire')" maxlength="100" />
                    </b-input-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
        </div>
    </Modal>
</template>

<script>
export default {
    props: {
        tab: {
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
        tab: {
            handler(newVal) {
                if (newVal) {
                    this.obj = JSON.parse(JSON.stringify(newVal));
                }
            },
            deep: true
        }
    },
    methods: {
        confirm() {
            if (this.obj.name === '') return;
            this.$emit('confirm', this.obj);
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

<style lang="scss" scoped>
.down-icon {
    transition: transform 0.5s ease-in-out; /* 添加过渡效果 */
}
/* 过渡效果的 CSS */
.des-fade-enter-active,
.des-fade-leave-active {
    transition: 0.5s;
}
.des-fade-enter,
.des-fade-leave-to {
    transform: scale(0);
}
.des-fade-enter-to,
.des-fade-leave {
    transform: scale(100%);
}
</style>
