<template>
    <Modal
        :title="type != 'online' ? $t('menuOrderAutoSwitchSettings') : $t('menuSort')"
        v-model="visible"
        size="md"
        :confirm-text="$t('save')"
        :cancel-text="$t('closeBtn')"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="p-20">
            <b-col>
                <div class="font-weight-bold" v-if="type != 'online'">{{ $t('posMenuSwitchingRules') }}</div>
                <div class="mt-20" v-if="type != 'online'">
                    <b-form-radio v-for="item in posMenuSwitchingRulesOption" v-model="posMenuJumpRulePublish" class="mb-12" :value="item.value" :key="item.value">
                        <span class="font-weight-normal mr-12">{{ item.text }}</span>
                    </b-form-radio>
                </div>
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
import { get_pin_value, save_menu_jump_rule } from '@/api/modules/employee';
import draggable from 'vuedraggable';
import { Sortable } from 'sortablejs';
import { positiveInteger } from '@/utils/validators';
import { mapState } from 'vuex';
export default {
    props: {
        type: {
            type: String,
            default: 'offline'
        }
    },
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
            visible: false,
            posMenuSwitchingRulesOption: [
                { text: this.$t('goToLastOrderedMenu'), value: 1 },
                { text: this.$t('autoSwitchMenusBySchedule'), value: 2 }
            ],
            //POS端跳转菜单规则
            posMenuJumpRulePublish: 1
        };
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.sortList = this.tabList;
                this.$nextTick(() => {
                    this.initSort(this.$refs.dragTable);
                });
                get_pin_value({
                    merchantId: this.merchantDetail.merchantId
                }).then((res) => {
                    this.posMenuJumpRulePublish = res.posMenuJumpRulePublish;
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
            Promise.all([
                menu_sort(params),
                save_menu_jump_rule({
                    merchantId: this.merchantDetail.merchantId,
                    posMenuJumpRulePublish: this.posMenuJumpRulePublish
                })
            ]).then(() => {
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
