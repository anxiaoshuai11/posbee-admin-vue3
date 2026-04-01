<template>
    <Modal v-model="visible" :title="modalTitle" size="lg" modal-class="check-modal">
        <b-row class="p-0 m-0 d-flex justify-content-center" v-if="!importFailed">
            <b-col lg="12" md="12" sm="12">
                <section v-show="step === 1" class="check-class">
                    {{ $t('fileChecking') }}
                </section>
                <section v-show="step === 2" class="check-table" ref="checktable">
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
                                <td>{{ item.sheetName }}</td>
                                <td>{{ item.rowIndex }}</td>
                                <td>{{ rowReasonFun(item.reason) }}</td>
                            </tr>
                        </b-tbody>
                    </b-table-simple>
                </section>
            </b-col>
        </b-row>
        <b-row class="p-0 m-0 d-flex justify-content-center" v-if="importFailed && step === 3">
            <b-col lg="12" md="12" sm="12">
                <section class="check-table" ref="failedtable">
                    <div class="check-title mb-1 font-medium-3 font-weight-bolder">{{ $t('importComplete') }}</div>
                    <div class="check-title mb-1 colorFF3A3A">{{ langReplace($t('importFailNums'), [resultTable.length]) }}</div>
                    <b-table-simple class="group-table" responsive="lg" bordered>
                        <b-thead>
                            <b-tr class="ws-noWrp text-center">
                                <b-th v-for="(header, index) in tableColumns" :key="index">
                                    {{ header.label }}
                                </b-th>
                            </b-tr>
                        </b-thead>
                        <b-tbody>
                            <tr v-for="(item, index) in resultTable" :key="index">
                                <td>{{ item.sheetName }}</td>
                                <td>{{ item.rowIndex }}</td>
                                <td>{{ $t('failedReason') }} {{ rowReasonFun(item.reason) }}</td>
                            </tr>
                        </b-tbody>
                    </b-table-simple>
                </section>
            </b-col>
        </b-row>
        <div slot="footer" v-show="step !== 1">
            <b-button v-if="importFailed" variant="outline-primary" @click="handleClose">{{ $t('iKnow') }}</b-button>
            <div v-else class="d-flex justify-content-between">
                <b-button variant="outline-primary" @click="ignoreAndGo">{{ $t('ignoreAndContinue') }}</b-button>
                <b-button class="position-relative ml-1" target="continue-upload-img" variant="primary">
                    <span>{{ $t('changeAndReanew') }}</span>
                    <input type="file" id="inputFile" class="file-input cursor-pointer" accept=".xlsx,.xls" @input="onReset" />
                </b-button>
            </div>
        </div>
    </Modal>
</template>
<script>
import { import_check, menu_check_sync, menu_import_stage } from '@/api/modules/product';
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
            { key: 'name', label: i18n.t('sheetName') },
            { key: 'row', label: i18n.t('rowIndex') },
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
                this.resultTable = this.dataFormat(this.failedData);
            }
        }
    },
    methods: {
        checking() {
            let data = {
                merchantId: this.merchantDetail.merchantId,
                xlsUrl: this.checkXlsUrl
            };
            menu_check_sync(data).then((res) => {
                this.menuImportStage();
            });
        },
        menuImportStage() {
            const vm = this;
            menu_import_stage(this.merchantDetail.merchantId).then((res) => {
                console.log('sss', res);
                if (res.stage == 2) {
                    if (res.importCheckVOs.length) {
                        this.tableData = this.dataFormat(res.importCheckVOs);
                        this.step = 2;
                    } else {
                        this.visible = false;
                        this.$emit('continue');
                        this.step = 1;
                        Object.assign(this.$data, this.$options.data());
                    }
                } else {
                    setTimeout(() => {
                        vm.menuImportStage();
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
            this.step = 1;
            this.$emit('handleReset', e.target.files);
            document.getElementById('inputFile').value = '';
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
</style>
