<template>
    <Modal v-model="visible" :title="$t('charge')" size="lg" :cancelText="$t('jumped')" :confirmText="$t('confirmBtn')" modal-class="same-modal" @confirm="submitFun" @cancel="$emit('cancel')">
        <b-row class="d-flex justify-content-center mb-40">
            <b-col lg="11" md="12" sm="12">
                <div class="my-20">{{ $t('modifierGroupTips') }}</div>
                <div class="table-header d-flex align-items-center">
                    <div class="px-20 ws-noWrp" v-for="(column, index) in tableColumns" :key="index" :style="`width:${column.width}`">{{ column.label }}</div>
                </div>
                <vue-perfect-scrollbar :settings="{ maxScrollbarLength: 150 }" class="scrollWrp">
                    <div class="table-content mt-20" v-for="(table, index) in conflictTable" :key="index">
                        <div class="same-item">
                            <div class="px-20" v-for="(column, index) in tableColumns" :key="index" :style="`width:${column.width}`">{{ table[column.key] }}</div>
                        </div>
                        <div class="px-20 my-12">
                            <div class="promptWrp px-20 py-12">
                                <span class="text-danger">{{ $t('updateModifierGroupTips') }}</span>
                            </div>
                        </div>
                        <div class="conflict-item" v-for="(item, index) in table.conflictList" :key="index">
                            <div class="px-20" v-for="(column, columnI) in tableColumns" :key="columnI" :style="`width:${column.width}`">
                                <span v-if="column.key !== 'rowIndex'">{{ item[column.key] }}</span>
                                <b-form-radio v-if="column.key === 'actions'" v-model="table.checkedConflictId" :name="`conf_${table.rowIndex}`" :value="item.id"></b-form-radio>
                            </div>
                        </div>
                    </div>
                </vue-perfect-scrollbar>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { mapState } from 'vuex';
import { material_import_update } from '@/api/modules/product';

export default {
    props: {
        //冲突的列表
        conflictTable: {
            type: Array,
            default: () => []
        }
    },
    data() {
        this.tableColumns = [
            { key: 'rowIndex', label: this.$t('rowNum'), width: '70px' },
            { key: 'name', label: this.$t('charge'), width: '200px' },
            { key: 'optionListDes', label: this.$t('flavorAdditionOptions'), width: '200px' },
            { key: 'requiredDes', label: this.$t('whetherToChoose'), width: '180px' },
            { key: 'minNum', label: this.$t('requiredNum'), width: '120px' },
            { key: 'maxNum', label: this.$t('maxSelect'), width: '120px' },
            { key: 'multipleEnableDes', label: this.$t('multipleChoices'), width: '100px' },
            { key: 'actions', label: this.$t('actions'), width: '80px' }
        ];
        return {
            visible: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        submitFun({ showSubmitLoading }) {
            let list = [];
            //保存当前勾选冲突加料库对应的父rowIndex
            let fatherRowIndex = [];

            this.conflictTable.map((table) => {
                let obj = table.conflictList.find((item) => table.checkedConflictId === item.id);
                if (obj) {
                    fatherRowIndex.push(table.rowIndex);
                    list.push({
                        ...table,
                        ids: [obj.id]
                    });
                }
            });

            if (!list.length) {
                return;
            }
            showSubmitLoading(true);
            material_import_update({
                list,
                merchantId: this.merchantDetail.merchantId
            })
                .then((res) => {
                    showSubmitLoading(false);
                    this.$message.success();
                    //过滤掉已经操作过的
                    let newConflictArr = this.conflictTable.filter((item) => {
                        return !fatherRowIndex.includes(item.rowIndex);
                    });

                    this.$emit('update:conflictTable', newConflictArr);
                    //没有处理的数据
                    if (!newConflictArr.length) {
                        //更新处理的进度
                        this.$emit('conflictChange', newConflictArr);
                    }
                })
                .catch((err) => {
                    showSubmitLoading(false);
                });
        }
    }
};
</script>

<style lang="scss">
.same-modal {
    .modal-lg {
        max-width: 1200px;
    }
}

.table-header {
    width: fit-content;
    height: 40px;
    background-color: #f5f5fa;
    border: 1px solid #f5f5fa;

    div {
        color: #999999;
    }
}

.table-itemWrp {
    border: 1px solid #e6e6e6;
    margin-top: 20px !important;

    .sameItem {
        min-height: 40px;
        padding: 8px 0;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        word-wrap: break-word;
        word-break: normal;
    }
}

.table-content {
    border: 1px solid #e6e6e6;

    .same-item {
        min-height: 60px;
        background-color: #f5f5fa;
        display: flex;
        align-items: center;
    }

    .promptWrp {
        width: 100%;
        background-color: #fff7f7;
    }

    .conflict-item {
        min-height: 60px;
        display: flex;
        align-items: center;
        word-wrap: break-word;
        word-break: normal;
        padding: 8px 0;
        box-sizing: border-box;
    }
}

.scrollWrp {
    width: fit-content;
    height: 60vh;
}
</style>
