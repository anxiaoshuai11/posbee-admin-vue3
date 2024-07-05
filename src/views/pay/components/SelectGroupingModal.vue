<template>
    <Modal v-model="visible" :title="title" @confirm="confirm" @cancel="visible = false">
        <div class="tab-box" v-loading="loading">
            <div class="title d-flex align-items-center">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange" />
                <div>{{ text }}</div>
            </div>
            <div class="list-box">
                <MultiLevelCategoryGrid
                    v-for="(item, index) in newTableData"
                    :key="item.menuId"
                    :groupedItems="item"
                    @change="changeCheckList(arguments, index)"
                    @click="item = $event"
                ></MultiLevelCategoryGrid>
            </div>
        </div>
    </Modal>
</template>
<script>
import MultiLevelCategoryGrid from '@/views/product/charging/components/MultiLevelCategoryGrid.vue';

export default {
    name: 'SelectGroupingModal',
    components: { MultiLevelCategoryGrid },
    props: {
        title: {
            type: String,
            default: ''
        },
        tableData: {
            type: Array,
            default: () => []
        },
        groupingData: {
            type: Array,
            default: () => []
        },
        loading: {
            type: Boolean,
            default: false
        },
        text: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            // 是否全选
            isCheckAll: false,
            // 表格数据
            newTableData: []
        };
    },
    watch: {
        newTableData: {
            handler(newValue, oldValue) {
                // 更新全选状态
                this.isCheckAll = newValue.every((item) => item.check);
            },
            deep: true
        },
        groupingData: {
            handler(newValue) {
                this.newTableData = newValue.map((item) => {
                    const newItem = { ...item };
                    if (newItem.childMenuList && newItem.childMenuList.length > 0) {
                        newItem.childMenuList = newItem.childMenuList.map((value) => ({
                            ...value,
                            check: this.isCheck(value.menuId),
                            id: value.menuId
                        }));
                    }

                    const { check, ind } = this.isCheckAllChild(item);

                    newItem.check = this.isCheck(newItem.id) || check;
                    newItem.ind = ind;
                    return newItem;
                });
            },
            deep: true
        }
    },
    methods: {
        // 打开模态框
        open() {
            this.visible = true;
        },
        // 确认操作
        confirm() {
            this.handleShowList();
            // 扁平化子级并筛选出勾选的分组
            const list = this.flattenMenuArray(this.newTableData).filter((item) => item.check);
            this.$emit('confirm', list);
            this.visible = false;
        },
        // 全选或取消全选
        checkAllChange(check) {
            this.newTableData.forEach((item) => {
                if (item.childMenuList && item.childMenuList.length > 0) {
                    item.childMenuList = item.childMenuList.map((value) => ({
                        ...value,
                        check,
                        ind: false
                    }));
                }
                item.check = check;
            });
        },
        isCheck(id) {
            return this.tableData.some((value) => value.id === id);
        },
        // 判断是否全选子级
        isCheckAllChild(obj) {
            let check = false;
            let ind = false;
            const childLength = obj.childMenuList?.length;
            if (childLength === undefined) {
                return { check, ind };
            }

            const childIds = obj.childMenuList.map((item) => item.menuId);

            if (childLength === 0) {
                return { check, ind };
            }

            // 筛选出选中的子级数量
            const checkNum = this.tableData.filter((item) => childIds.includes(item.id)).length;

            check = checkNum === childLength;
            ind = !check && checkNum > 0 && checkNum < childLength;

            return { check, ind };
        },
        // 扁平化数组
        flattenMenuArray(menuArray) {
            let flatArray = [];

            function flatten(menuItem) {
                flatArray.push(menuItem);
                if (menuItem.childMenuList) {
                    menuItem.childMenuList.forEach(flatten);
                }
            }

            menuArray.forEach(flatten);
            return flatArray;
        },
        changeCheckList([check, item], index) {
            this.newTableData.splice(index, 1, item);
        },
        // 处理分组显示
        handleShowList() {
            this.newTableData = this.newTableData.map((item) => {
                // 如果勾选一级需要隐藏二级
                let newItem = { ...item };
                if (newItem.hasOwnProperty('childMenuList')) {
                    newItem.childMenuList = newItem.childMenuList.map((val) => ({ ...val, isShow: !newItem.check }));
                }
                newItem.isShow = newItem.check;

                return newItem;
            });
        }
    }
};
</script>
<style scoped lang="scss">
.tab-box {
    width: inherit;
    max-height: 400px;
}

.title {
    padding: 0 12px;
    height: 50px;
    background: #f3f2f7;
}

.list-box {
    height: 350px;
    overflow-y: scroll;
}
</style>
