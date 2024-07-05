<template>
    <Modal v-model="visible" :title="$t('updateDes')" size="lg" :cancel-text="$t('cancel')" :confirm-text="$t('save')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="d-flex justify-content-center p-20">
            <b-col>
                <b-form-textarea id="textarea-default" v-model="description" :placeholder="$t('placeholder.inputmealDes')" maxLength="800" rows="4" />
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { meal_all, meal_barch_update_des } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    props: {
        tableChecked: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false,
            description: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealIds'])
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                Object.assign(this.$data, this.$options.data());
                return;
            }
        }
    },
    methods: {
        submitFun({ showSubmitLoading }) {
            showSubmitLoading(true);
            meal_barch_update_des({
                description: this.description,
                mealIds: this.mealIds,
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                this.$message.success();
                this.visible = false;
                showSubmitLoading(false);
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.h-24vh {
    width: 100%;
    height: 24vh;
}
</style>
