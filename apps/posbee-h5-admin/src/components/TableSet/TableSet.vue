<template>
    <b-dropdown variant="link" no-caret toggle-class="p-0" right no-flip class="p-0">
        <template #button-content>
            <feather-icon icon="SettingsIcon" :size="size" />
        </template>
        <div style="width: 300px">
            <div class="d-flex justify-content-center font-weight-bolder pt-8 pb-8">{{ $t('tableHeaderSet') }}</div>
            <!--分割线-->
            <b-dropdown-divider />
            <div class="mt-16 mb-16 pl-2 pr-2">
                <b-input-group>
                    <b-form-input v-model="search" />
                    <b-input-group-append>
                        <b-button variant="outline-primary" @click="searchFun">
                            <feather-icon icon="SearchIcon" />
                        </b-button>
                    </b-input-group-append>
                </b-input-group>
            </div>

            <draggable v-model="filterColumns" group="site" animation="300" dragClass="dragClass" ghostClass="ghostClass" chosenClass="chosenClass" @start="onStart" @end="onEnd">
                <div class="item pl-2 pr-2 pt-8 pb-8 d-flex justify-content-between" @click="checkedFun(item)" v-for="(item, index) in filterColumns" :key="index">
                    <div class="d-flex align-items-center">
                        <feather-icon icon="ListIcon" size="24" />
                        <span class="align-middle ml-50 font-weight-normal">{{ item.label }}</span>
                    </div>
                    <img v-show="item.active" class="item-checked" src="../../assets/image/wait-pre/icon-checked.svg" alt="" />
                </div>
            </draggable>
        </div>
    </b-dropdown>
</template>

<script>
import draggable from 'vuedraggable';
import { get_table_header, update_table_header } from '@/api/modules/tableSet';
import { mapState } from 'vuex';

