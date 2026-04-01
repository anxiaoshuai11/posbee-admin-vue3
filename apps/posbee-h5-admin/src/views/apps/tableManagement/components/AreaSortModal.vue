<template>
    <Modal :title="$t('areaSort')" v-model="visible" size="md" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="$emit('submitSort', sortList)" @cancel="visible = false">
        <b-row class="p-20">
            <b-col>
                <div class="table-container">
                    <b-table
                        v-show="sortList.length"
                        ref="dragTable"
                        class="border-e6e6e6 w-100"
                        :items="sortList"
                        responsive="lg"
                        :fields="tableColumns"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        hover
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(sort)="{ item }">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>
                    </b-table>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import draggable from 'vuedraggable';
import { Sortable } from 'sortablejs';
import { mapState } from 'vuex';
export default {
    props: {
        areaList: {
            type: Array,
            default: () => {
                return [];
            }
        }
    },
    components: {
        draggable
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    data() {
        return {
            sortList: [],
            tableColumns: [
                { key: 'sort', label: '', thStyle: { width: '24px' } },
                { key: 'name', label: this.$t('areaName') }
            ],
            visible: false
        };
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.sortList = this.areaList;
                this.$nextTick(() => {
                    this.initSort(this.$refs.dragTable);
                });
            }
        }
    },
    methods: {
        //初始化排序方法
        initSort(element) {
            this.$nextTick(() => {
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
                            this.sortList = newList.map((item, index) => {
                                item.sequence = sorts[index];
                                return item;
                            });
                        });
                    },
                    handle: '.cursor-pointer'
                });
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.table-container {
    max-height: 55vh; /* 设置容器的固定高度 */
    overflow-y: auto; /* 添加垂直滚动条 */
}
</style>
