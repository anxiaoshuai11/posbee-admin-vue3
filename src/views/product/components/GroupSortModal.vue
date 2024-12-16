<template>
    <Modal :title="$t('groupSort')" v-model="visible" size="md" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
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
                        <template #cell(sortNum)="{ item, index }">
                            <span>{{ item.sort }}</span>
                        </template>
                    </b-table>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { menu_others_sort } from '@/api/modules/product';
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
        ...mapState('menuList', ['groupsList', 'menuType'])
    },
    data() {
        return {
            sortColumns: [],
            sortList: [],
            tableColumns: [
                { key: 'sort', label: '', thStyle: { width: '24px' } },
                // { key: "sortNum", label: this.$t("index"), thStyle: { width: "24px" } },
                { key: 'name', label: this.$t('groupName') }
            ],
            visible: false
        };
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.sortList = this.groupsList.filter((item) => item.groupType !== 2);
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
            const recomGroupList = this.groupsList.filter((item) => item.groupType === 2);
            const sortList = recomGroupList.concat(this.sortList);
            const sorts = sortList.map((item) => {
                return {
                    id: item.menuId,
                    sort: item.sort
                };
            });
            const params = {
                menuType: this.menuType,
                merchantId: this.merchantDetail.merchantId,
                pbSortDTO: { sorts }
            };
            menu_others_sort(params).then(() => {
                this.$store.dispatch('menuList/getGroupsList');
                this.visible = false;
                this.$message.success();
            });
        },

        inputBlur(e, oldIndex) {
            if (e.target.value === '0') {
                e.target.value = 1;
            }
            // 当输入数字超出餐品数量，更改为最后一个
            // if (e.target.value > this.sortList.length) {
            //     e.target.value = this.sortList.length
            // }
            const newIndex = Number(e.target.value) - 1;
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
        modalConfirmFun(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$emit('confirm', this.sortList, val);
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
.sort-table-class {
    [aria-label='Sort'] {
        width: 70px;
    }
}
</style>
