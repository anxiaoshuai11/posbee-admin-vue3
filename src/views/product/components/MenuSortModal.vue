<template>
    <Modal :title="$t('menuSort')" v-model="visible" size="md" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="p-20">
            <b-col>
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
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { menu_sort } from '@/api/modules/product';
import draggable from 'vuedraggable';
import { Sortable } from 'sortablejs';
import { positiveInteger } from '@/utils/validators';
import { mapState } from 'vuex';
export default {
    components: {
        draggable
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['tabList', 'menuType'])
    },
    data() {
        return {
            sortColumns: [],
            sortList: [],
            tableColumns: [
                { key: 'sort', label: '', thStyle: { width: '24px' } },
                { key: 'name', label: this.$t('menuName') }
            ],
            visible: false
        };
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.sortList = this.tabList;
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
                            this.sortList = newList.map((item, sort) => {
                                item.sort = sorts[sort];
                                return {
                                    ...item,
                                    index: sort + 1
                                };
                            });
                        });
                    },
                    handle: '.cursor-pointer'
                });
            });
        },
        //提交保存
        submitFun() {
            const sorts = this.sortList.map((item) => {
                return {
                    id: item.id,
                    sort: item.sort
                };
            });
            const params = {
                merchantId: this.merchantDetail.merchantId,
                pbSortDTO: { sorts }
            };
            menu_sort(params).then(() => {
                this.$store.dispatch('menuList/getMenuTabList');
                this.visible = false;
                this.$message.success();
            });
        }
    }
};
</script>

<style lang="scss">
.h-24vh {
    height: 60vh;
}

.sort-table-class {
    [aria-label='Sort'] {
        width: 70px;
    }
}
</style>
