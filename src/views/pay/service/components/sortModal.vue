<template>
    <Modal :title="$t('sort')" v-model="visible" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="p-20">
            <b-col>
                <div class="mb-20">{{ $t('sortServiceChargeTip') }}</div>
                <div class="table-container">
                    <div class="d-flex justify-content-between">
                        <LineTitle :title="$t('serviceFeeWithTax')"></LineTitle>
                        <span class="color999">{{ $t('taxableServiceFeeBeforeTax') }}</span>
                    </div>
                    <b-table
                        ref="dragTable1"
                        class="border-e6e6e6 w-100 mt-12"
                        :items="taxList"
                        responsive="lg"
                        :fields="tableColumns"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        no-local-sorting
                        hover
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(sort)="{ item }">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>
                        <template #cell(sortNum)="{ item, index }">
                            <b-form-input
                                type="number"
                                @keydown="(event) => positiveInteger(event)"
                                v-model="item.sort"
                                @keyup.enter="(event) => inputBlur(event, item.index, 'taxList', taxList.length)"
                                @blur="(event) => inputBlur(event, item.index, 'taxList', taxList.length)"
                            />
                        </template>
                    </b-table>
                    <div class="d-flex justify-content-between">
                        <LineTitle :title="$t('serviceCharge')"></LineTitle>
                        <span class="color999">{{ $t('nonTaxableServiceFeeAfterTax') }}</span>
                    </div>
                    <b-table
                        ref="dragTable2"
                        class="border-e6e6e6 w-100 mt-12"
                        :items="noTaxList"
                        responsive="lg"
                        :fields="tableColumns"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        no-local-sorting
                        hover
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(sort)="{ item }">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>
                        <template #cell(sortNum)="{ item, index }">
                            <b-form-input
                                type="number"
                                @keydown="(event) => positiveInteger(event)"
                                v-model="item.sort"
                                @keyup.enter="(event) => inputBlur(event, item.index, 'noTaxList', noTaxList.length)"
                                @blur="(event) => inputBlur(event, item.index, 'noTaxList', noTaxList.length)"
                            />
                        </template>
                    </b-table>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { sort_service_fee } from '@/api/modules/pay';
import draggable from 'vuedraggable';
import Sortable from 'sortablejs';
import { positiveInteger } from '@/utils/validators';
import { mapState } from 'vuex';

export default {
    components: {
        draggable
    },
    props: {
        list: {
            type: Array,
            default: []
        }
    },
    data() {
        return {
            taxList: [],
            noTaxList: [],
            tableColumns: [
                {
                    key: 'sort',
                    label: '',
                    thStyle: { width: '24px' }
                },
                {
                    key: 'serviceFeeName',
                    label: this.$t('serviceCharge')
                },
                { key: 'sortNum', label: this.$t('sort'), thStyle: { width: '120px' } }
            ],
            orders: [
                { column: 'sort', asc: true },
                { column: 'id', asc: true }
            ],
            visible: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                // 按 isTax 分组
                this.taxList = this.list
                    .filter((item) => item.isTax === 1)
                    .sort((a, b) => a.sort - b.sort)
                    .map((item, index) => ({ ...item, sort: index + 1, index: index + 1 }));

                this.noTaxList = this.list
                    .filter((item) => item.isTax !== 1)
                    .sort((a, b) => a.sort - b.sort)
                    .map((item, index) => ({ ...item, sort: index + 1, index: index + 1 }));
                this.$nextTick(() => {
                    this.initSort(this.$refs.dragTable1, 'taxList');
                    this.initSort(this.$refs.dragTable2, 'noTaxList');
                });
            }
        }
    },
    methods: {
        positiveInteger,
        //初始化排序方法
        initSort(element, listName) {
            const el = element.$el.querySelectorAll('.table > tbody')[0];
            this.sortable = Sortable.create(el, {
                ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                onEnd: ({ newIndex, oldIndex }) => {
                    let newList = [...this[listName]];
                    this[listName] = [];
                    let temp = newList[oldIndex];
                    newList.splice(oldIndex, 1);
                    newList.splice(newIndex, 0, temp);
                    this.$nextTick(() => {
                        const sorts = newList.map((item, index) => index + 1);
                        sorts.sort((a, b) => a - b);
                        this[listName] = newList.map((item, sort) => {
                            item.sort = sorts[sort];
                            item.index = sorts[sort];
                            return item;
                        });
                    });
                },
                handle: '.cursor-pointer'
            });
        },
        //提交保存
        submitFun({ hideModal, showSubmitLoading }) {
            showSubmitLoading(true);
            const sorts = this.taxList.concat(this.noTaxList).map((item) => ({ serviceId: item.id, sort: item.sort }));
            sort_service_fee(sorts)
                .then((res) => {
                    this.$message.success();
                    this.visible = false;
                    this.$emit('confirmData');
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        inputBlur(e, oldSort, listName, listLength) {
            const oldIndex = oldSort - 1;
            if (e.target.value === '') {
                e.target.value = oldIndex + 1;
            }
            if (e.target.value === '0') {
                e.target.value = 1;
            }

            // 当输入数字超出最大餐品数量，更改为最后一个
            if (Number(e.target.value) > listLength) {
                e.target.value = listLength;
            }
            let newIndex = Number(e.target.value) - 1;
            let newList = [...this[listName]];
            let temp = newList[oldIndex];
            newList.splice(oldIndex, 1);
            newList.splice(newIndex, 0, temp);
            this.$nextTick(() => {
                let sorts = newList.map((item, index) => index + 1);
                sorts.sort((a, b) => a - b);
                this[listName] = newList.map((item, sort) => {
                    item.sort = sorts[sort];
                    item.index = sorts[sort];
                    return item;
                });
            });
        }
    }
};
</script>

<style lang="scss">
.h-24vh {
    height: 60vh;
}
.table-container {
    max-height: 55vh; /* 设置容器的固定高度 */
    overflow-y: auto; /* 添加垂直滚动条 */
}
</style>
