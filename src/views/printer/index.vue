<template>
    <div class="flex-grow-1 d-flex flex-column">
        <div class="d-flex align-items-center justify-content-between">
            <h2 class="title">{{ $t('printerSetting') }}</h2>
            <div class="d-flex">
                <b-form @submit="productPrintingList">
                    <div class="d-flex">
                        <b-form-input v-model.lazy="searchForm.name" class="search" :placeholder="$t('placeholder.enterPrinteName')" />
                        <b-button class="search-btn" variant="primary" type="submit">
                            <feather-icon icon="SearchIcon" style="color: #d9d9d9" />
                        </b-button>
                    </div>
                </b-form>
                <b-button class="add-printer-btn ml-12" size="sm" variant="primary" @click="$refs.ActionModal.visible = true">
                    <feather-icon icon="PlusIcon" size="14" />
                    <span class="ml-8">{{ $t('addNewPrintePlan') }}</span>
                </b-button>
            </div>
        </div>
        <div class="default-card pb-20 mt-1 flex-grow-1 d-flex flex-column justify-content-between">
            <b-table
                class="mt-20 ws-noWrp"
                v-loading="loading"
                :items="tableData"
                responsive
                :fields="tableColumns"
                show-empty
                primary-key="id"
                :sort-by.sync="sortBy"
                :sort-desc.sync="sortDesc"
                hover
                :empty-text="$t('tableNoData')"
            >
                <template #cell(name)="{ item }">
                    <div class="word-break">{{ item.name }}</div>
                </template>
                <template #cell(printerIp)="{ item }">
                    <div v-if="item.printerIp" class="w-240 color999">
                        <div v-if="item.type === 1">{{ item.deviceName }}</div>
                        <div>{{ item.printerIp }}</div>
                    </div>
                    <div v-else class="w-280 text-danger">{{ $t('notRelated') }}</div>
                </template>
                <template #cell(actions)="{ item }">
                    <div class="ws-noWrp">
                        <b-button
                            variant="flat-primary"
                            :disabled="[1, 4, 5, 6].includes(item.type)"
                            :class="{ color333: [1, 4, 5, 6].includes(item.type) }"
                            class="p-0"
                            @click="openSelectUseScopeModal(item)"
                        >
                            {{ $t('printRange') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="copyFun(item.id)">
                            {{ $t('duplicate') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="editFun(item)">
                            {{ $t('edit') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun(item.id)">
                            {{ $t('delete') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="associatedPrinterFun(item)" v-if="!item.printerIp">
                            {{ $t('associatePrinter') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="disassociatePrintFun(item)" v-if="item.printerIp">
                            {{ $t('disassociate') }}
                        </b-button>
                    </div>
                </template>
            </b-table>
            <!--<Pagination :tableData="tableData" :totalRows="tableData.length" @pagination="paginationFun" />-->
        </div>
        <!--新建打印方案-->
        <ActionModal ref="ActionModal"></ActionModal>
        <!--前台打印方案-->
        <ForegroundPopup ref="ForegroundPopup"></ForegroundPopup>
        <!--后厨打印方案-->
        <KitchenPopup ref="KitchenPopup" @confirm="openPrintRangeDialogIfNeeded"></KitchenPopup>
        <!--标签打印方案-->
        <TagPopup ref="TagPopup" @confirm="openPrintRangeDialogIfNeeded"></TagPopup>
        <!--交易小票-->
        <TransactionPopup ref="TransactionPopup"></TransactionPopup>
        <!--交易小票-->
        <PackagingPopup ref="PackagingPopup"></PackagingPopup>
        <!--报表小票-->
        <ReportPopup ref="ReportPopup"></ReportPopup>
        <!--使用范围-->
        <SelectUseScopeModal ref="SelectUseScopeModal"></SelectUseScopeModal>
        <AssociatedPrinterModal ref="AssociatedPrinterModal" :id="schemeId"></AssociatedPrinterModal>
    </div>
</template>
<script>
import ActionModal from './ActionModal.vue';
import TagPopup from './TagPopup/index.vue';
import Search from './Search.vue';
import KitchenPopup from './KitchenPopup/index.vue';
import ForegroundPopup from './ForegroundPopup/index.vue';
import TransactionPopup from './TransactionPopup/index.vue';
import PackagingPopup from './PackagingPopup/index.vue';
import ReportPopup from './ReportPopup/index.vue';
import { diningStyleOption, typeOption } from '@/dictionary/printer';
import { mapState } from 'vuex';
import { printing_copy_new, printing_list, printing_remove, printing_unbind } from '@/api/modules/printer';
import SelectUseScopeModal from './components/SelectUseScopeModal.vue';
import AssociatedPrinterModal from './components/AssociatedPrinterModal.vue';

export default {
    name: 'printer',
    components: {
        SelectUseScopeModal,
        ForegroundPopup,
        KitchenPopup,
        Search,
        TagPopup,
        ActionModal,
        AssociatedPrinterModal,
        TransactionPopup,
        PackagingPopup,
        ReportPopup
    },
    data() {
        this.tableColumns = [
            { key: 'name', label: this.$t('printPlanName'), sortable: true },
            { key: 'typeText', label: this.$t('planType_2') },
            { key: 'printerIp', label: this.$t('printerStatus') },
            { key: 'actions', label: this.$t('operation') }
        ];
        this.typeOption = typeOption;
        this.diningStyleOption = diningStyleOption;
        return {
            tableData: [],
            searchForm: {},
            sortBy: '',
            sortDesc: true,
            loading: false,
            schemeId: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.productPrintingList();
        this.$bus.$on('productPrintingList', this.productPrintingList);
        //根据方案类型打开对于的样式配置弹窗
        this.$bus.$on('openTicketPopup', this.openPopup);
        //获取配置的多语言列表，在编辑方案的时候会用到
        this.$store.dispatch('printer/getLanguageList');
        //获取ticket样式的就餐方式多语言配置
        // this.$store.dispatch('printer/languageDetailMapKey')
    },
    beforeDestroy() {
        this.$bus.$off('productPrintingList');
        this.$bus.$off('openTicketPopup');
    },
    methods: {
        productPrintingList() {
            const { searchForm, merchantDetail } = this;
            this.loading = true;
            printing_list({
                dingStyleId: searchForm.diningStyle?.value || null,
                merchantId: merchantDetail.merchantId,
                name: searchForm.name || null,
                //方案类型 1:前台打印机 2:后厨打印机 3:标签打印机
                type: searchForm.type?.value || ''
            })
                .then((res) => {
                    this.tableData = (res || []).map((item) => {
                        //方案类型
                        let obj = this.typeOption.find((option) => option.value === Number(item.type));
                        if (obj) {
                            item.typeText = obj.label;
                        }
                        //就餐方式
                        if (item.dingStyleIds) {
                            item.dingStyleIds = JSON.parse(item.dingStyleIds).map((item) => {
                                let obj = this.diningStyleOption.find((option) => option.value === item);
                                return obj ? obj.label : '';
                            });
                            item.dingStyleIdsText = item.dingStyleIds.join('、');
                        }
                        if (!item.extendJson) {
                            return item;
                        }
                        //涉及小票
                        let extendJson = (item.extendJson = JSON.parse(item.extendJson));
                        let receiptIds = typeof extendJson.receiptIds === 'number' ? [extendJson.receiptIds] : extendJson.receiptIds;
                        if (receiptIds?.length) {
                            //筛选选中的涉及小票选项
                            let arr = extendJson.receiptOptions.filter((option) => {
                                return receiptIds.some((val) => option.value === val);
                            });
                            if (arr?.length) {
                                item.receiptText = arr
                                    .map((item) => {
                                        return item.label;
                                    })
                                    .join('、');
                            }
                        }
                        return item;
                    });
                })
                .finally(() => {
                    this.loading = false;
                });
        },
        deleteFun(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('delPrintPlanConfirm'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    printing_remove({
                        id: val,
                        merchantId: this.merchantDetail.merchantId
                    })
                        .then((res) => {
                            showSubmitLoading(false);
                            hideModal();
                            this.$message.success();
                            this.productPrintingList();
                        })
                        .catch((err) => {
                            showSubmitLoading(false);
                        });
                }
            });
        },
        copyFun(id) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('copyPrintPlanConfirm'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    const data = {
                        id,
                        merchantId: this.merchantDetail.merchantId
                    };
                    showSubmitLoading(true);
                    printing_copy_new(data)
                        .then((res) => {
                            showSubmitLoading(false);
                            hideModal();
                            this.$message.success();
                            this.productPrintingList();
                        })
                        .catch((err) => {
                            showSubmitLoading(false);
                        });
                }
            });
        },
        openPopup(val) {
            this.$store.commit('printer/SCHEME_ID', val.id);
            if (val.type === 1) {
                this.$refs['ForegroundPopup'].visible = true;
            } else if (val.type === 2) {
                this.$refs['KitchenPopup'].visible = true;
            } else if (val.type === 3) {
                this.$refs['TagPopup'].visible = true;
            } else if (val.type === 4) {
                this.$refs['TransactionPopup'].visible = true;
            } else if (val.type === 5) {
                this.$refs['PackagingPopup'].visible = true;
            } else if (val.type === 6) {
                this.$refs['ReportPopup'].visible = true;
            }
        },
        editFun(val) {
            this.$store.commit('printer/DEFAULT_ACTIVE_INDEX', 0);
            this.openPopup(val);
        },
        openSelectUseScopeModal(item, isSelectAll) {
            this.$refs.SelectUseScopeModal.open(item, isSelectAll);
        },
        // 根据是否是创建打开打印范围弹框
        openPrintRangeDialogIfNeeded(isCreate, printDets) {
            if (!isCreate) return;
            // 避免打开弹框过快导致页面闪一下白块
            setTimeout(() => {
                this.openSelectUseScopeModal(printDets, true);
            }, 1000);
        },
        associatedPrinterFun(item) {
            this.schemeId = item.id;
            this.$refs['AssociatedPrinterModal'].visible = true;
        },
        disassociatePrintFun(item) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('unbindPrinter'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    printing_unbind(item.id).then((_) => {
                        this.productPrintingList();
                        showSubmitLoading(false);
                        hideModal();
                    });
                }
            });
        }
    }
};
</script>
<style scoped lang="scss">
.add-printer-btn {
    min-width: fit-content;
}

.search {
    border-top-right-radius: 0px; /* 右上角圆角半径 */
    border-bottom-right-radius: 0px; /* 右下角圆角半径 */
    &-btn {
        border-top-left-radius: 0px; /* 左上角圆角半径 */
        border-bottom-left-radius: 0px; /* 左下角圆角半径 */
    }
}

.title {
    font-weight: bold;
    font-size: 24px;
}
</style>
