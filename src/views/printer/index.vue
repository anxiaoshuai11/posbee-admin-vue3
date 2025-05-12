<template>
    <div class="flex-grow-1 d-flex flex-column">
        <div class="d-flex align-items-center justify-content-between">
            <div
                class="d-flex align-items-center"
                @click="
                    () => {
                        this.$router.go(-1);
                    }
                "
            >
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <h2 class="title mr-20">{{ $t('printerSetting') }}</h2>
            </div>
            <div class="d-flex">
                <b-form @submit="searchPrinterFun">
                    <div class="d-flex">
                        <b-form-input v-model.lazy="searchForm.name" class="search" :placeholder="$t('pleaseEnterPrinterName')" />
                        <b-button class="search-btn" variant="primary" type="submit">
                            <feather-icon icon="SearchIcon" style="color: #d9d9d9" />
                        </b-button>
                    </div>
                </b-form>
                <b-button class="add-printer-btn ml-12" size="sm" variant="primary" @click="$refs.CreateModal.visible = true">
                    <feather-icon icon="PlusIcon" size="14" />
                    <span class="ml-8">{{ $t('createNewPrinter') }}</span>
                </b-button>
            </div>
        </div>
        <div class="default-card pb-20 mt-1 flex-grow-1 d-flex flex-column border">
            <b-table class="ws-noWrp" :items="tableData" responsive :fields="tableColumns" show-empty primary-key="id" hover :empty-text="$t('tableNoData')">
                <template #cell(name)="{ item }">
                    <div class="word-break">{{ item.name }}</div>
                </template>
                <template #cell(printerIp)="{ item }">
                    <div v-if="item.printerType === 1">
                        <div v-if="item.printerIp" class="color999">
                            <div v-if="item.type === 1">{{ item.deviceName }}</div>
                            <div>{{ item.printerIp }}</div>
                        </div>
                        <div v-else class="text-danger">{{ $t('notRelated') }}</div>
                    </div>
                    <div v-else>{{ item.deviceAppVersionNameList && item.deviceAppVersionNameList[0] }}</div>
                </template>
                <template #cell(deviceAppVersionNameList)="{ item }">
                    <div style="white-space: pre-wrap">{{ item.deviceAppVersionNameList && item.deviceAppVersionNameList.join(', ') }}</div>
                </template>
                <template #cell(printingSchemeNameList)="{ item }">
                    <div style="white-space: pre-wrap">{{ item.printingSchemeNameList && item.printingSchemeNameList.join(', ') }}</div>
                </template>

                <template #cell(actions)="{ item }">
                    <div class="ws-noWrp">
                        <b-button variant="flat-primary" class="p-0" @click="copyFun(item.id)">
                            {{ $t('duplicate') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="editFun(item)">
                            {{ $t('edit') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun(item.id)">
                            {{ $t('delete') }}
                        </b-button>
                    </div>
                </template>
            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
        </div>
        <!--新建打印方案-->
        <CreateModal ref="CreateModal"></CreateModal>
        <PrinterPopup ref="PrinterPopup" :printerId="printerId"></PrinterPopup>
    </div>
</template>
<script>
import CreateModal from './CreateModal.vue';
import TagPopup from './Label/index.vue';
import Search from './Search.vue';
import { diningStyleOption, typeOption } from '@/dictionary/printer';
import { mapState } from 'vuex';
import { printing_printer_copy, printing_printer_remove, printing_printer_page } from '@/api/modules/printer';
import PrinterPopup from './PrinterPopup/index';

export default {
    name: 'printer',
    components: {
        Search,
        TagPopup,
        CreateModal,
        PrinterPopup
    },
    data() {
        this.tableColumns = [
            { key: 'name', label: this.$t('printerName') },
            { key: 'printerIp', label: this.$t('printerIP') },
            { key: 'deviceAppVersionNameList', label: this.$t('associateCashRegisterEquipment') },
            { key: 'printingSchemeNameList', label: this.$t('associatePrintingScheme') },
            { key: 'actions', label: this.$t('actions') }
        ];
        this.typeOption = typeOption;
        this.diningStyleOption = diningStyleOption;
        return {
            tableData: [],
            totalRows: 0,
            searchForm: {},
            schemeId: null,
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            printerId: 0
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.productPrintingList();
        this.$bus.$on('productPrintingList', this.productPrintingList);
        //获取配置的多语言列表，在编辑方案的时候会用到
        this.$store.dispatch('printer/getLanguageList');
        //获取ticket样式的就餐方式多语言配置
        // this.$store.dispatch('printer/languageDetailMapKey')
        this.$bus.$on('openPrinterPopup', this.openPrinterPopup);
    },
    beforeDestroy() {
        this.$bus.$off('productPrintingList');
        this.$bus.$off('openPrinterPopup', this.openPrinterPopup);
    },
    methods: {
        openPrinterPopup(row) {
            this.printerId = row.id;
            this.$refs['PrinterPopup'].visible = true;
        },
        productPrintingList() {
            let params = {
                condition: {
                    merchantId: this.merchantDetail.merchantId,
                    name: this.searchForm.name || null
                },
                orders: [
                    {
                        asc: true,
                        column: 'sort'
                    },
                    {
                        asc: true,
                        column: 'createTime'
                    }
                ],
                ...this.pagination
            };
            printing_printer_page(params).then((res) => {
                this.totalRows = res.total;
                this.tableData = res.list;
            });
        },
        paginationFun(val) {
            this.pagination.pageNum = val.pageNum;
            this.pagination.pageSize = val.pageSize;
            this.productPrintingList();
        },
        searchPrinterFun() {
            this.pagination.pageNum = 1;
            this.productPrintingList();
        },
        deleteFun(val) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('delPrintPlanConfirm'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    printing_printer_remove({
                        id: val,
                        merchantId: this.merchantDetail.merchantId
                    })
                        .then(() => {
                            hideModal();
                            this.$message.success();
                            this.productPrintingList();
                        })
                        .finally(() => {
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
                    printing_printer_copy(data)
                        .then(() => {
                            hideModal();
                            this.$message.success();
                            this.productPrintingList();
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                }
            });
        },
        openPopup(val) {
            this.printerId = val.id;
            this.$refs['PrinterPopup'].visible = true;
        },
        editFun(val) {
            this.$store.commit('printer/DEFAULT_ACTIVE_INDEX', 0);
            this.openPopup(val);
        }
    }
};
</script>
<style scoped lang="scss">
.tax-tips {
    height: 48px;
    border-radius: 6px;
    background-color: #fff1e2;
    box-shadow: 1px 1px 1px rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    padding: 14px;
}
.alert-icon {
    margin-right: 10px;
    circle {
        stroke: none;
    }
}

/* 过渡效果的 CSS */
.tax-fade-enter-active,
.tax-fade-leave-active {
    transition: 0.4s;
}
.tax-fade-enter,
.tax-fade-leave-to {
    transform: scale(0);
}
.tax-fade-enter-to,
.tax-fade-leave {
    transform: scale(100%);
}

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