export default {
    components: {
        draggable
    },
    props: {
        defaultColumns: {
            type: Array,
            default: () => []
        },
        //表头的类型服务类型 1-》等位 2-》预约3->餐品列表 4->在线点餐订单列表 5->退款订单列表 6-> 前台门店 报表订单
        //服务类型  1-》等位 2-》预约3->餐品列表 4->在线点餐订单列表 5->退款订单列表 6-> 前台门店 报表订单 7->店内菜单 8->店内LH 9->线上菜单 10->线上LH 11->报表导出 12->pos订单列表  13->员工报表（打印） 14-> 员工报表（导出）
        headerType: {
            type: [Number, String],
            default: ''
        },
        size: {
            type: String,
            default: '24'
        },
        needFilter: {
            type: Array,
            default: () => ['check', 'actions']
        }
    },
    data() {
        this.actionObj = null;
        this.checkObj = null;
        return {
            //去除'操作'列表之后的数组
            columnsArr: [],
            filterColumns: [],
            search: '',
            isDrag: false
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        actions() {
            return this.defaultColumns.some((item) => item.key === 'actions');
        }
    },
    watch: {
        defaultColumns: {
            handler(newVal) {
                //需要过滤的数组
                this.filterArrFun(newVal).then((result) => {
                    result = result.map((item) => {
                        item.label = this.$t(item.i18Label);
                        return item;
                    });
                    this.columnsArr = JSON.parse(JSON.stringify(result));
                    this.filterColumns = JSON.parse(JSON.stringify(result));
                    if (!this.headerType) {
                        return;
                    }
                    // update_table_header({
                    //   htmlJson: '',
                    //   merchantId: this.userInfo.merchantId,
                    //   type: this.headerType
                    // }).then(() => {})
                    // return
                    this.getTableHeaderFun();
                });
            }
            // immediate: true
        }
    },
    methods: {
        getTableHeaderFun() {
            get_table_header({
                merchantId: this.userInfo.merchantId,
                type: this.headerType
            }).then((res) => {
                if (res) {
                    let columns = JSON.parse(res).map((item) => {
                        item.label = this.$t(item.i18Label);
                        return item;
                    });
                    //排序的key
                    let sortKeyList = columns.map((item) => item.key);

                    // 此处应当遍历附加，不能覆盖
                    this.columnsArr.forEach((it) => {
                        let col = columns.find((on) => on.key === it.key);
                        it.active = col ? col.active : false;
                    });
                    this.filterColumns.forEach((it) => {
                        let col = columns.find((on) => on.key === it.key);
                        it.active = col ? col.active : false;
                    });
                    // 按照 sortKeyList 的顺序排列 columnsArr 和 filterColumns
                    this.columnsArr = this.sortByKeyList(this.columnsArr, sortKeyList);
                    this.filterColumns = this.sortByKeyList(this.filterColumns, sortKeyList);
                    this.$nextTick(() => {
                        let newArr = columns.filter((item) => item.active);
                        //还原数组
                        this.restoreArrayFun(newArr).then((result) => {
                            this.$emit('change', result);
                        });
                    });
                } else {
                    this.updateTableHeader();
                }
            });
        },
        updateTableHeader() {
            update_table_header({
                htmlJson: JSON.stringify(this.columnsArr),
                merchantId: this.userInfo.merchantId,
                type: this.headerType
            }).then(() => {});
        },
        searchFun() {
            if (!this.search.trim()) {
                this.filterColumns = JSON.parse(JSON.stringify(this.columnsArr));
                return;
            }
            this.filterColumns = JSON.parse(JSON.stringify(this.columnsArr)).filter((item) => item.label.includes(this.search));
        },
        checkedFun(row) {
            this.filterColumns = this.filterColumns.map((item) => {
                if (row.key === item.key) {
                    item.active = !item.active;
                }
                return item;
            });
            this.columnsArr = this.columnsArr.map((item) => {
                if (row.key === item.key) {
                    item.active = !item.active;
                }
                return item;
            });
            let arr = this.columnsArr.filter((item) => item.active);
            this.updateTableHeader();

            //判断原来传进来的数组中是否含有actions/check
            this.restoreArrayFun(arr).then((result) => {
                this.$emit('change', result);
            });
            // this.$emit('update:defaultColumns', arr)
        },
        onStart() {},
        onEnd(val) {
            let temp = this.columnsArr[val.oldIndex];
            let arr = this.columnsArr.filter((item, index) => index !== val.oldIndex);
            arr.splice(val.newIndex, 0, temp);
            this.columnsArr = arr;

            //还原数组
            this.restoreArrayFun(arr).then((result) => {
                this.$emit('change', result);
                this.updateTableHeader();
            });
        },
        //还原数组
        restoreArrayFun(val) {
            return new Promise((resolve, reject) => {
                this.filterArrFun(val).then((result) => {
                    if (this.needFilter && this.needFilter.length) {
                        this.needFilter.forEach((key) => {
                            //多选
                            if (key === 'check' && this.checkObj) {
                                result.unshift(this.checkObj);
                            } else if (key === 'actions' && this.actionObj) {
                                result.push(this.actionObj);
                            }
                        });
                    }

                    resolve(result);
                });
            });
        },
        //过滤数组
        filterArrFun(val) {
            let checkIndex = val.findIndex((it) => it === 'check' || it.key === 'check');
            let actionIndex = val.findIndex((it) => it === 'actions' || it.key === 'actions');

            if (checkIndex >= 0) {
                this.checkObj = Object.assign({}, val[checkIndex]);
            }
            if (actionIndex >= 0) {
                this.actionObj = Object.assign({}, val[actionIndex]);
            }
            return new Promise((resolve) => {
                let needs = val.filter
                    ? val.filter((item, index) => {
                          return !this.needFilter.some((key) => key === (item.key || item));
                      })
                    : val;
                resolve(needs);
            });
        },
        // 按照 sortKeyList 的顺序排列 columnsArr 和 filterColumns
        sortByKeyList(arr, sortKeyList) {
            return arr.sort((a, b) => {
                const indexA = sortKeyList.indexOf(a.key);
                const indexB = sortKeyList.indexOf(b.key);
                // 如果都不在 sortKeyList 中，保持原顺序
                if (indexA === -1 && indexB === -1) return 0;
                // 如果 a 不在 sortKeyList 中，放在最后
                if (indexA === -1) return 1;
                // 如果 b 不在 sortKeyList 中，放在最后
                if (indexB === -1) return -1;
                // 按照 sortKeyList 中的顺序排序
                return indexA - indexB;
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.item {
    width: 100%;

    &:hover {
        background-color: #f0ebfc;
    }

    &-checked {
        width: 1.71rem;
        height: 1.71rem;
    }
}
</style>
