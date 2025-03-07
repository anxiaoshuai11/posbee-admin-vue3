<template>
    <Modal v-model="visible" size="xl" :title="$t('joinOurOrganization')" @cancel="visible = false">
        <b-overlay :show="submitLoading" rounded="lg">
            <b-table
                class="my-table"
                :items="tableList"
                responsive="lg"
                :fields="tableColumns"
                :sort-by.sync="sortBy"
                :sort-desc.sync="sortDesc"
                show-empty
                primary-key="id"
                no-sort-reset
                no-local-sorting
                sticky-header
                no-border-collapse
                hover
                :empty-text="$t('tableNoData')"
            >
                <template #cell(merchantName)="{ item }">
                    <b-media vertical-align="center" style="align-items: center">
                        <template #aside>
                            <b-avatar size="32" :src="item.logo" variant="light-primary" />
                        </template>
                        <b-link class="font-weight-bold d-block text-nowrap">
                            {{ item.merchantName }}
                        </b-link>
                    </b-media>
                </template>

                <template #cell(actions)="{ item }">
                    <div style="min-width: 120px">
                        <b-button variant="primary" @click="joinFun(item)">
                            {{ $t('join') }}
                        </b-button>
                    </div>
                </template>
            </b-table>
        </b-overlay>
        <template v-slot:footer>
            <span></span>
        </template>
    </Modal>
</template>
<script>
import { disorganization_merchant_list, organization_merchant_add } from '@/api/modules/organization';
export default {
    props: {
        organizationId: {
            type: Number,
            default: null
        }
    },
    data() {
        return {
            visible: false,
            submitLoading: false,
            tableColumns: [
                { key: 'merchantName', label: this.$t('merName'), i18Label: 'merName' },
                { key: 'mid', label: this.$t('merID'), i18Label: 'merID' },
                { key: 'concatMobile', label: this.$t('contactMobile'), i18Label: 'contactMobile' },
                { key: 'address', label: this.$t('address'), i18Label: 'address' },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            tableList: []
        };
    },
    computed: {},
    watch: {
        visible(newVal) {
            if (newVal) {
                this.getDisorganizationMerchantList();
            }
        }
    },
    methods: {
        //没有组织的门店列表
        getDisorganizationMerchantList() {
            disorganization_merchant_list().then((res) => {
                this.tableList = res;
            });
        },
        //加入组织
        joinFun(item) {
            if (this.submitLoading) {
                return;
            }
            this.submitLoading = true;
            const params = {
                merchantId: item.merchantId,
                organizationId: this.organizationId
            };
            organization_merchant_add(params)
                .then(() => {
                    this.$message.success();
                    this.getDisorganizationMerchantList();
                    this.$emit('updateList');
                })
                .catch((err) => {
                    console.log(err);
                })
                .finally(() => {
                    this.submitLoading = false;
                });
        }
    }
};
</script>
<style lang="scss" scoped>
.my-table {
    margin-top: 20px;
    padding-left: 20px;
}
.b-table-sticky-header {
    max-height: 670px; /* 根据需要调整高度 */
}
</style>
