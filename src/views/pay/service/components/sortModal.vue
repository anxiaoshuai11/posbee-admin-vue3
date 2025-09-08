<template>
    <Modal :title="$t('sort')" v-model="visible" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="p-20">
            <b-col>
                <div class="mb-12">{{ $t('sortServiceChargeTip') }}</div>
                <div class="table-container">
                    <b-table
                        ref="dragTable"
                        class="border-e6e6e6 w-100"
                        :items="sortList"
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
                                @keyup.enter="(event) => inputBlur(event, item.index)"
                                @blur="(event) => inputBlur(event, item.index)"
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
            sortList: [],
            mealTotal: 0,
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
                this.sortList = JSON.parse(JSON.stringify(this.list)) || [];
                this.sortList.sort((a, b) => a.sort - b.sort);
                this.sortList.map((item, index) => {
                    item.sort = index + 1;
                    item.index = index + 1;
                });
                this.mealTotal = this.sortList.length;
                this.$nextTick(() => {
                    this.initSort(this.$refs.dragTable);
                });
            }
        }
    },
    methods: {
        positiveInteger,
        //初始化排序方法
        initSort(element) {
            const el = element.$el.querySelectorAll('.table > tbody')[0];
            this.sortable = Sortable.create(el, {
                ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                onEnd: ({ newIndex, oldIndex }) => {
                    let newList = [...this.sortList];
                    this.sortList = [];
                    let temp = newList[oldIndex];
                    newList.splice(oldIndex, 1);
                    newList.splice(newIndex, 0, temp);
                    this.$nextTick(() => {
                        const sorts = newList.map((item, index) => index + 1);
                        sorts.sort((a, b) => a - b);
                        this.sortList = newList.map((item, sort) => {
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
            const sorts = this.sortList.map((item) => ({ serviceId: item.id, sort: item.sort }));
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
        inputBlur(e, oldSort) {
            const oldIndex = oldSort - 1;
            if (e.target.value === '') {
                e.target.value = oldIndex + 1;
            }
            if (e.target.value === '0') {
                e.target.value = 1;
            }
            // 当输入数字超出最大餐品数量，更改为最后一个
            if (Number(e.target.value) > this.mealTotal) {
                e.target.value = this.mealTotal;
            }
            let newIndex = Number(e.target.value) - 1;
            let newList = [...this.sortList];
            // this.sortList = [];
            let temp = newList[oldIndex];
            newList.splice(oldIndex, 1);
            newList.splice(newIndex, 0, temp);
            this.$nextTick(() => {
                let sorts = newList.map((item, index) => index + 1);
                sorts.sort((a, b) => a - b);
                this.sortList = newList.map((item, sort) => {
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
