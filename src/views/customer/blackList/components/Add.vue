<template>
    <Modal v-model="isAddModal" :title="$t('addBlackList')" :confirmText="$t('pushBlackList')" @confirm="confirm" @cancel="cancel">
        <validation-observer ref="addNewRules">
            <b-form @submit.prevent>
                <b-row>
                    <b-col cols="12" class="mt-2">
                        <validation-provider #default="{ errors }" :name="$t('mobile')" rules="required">
                            <b-form-group :label="$t('mobile')">
                                <b-form-input class="mt-2" v-model="paramsList.mobile" :placeholder="$t('placeholder.enterBlackMobile')" />
                            </b-form-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-col>
                    <b-col cols="12" class="mt-2">
                        <validation-provider #default="{ errors }" :name="$t('remark')" rules="required|max:500">
                            <b-form-group :label="$t('remark')">
                                <b-form-textarea class="mt-2" v-model="paramsList.remark" size="sm"
                                    :placeholder="$t('placeholder.enterBlackReason')"></b-form-textarea>
                            </b-form-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-col>
                    <b-col>
                        <div class="colorFF3A3A mt-2 mb-2">{{ $t('template.pushBlackListTip') }}</div>
                    </b-col>
                </b-row>

            </b-form>
        </validation-observer>
    </Modal>
</template>
<script>
export default {
    data() {
        return {
            isAddModal: false,
            paramsList: {
                mobile: '',
                remark: ''
            }
        };
    },
    methods: {
        confirm({ hideModal, showSubmitLoading }) {
            this.$refs.addNewRules.validate().then(success => {
                if (!success) {
                    return
                }
                this.$emit('confirm', { hideModal, showSubmitLoading }, this.paramsList)
            })

        },
        cancel(){
            this.isAddModal = false
            this.paramsList = {}
        }
    }
}



</script>
