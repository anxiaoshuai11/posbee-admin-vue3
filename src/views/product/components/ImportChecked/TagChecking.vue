<template>
    <Modal v-model="visible" :title="modalTitle" size="lg" modal-class="check-modal">
        <b-row class="p-0 m-0 d-flex justify-content-center" v-if="!importFailed">
            <b-col lg="12" md="12" sm="12">
                <section v-show="step === 1" class="check-class">
                    {{ $t('fileChecking') }}
                </section>

                <section v-show="step === 2" class="check-table" ref="checktable">
                    <div class="maybeQuestion">
                        <img src="@/assets/image/common/warning-icon.svg" alt="warning" class="warning-icon" />
                        {{ $t('maybeQuestion') }}
                    </div>
                    <div class="check-title mb-1">{{ langReplace($t('errorNums'), [tableData.length]) }}</div>
                    <b-table-simple class="group-table" responsive="lg" bordered>
                        <b-thead>
                            <b-tr class="ws-noWrp">
                                <b-th v-for="(header, index) in tableColumns" :key="index">
                                    {{ header.label }}
                                </b-th>
                            </b-tr>
                        </b-thead>
                        <b-tbody>
                            <tr v-for="(item, index) in tableData" :key="index">
                                <td>{{ item.lineNumber }}</td>
                                <td>{{ item.columnName }}</td>
                                <td>{{ item.errorInfo }}</td>
                            </tr>
                        </b-tbody>
                    </b-table-simple>
                </section>
            </b-col>
        </b-row>

        <div slot="footer" v-show="step !== 1">
            <b-button v-if="importFailed" variant="outline-primary" @click="handleClose">{{ $t('iKnow') }}</b-button>
            <div v-else class="d-flex justify-content-between">
                <b-button variant="outline-primary" @click="onReset">{{ $t('cancel') }}</b-button>
                <b-button class="position-relative ml-1" target="continue-upload-img" variant="primary" @click="ignoreAndGo">
                    <span>{{ $t('import') }}</span>
                </b-button>
            </div>
        </div>
    </Modal>
</template>
<script>
import { import_check, tag_check_sync, tag_import_stage } from '@/api/modules/product';
import { mapState } from 'vuex';
import i18n from '@/libs/i18n';
export default {
    props: {
        checkXlsUrl: {
            type: String,
            default: ''
        },
        importFailed: {
            type: Boolean,
            default: false
        },
        failedData: {
            type: Array,
            default: () => []
        }
    },
    data() {
        this.tableColumns = [
            { key: 'row', label: i18n.t('rowIndex') },
            { key: 'name', label: i18n.t('sheetName') },

            { key: 'reson', label: i18n.t('failReason') }
        ];
        return {
            visible: false,
            step: 1,
            tableData: [],
            resultTable: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        modalTitle() {
            return this.importFailed ? this.$t('importFailResult') : this.$t('importChecked');
        }
    },
    watch: {
        checkXlsUrl(newVal) {
            if (newVal) {
                this.checking();
            }
        },
        importFailed(newVal) {
            if (newVal) {
                this.step = 3;
                this.resultTable = this.failedData;
            }
        }
    },
    methods: {
        checking() {
            let data = {
                merchantId: this.merchantDetail.merchantId,
                xlsUrl: this.checkXlsUrl,
                organizationId: this.merchantDetail.organizationId
            };
            tag_check_sync(data).then((res) => {
                this.tagImportStage(res.taskId);
            });
        },
        tagImportStage(taskId) {
            const vm = this;

            tag_import_stage(taskId).then((res) => {
                if (res.progress == 100) {
                    if (res.errorList.length) {
                        this.tableData = res.errorList;
                        this.step = 2;
                    } else {
                        this.visible = false;
                        this.$emit('continue');
                        this.step = 1;
                        Object.assign(this.$data, this.$options.data());
                    }
                } else {
                    setTimeout(() => {
                        vm.tagImportStage(taskId);
                    }, 1000);
                }
            });
        },
        dataFormat(arr) {
            let data = [];
            arr.forEach((item) => {
                for (let key in item.reasonMap) {
                    let obj = {};
                    obj.sheetName = item.sheetName;
                    obj.rowIndex = key;
                    obj.reason = item.reasonMap[key];
                    data.push(obj);
                }
            });
            return data;
        },
        rowReasonFun(arr) {
            if (arr.length > 1) {
                let arrText = arr.map((el, index) => {
                    return index + 1 + '.' + el + ' ';
                });
                return arrText.join('');
            } else {
                return arr.join('');
            }
        },
        ignoreAndGo() {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('ignoreTips'),
                confirmCallback: ({ hideModal }) => {
                    hideModal();
                    this.visible = false;
                    this.$emit('continue');
                    this.step = 1;
                }
            });
        },
        onReset(e) {
            this.visible = false;
            this.step = 1;
        },
        handleClose() {
            this.visible = false;
            this.step = 1;
            Object.assign(this.$data, this.$options.data());
            this.$emit('iKnow');
        }
    }
};
</script>
<style lang="scss" scoped>
.check-modal {
    .modal-lg {
        width: 800px;
    }
}

.check-table {
    height: 60vh;
    overflow-y: auto;
}

::-webkit-scrollbar {
    width: 0 !important;
}

::-webkit-scrollbar {
    width: 0 !important;
    height: 0;
}

.check-class {
    padding: 10rem;
    text-align: center;
    font-size: 18px;
    font-weight: 700;
}

.check-title {
    margin-top: 2rem;
    font-size: 14px;
    font-weight: 700;
}

.file-input {
    width: inherit;
    height: inherit;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    opacity: 0;
}

.maybeQuestion {
    font-size: 22px;
    color: #f48b56;
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 1rem;
}

.warning-icon {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
}
</style>
