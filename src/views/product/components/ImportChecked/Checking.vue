<template>
    <Modal v-model="visible" :title="$t('importChecked')" size="lg" modal-class="check-modal">
        <b-row class="p-0 m-0 d-flex justify-content-center">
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
                                    {{ header.label }}</b-th>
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
        <div slot="footer" v-show="step === 2" class="d-flex justify-content-between">
            <b-button variant="outline-primary" @click="ignoreAndGo">{{ $t('ignoreAndContinue') }}</b-button>
            <b-button class="position-relative ml-1" target="continue-upload-img" variant="primary">
                <span>{{ $t('changeAndReanew') }}</span>
                <input type="file" class="file-input cursor-pointer" accept=".xlsx,.xls" @input="onReset">
            </b-button>
        </div>
    </Modal>
</template>
<script>
import { import_check } from '@/api/modules/product'
import { mapState } from 'vuex'
export default {
    props: {
        checkXlsUrl: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            step: 1,
            tableColumns: [
                { key: 'name', label: this.$t('sheetName') },
                { key: 'row', label: this.$t('rowIndex') },
                { key: 'reson', label: this.$t('failReason') },
            ],
            tableData: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        checkXlsUrl(newVal) {
            if (newVal) {
                this.checking()
            }
        }
    },
    methods: {
        checking() {
            let data = {
                merchantId: this.merchantDetail.merchantId,
                xlsUrl: this.checkXlsUrl
            }
            import_check(data).then(res => {
                if (res.length) {
                    res.forEach(item => {
                        for (let key in item.reasonMap) {
                            let obj = {}
                            obj.sheetName = item.sheetName
                            obj.rowIndex = key
                            obj.reason = item.reasonMap[key]
                            this.tableData.push(obj)
                        }
                    })
                    this.step = 2
                }else{
                    this.visible = false
                    this.$emit('continue')
                }

            })
        },
        rowReasonFun(arr) {
            if (arr.length > 1) {
                let arrText = arr.map((el, index) => {
                    return index + 1 + '.' + el + ' '
                })
                return arrText.join('')
            } else {
                return arr.join('')
            }
        },
        ignoreAndGo() {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('ignoreTips'),
                confirmCallback: ({ hideModal }) => {
                    hideModal()
                    this.visible = false
                    this.$emit('continue')
                },
            })
        },
        onReset(e) {
            this.step = 1
            this.$emit('handleReset', e.target.files)
        }
    }
}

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