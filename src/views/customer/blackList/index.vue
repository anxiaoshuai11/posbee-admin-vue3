<template>
    <div>
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('blackList')"></SubTitle>
            <div>
                <b-button class="mr-2" size="md" variant="primary" @click="$refs.addModal.isAddModal = true">{{ $t('addBlackList') }}</b-button>
                <b-button size="md" variant="primary" @click="removeBtn(0)">{{ $t('removeBlackList') }}</b-button>
            </div>
        </div>
        <div class="default-card pb-24 mt-1">
            <!-- search form-->
            <b-form class="px-40 pt-20">
                <b-row>
                    <b-col cols="12" lg="2" md="4" sm="12" class="d-flex align-items-center flex-wrap">
                        <!--手机号-->
                        <b-form-group :label="$t('mobile')" label-for="input-default" class="w-100">
                            <b-form-input v-model="mobile" :placeholder="$t('placeholder.inputMobile')" />
                        </b-form-group>
                    </b-col>
                    <b-col cols="12" lg="2" md="4" sm="12" class="d-flex justify-content-start align-items-start pt-24">
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="queryList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn w-94 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{ $t('reset') }}</b-button>
                    </b-col>
                </b-row>
            </b-form>
            <!-- table -->
            <b-table ref="blackListTable" class="position-relative mt-2" :items="tableData" responsive :fields="tableColumns" primary-key="id" show-empty :empty-text="$t('tableNoData')">
                <template v-slot:head(check)="{ item }">
                    <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox v-model="tableChecked" :value="item.id"></b-form-checkbox>
                </template>
                <template #cell(createTime)="{ item }">
                    <div class="ws-noWrp">
                        <div class="color333">{{ item.createTime | formatAMPM() }}</div>
                    </div>
                </template>
                <!-- Column: Actions -->
                <template #cell(actions)="{ item }">
                    <b-button variant="flat-primary" class="p-0" @click="editbtn(item)">{{ $t('edit') }}</b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="removeBtn([item.id])">{{ $t('removeBlackList') }}</b-button>
                </template>
            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />

            <AddModal ref="addModal" @confirm="confirmBtn"></AddModal>
        </div>
    </div>
</template>
<script>
import AddModal from './components/Add.vue';
import { customer_list, customer_black_add, customer_black_update, customer_black_delete } from '@/api/modules/customer';
import { formatAMPM } from '@/utils/time';
import { tableCheck } from '@/mixins/tableCheck';
import { mapState } from 'vuex';
export default {
    components: {
        AddModal
    },
    mixins: [tableCheck],
    data() {
        return {
            tableColumns: [
                { key: 'check', label: '', width: '50px' },
                { key: 'mobile', label: this.$t('mobile') },
                { key: 'remark', label: this.$t('remark') },
                { key: 'createTime', label: this.$t('creatTime') },
                { key: 'actions', label: this.$t('actions') }
            ],
            tableData: [],
            mobile: '',
            orderStatusOptions: [],
            orderStatus: '',
            datePicker: [],
            tableChecked: [],
            pagination: {
                pageSize: 10,
                pageNum: 1
            },
            totalRows: 0
        };
    },
    filters: {
        formatAMPM
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantList'])
    },
    mounted() {
        this.getList();
    },
    methods: {
        getList() {
            let data = {
                condition: {
                    isDelete: 0,
                    merchantId: this.userInfo.merchantId,
                    mobile: this.mobile
                },
                // order:{  排序  asc：false 倒序
                //   asc:false,
                //   column: 'mobile'
                // },
                ...this.pagination
            };
            customer_list(data).then((res) => {
                this.tableData = res.list;
                this.totalRows = res.total;
            });
        },
        queryList() {
            this.getList();
        },
        resetSearchBtn() {
            this.mobile = '';
            this.getList();
        },
        //编辑
        editbtn(val) {
            this.$refs.addModal.paramsList = val;
            this.$refs.addModal.isAddModal = true;
        },
        //删除/批量删除
        removeBtn(id) {
            let ids = id || this.tableChecked;
            if (!ids.length) {
                this.$message.show({
                    title: this.$t('selectedItems'),
                    icon: 'none',
                    variant: 'secondary'
                });
                return;
            }
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('removeBlackTip'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    customer_black_delete({
                        merchantId: this.userInfo.merchantId,
                        ids
                    }).then(() => {
                        this.getList();
                        showSubmitLoading(false);
                        hideModal();
                        this.$message.success();
                    });
                }
            });
        },
        // 添加黑名单
        confirmBtn({ hideModal, showSubmitLoading }, val) {
            let data = {
                ...val,
                merchantId: this.userInfo.merchantId
            };
            showSubmitLoading(true);
            if (val.id) {
                customer_black_update(data).then((res) => {
                    this.$message.success();
                    showSubmitLoading(false);
                    hideModal();
                });
            } else {
                customer_black_add(data).then((res) => {
                    this.$message.success();
                    showSubmitLoading(false);
                    hideModal();
                });
            }
            this.getList();
        },
        paginationFun(val) {
            this.pagination = val;
            this.getList();
        }
    }
};
</script>
<style lang="scss" scoped>
.resetBtn {
    margin-left: 20px;
}
</style>
