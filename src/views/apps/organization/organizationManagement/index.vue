<template>
    <div>
        <div class="d-flex justify-content-between align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title">{{ $t('organizationManagement') }}</h2>
            </div>
            <b-button variant="primary" @click="addFun">{{ $t('addOrganization') }}</b-button>
        </div>

        <b-table
            class="my-table ml-20 mt-1"
            :items="tableList"
            responsive="lg"
            :fields="tableColumns"
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            show-empty
            primary-key="id"
            no-sort-reset
            no-local-sorting
            hover
            sticky-header
            no-border-collapse
            :empty-text="$t('tableNoData')"
        >
            <template #cell(merchantName)="{ item }">
                {{ item.merchantName.join(',') }}
            </template>

            <template #cell(actions)="{ item }">
                <div style="min-width: 120px">
                    <b-button variant="flat-primary" type="text" @click="editFun(item)">
                        <feather-icon icon="EditIcon" />
                        <!--Edit-->
                        <span class="align-middle ml-50">{{ $t('edit') }}</span>
                    </b-button>
                </div>
            </template>
        </b-table>

        <AddOrganizationModal ref="addOrganizationModal" :title="$t('add')" @confirm="submitAdd"></AddOrganizationModal>
    </div>
</template>
<script>
import { organization_list, add_organization } from '@/api/modules/organization';
import AddOrganizationModal from '../components/EditOrganizationModal';
import { mapState } from 'vuex';
export default {
    components: {
        AddOrganizationModal
    },
    data() {
        return {
            //默认降序
            sortBy: 'createTime',
            sortDesc: true,
            tableColumns: [
                { key: 'name', label: this.$t('organizationName'), i18Label: 'organizationName' },
                { key: 'merchantNum', label: this.$t('storeNum'), i18Label: 'storeNum' },
                { key: 'merchantName', label: this.$t('boundStore'), i18Label: 'boundStore' },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            tableList: []
        };
    },
    mounted() {
        this.getOrganizationList();
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    methods: {
        //组织列表
        getOrganizationList() {
            organization_list(this.userInfo.merchantId).then((res) => {
                this.tableList = res;
            });
        },
        goBackFun() {
            this.$router.go(-1);
        },
        //打开新增
        addFun() {
            this.$refs.addOrganizationModal.visible = true;
        },
        //打开编辑
        editFun(item) {
            this.$router.push({
                path: '/organization/organizationEdit',
                query: {
                    oId: item.id,
                    oName: item.name,
                    oTotal: this.tableList.length
                }
            });
        },
        //提交新增
        submitAdd(obj, showSubmitLoading) {
            showSubmitLoading(true);
            add_organization(obj)
                .then(() => {
                    this.$message.success();
                    this.getOrganizationList();
                    this.$refs.addOrganizationModal.visible = false;
                })
                .catch((err) => {
                    console.log(err);
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        }
    }
};
</script>
<style lang="scss" scoped>
.my-table {
    background: #fff;
}
::v-deep .b-table-sticky-header {
    max-height: 75vh; /* 根据需要调整高度 */
}
.cursor-pointer {
    display: flex;

    .title {
        font-weight: bold;
        margin-top: 5px;
        font-size: 24px;
    }
}
</style>
