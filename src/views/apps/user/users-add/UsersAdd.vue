<template>
    <Modal v-model.sync="visible" :title="$t('addCustomer')">
        <!-- <b-card> -->
        <b-tabs v-model="tabIndex">
            <!-- Tab: Information 单-->
            <b-tab>
                <template #title>
                    <span class="d-none d-sm-inline">{{ $t('addCustomer') }}</span>
                </template>
                <user-edit-tab-information class="mt-2 pt-75" ref="useraddInfo" :visible.sync="visible" />
            </b-tab>
            <!-- Tab: Account 批量-->
            <b-tab>
                <template #title>
                    <span class="d-none d-sm-inline">{{ $t('batchAdd') }}</span>
                </template>
                <user-edit-tab-account class="mt-2 pt-75" ref="useraddInfoBatch" :visible.sync="visible" />
            </b-tab>
        </b-tabs>
        <!-- </b-card> -->
        <div slot="footer">
            <b-button variant="outline-secondary" class="mb-1 mb-sm-0 mr-0 mr-sm-1" :block="$store.getters['app/currentBreakPoint'] === 'xs'" @click="cancel">
                {{ $t('cancel') }}
            </b-button>
            <b-button variant="primary" :block="$store.getters['app/currentBreakPoint'] === 'xs'" @click="addCustomer">
                {{ $t('save') }}
            </b-button>
        </div>
    </Modal>
</template>

<script>
import UserEditTabAccount from './UserEditTabAccount.vue';
import UserEditTabInformation from './UserEditTabInformation.vue';
export default {
    components: {
        UserEditTabAccount,
        UserEditTabInformation
    },
    data() {
        return {
            visible: false,
            tabIndex: 0
        };
    },
    methods: {
        addCustomer() {
            if (this.tabIndex === 1) {
                this.$refs.useraddInfoBatch.addCustomerBatch();
            } else {
                this.$refs.useraddInfo.addCustomer();
            }
        },
        cancel() {
            this.$refs.useraddInfo.resetForm();
            this.$refs.useraddInfoBatch.resetForm();
            this.visible = false;
            this.tabIndex = 0;
        }
    }
};
</script>

<style></style>
