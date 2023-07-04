<template>
    <Modal
        v-model="visible"
        :title="$t('meal')"
        size="lg"
        :cancelText="$t('jumped')"
        :confirmText="$t('confirmBtn')"
        modal-class="same-modal"
        @confirm="submitFun"
        @cancel="$emit('cancel')"
    >
        <b-row class="d-flex justify-content-center mb-40">
            <b-col lg="11" md="12" sm="12">
                <div class="my-20">{{$t('updateSameMealByYou')}}</div>
                <div class="table-header d-flex align-items-center">
                    <div
                        class="px-20 ws-noWrp"
                        v-for="(column, index) in tableColumns"
                        :key="index" :style="`width:${column.width}`"
                    >{{column.label}}
                    </div>
                </div>
                <vue-perfect-scrollbar
                    :settings="{maxScrollbarLength: 150}"
                    class="scrollWrp"
                >
                    <div class="table-content mt-20" v-for="(table, cIndex) in conflictTable" :key="cIndex">
                        <div class="same-item">
                            <div
                                class="px-20"
                                v-for="(column, tIndex) in tableColumns"
                                :key="tIndex"
                                :style="`width:${column.width}`"
                            >
                                {{table[column.key]}}
                            </div>
                        </div>
                        <div class="px-20 my-12">
                            <div class="promptWrp px-20 py-12">
                                <span class="text-danger">{{ $t('updateMealYouWant') }}</span>
                            </div>
                        </div>
                        <div class="conflict-item" v-for="(item, liIndex) in table.conflictList" :key="liIndex">
                            <div
                                class="px-20"
                                v-for="(column, columnI) in tableColumns"
                                :key="columnI"
                                :style="`width:${column.width}`"
                            >
                                <span v-if="showDefaultColumnFun(column)">{{item[column.key]}}</span>
                                <!--税-->
                                <div class="d-flex" v-if="item[column.key] === 'YES' && column.key === 'taxNames'">
                                    <span>{{item[column.key] === 'YES' ? $t('extendParent') : item[column.key]}}</span>
                                    <div
                                        v-if="item.taxDetails"
                                        :id="`meal-conflict-tip-${item.id}-${liIndex}`"
                                        class="popover-icon ml-8">
                                    </div>
                                </div>
                                <b-form-radio
                                    v-if="column.key === 'actions'"
                                    v-model="table.checkedConflictId"
                                    :name="`conf_${table.rowIndex}`"
                                    :value="item.id"
                                >
                                </b-form-radio>
                                <b-popover
                                    v-if="item.taxDetails"
                                    :target="`meal-conflict-tip-${item.id}-${liIndex}`"
                                    triggers="hover"
                                    placement="top"
                                >
                                    <span style="white-space: pre-wrap">{{item.taxDetails}}</span>
                                </b-popover>
                            </div>
                        </div>
                    </div>
                </vue-perfect-scrollbar>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {mapState} from 'vuex'
    import {meal_import_update} from '@/api/modules/product'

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
                {key: 'rowIndex', label: this.$t('rowNum'), width: '50px'},
                {key: 'name', label: this.$t('mealName'), width: '200px'},
                {key: 'priceDes', label: this.$t('cost'), width: '160px'},
                {key: 'taxNames', label: this.$t('tax'), width: '150px'},
                {key: 'materialDes', label: this.$t('charge'), width: '220px'},
                {key: 'channelOrderingNames', label: this.$t('orderWay'), width: '202px'},
                {key: 'actions', label: this.$t('actions'), width: '80px'}
            ]
            return {
                visible: false
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        methods: {
            submitFun({showSubmitLoading}) {
                showSubmitLoading(true)
                let list = []
                //保存当前勾选冲突加料库对应的父rowIndex
                let fatherRowIndex = []

                this.conflictTable.map(table => {
                    let obj = table.conflictList.find(item => table.checkedConflictId === item.id)
                    if (obj) {
                        fatherRowIndex.push(table.rowIndex)
                        list.push({
                            ...table,
                            ids: [obj.id]
                        })
                    }
                })
                if (!list.length) {
                    return
                }
                meal_import_update({
                    list,
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    showSubmitLoading(false)
                    this.$message.success()

                    //过滤掉已经操作过的
                    let newConflictArr = this.conflictTable.filter(item => {
                        return !fatherRowIndex.includes(item.rowIndex)
                    })

                    this.$emit('update:conflictTable', newConflictArr)
                    //没有处理的数据
                    if(!newConflictArr.length) {
                        //更新处理的进度条
                        this.$emit('conflictChange', newConflictArr)
                    }
                }).catch(err => {
                    showSubmitLoading(false)
                })
            },
            showDefaultColumnFun(column) {
                return !['rowIndex', 'taxNames'].some(key => key === column.key)
            }
        }
    }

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
        background-color: #F5F5FA;
        border: 1px solid #F5F5FA;

        div {
            color: #999999;
        }
    }

    .table-itemWrp {
        border: 1px solid #E6E6E6;
        margin-top: 20px !important;

        .sameItem {
            min-height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
    }

    .table-content {
        border: 1px solid #E6E6E6;

        .same-item {
            min-height: 60px;
            padding: 8px 0;
            box-sizing: border-box;
            background-color: #F5F5FA;
            display: flex;
            align-items: center;
            word-wrap: break-word;
            word-break: normal;
        }

        .promptWrp {
            width: 100%;
            background-color: #FFF7F7;
        }

        .conflict-item {
            min-height: 60px;
            display: flex;
            align-items: center;
            padding: 8px 0;
            box-sizing: border-box;
            word-wrap: break-word;
            word-break: normal;
        }
    }

    .scrollWrp {
        width: fit-content;
        height: 60vh;
    }
</style>
