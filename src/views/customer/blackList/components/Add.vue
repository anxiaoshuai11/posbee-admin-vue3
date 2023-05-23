<template>
    <Modal v-model="isAddModal" title="添加黑名单" confirmText="加入黑名单" @confirm="confirm" @cancel="isAddModal = false">
        <validation-observer ref="addNewRules" tag="form">
            <b-form @submit.prevent>
                <b-row>
                    <b-col cols="12" class="mt-2">
                        <validation-provider>
                            <b-form-group label="手机号">
                                <b-form-input class="mt-2" v-model="paramsList.mobile" placeholder="必填，请输入加入黑名单手机号" />
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <b-col cols="12" class="mt-2">
                        <b-form-group label="备注">
                            <b-form-textarea class="mt-2" v-model="paramsList.remark" size="sm"
                                placeholder="必填，请输入加入黑名单的原因"></b-form-textarea>
                        </b-form-group>
                    </b-col>
                    <b-col>
                        <div class="colorFF3A3A mt-2 mb-2">*添加为黑名单后，该手机号将无法进行点餐、等位、预约等操作，请谨慎操作</div>
                    </b-col>
                </b-row>

            </b-form>
        </validation-observer>
        <template #modal-footer>
            <b-button></b-button>
        </template>
    </Modal>
</template>
<script>
export default {
    props: {
        isAddModal: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            // isAddModal: false,
            paramsList: {
                mobile: '',
                remark: ''
            }
        };
    },
    methods:{
        confirm({hideModal, showSubmitLoading}){
            this.$emit('confirm',{hideModal, showSubmitLoading}, this.paramsList)
        }
    }
}



</script>
