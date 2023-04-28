<template>
    <Modal v-model="isAddModal"  title="添加黑名单" confirmText="加入黑名单" @confirm="$emit('confirm', remark)" @cancel="dialogClose">
        <validation-observer ref="addNewRules" tag="form">
        <b-form @submit.prevent>
            <b-row>
                <!-- first name -->
                <b-col cols="12" class="mt-2">
                    <validation-provider>
                        <b-form-group label="退款原因" label-for="v-first-name">
                            <b-form-input class="mt-2" id="v-first-name" v-model="reason" placeholder="必填，请输入加入黑名单手机号" />
                        </b-form-group>
                    </validation-provider>
                </b-col>
                <!-- first name -->
                <b-col cols="12" class="mt-2">
                    <b-form-group label="备注" label-for="v-first-name">
                        <b-form-textarea class="mt-2" id="textarea-small" size="sm" placeholder="必填，请输入加入黑名单的原因"></b-form-textarea>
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

        };
    },
}



</script>