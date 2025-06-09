<template>
    <Modal
        v-model="visible"
        :title="langReplace($t('pleaseCheckAgain'), [complexGroupNum + complexMealChangeNum])"
        size="lg"
        :confirmText="$t('saveChanges')"
        @cancel="visible = false"
        @confirm="$emit('confirm')"
    >
        <b-tabs v-model="tabIndex" class="modal-tabs">
            <b-tab :title="`${$t('confirmCheckTable.group')}(${complexGroupNum})`" :title-item-class="!complexGroupNum ? 'd-none' : ''">
                <el-table :data="complexDatas.groups" style="width: 100%" height="380" :cell-style="{ padding: '5px 0' }">
                    <el-table-column prop="groupName" :label="$t('confirmCheckTable.groupName')"></el-table-column>
                    <el-table-column prop="menuName" :label="$t('confirmCheckTable.menuName')"></el-table-column>
                    <el-table-column prop="afterChange" :label="$t('changeAfter')">
                        <template slot-scope="{ row }">
                            <div>
                                <span v-show="row.isCheck">{{ $t('print') }}</span>
                                <span style="color: red" v-show="!row.isCheck">{{ $t('notPrint') }}</span>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
            </b-tab>
            <b-tab :title="`${$t('meal')}(${complexMealChangeNum})`" :title-item-class="!complexMealChangeNum ? 'd-none' : ''">
                <el-table :data="visibleData" style="width: 100%" height="380" :cell-style="{ padding: '5px 0' }">
                    <el-table-column prop="mealName" :label="$t('confirmCheckTable.mealName')" width="250">
                        <template slot-scope="scope">
                            <div class="meal-box">
                                <span>{{ scope.row.mealName }}</span>
                                <el-popover placement="top-start" trigger="hover" :content="`${scope.row.menuName}/${scope.row.groupName}`">
                                    <div slot="reference" style="flex-shrink: 0" :id="`menu-tip-${scope.row.index}`" class="popover-icon ml-8"></div>
                                </el-popover>
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="specificationsName" :label="$t('specification')" width="130"></el-table-column>
                    <el-table-column prop="modifierGroupName" :label="$t('charge')" width="130"></el-table-column>
                    <el-table-column prop="modifierName" :label="$t('confirmCheckTable.modifier')" width="138"></el-table-column>
                    <el-table-column prop="afterChange" :label="$t('changeAfter')">
                        <template slot-scope="{ row }">
                            <div>
                                <span v-show="row.isCheck">{{ $t('print') }}</span>
                                <span style="color: red" v-show="!row.isCheck">{{ $t('notPrint') }}</span>
                            </div>
                        </template>
                    </el-table-column>
                </el-table>
                <Pagination
                    style="margin: 0px !important; padding-left: 0px !important; padding-right: 0px !important"
                    :tableData="visibleData"
                    :totalRows="mealTotal"
                    :pageSize="50"
                    @pagination="paginationFun"
                />
            </b-tab>
        </b-tabs>
        <div v-show="tabIndex == 1" style="position: absolute; right: 22px; top: 13px">
            <b-form-input style="width: 180px; height: 33px" v-model="mealKeyword" type="text" :placeholder="$t('mealName')" @keyup.enter.native="searchIt" />
        </div>
    </Modal>
</template>
<script>
export default {
    props: {
        complexDatas: {
            type: Object,
            default: {
                groups: [],
                meals: []
            }
        }
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                const list = JSON.parse(JSON.stringify(this.complexDatas.meals));
                this.mealKeyword = '';
                if (list.length > 0) {
                    this.defaultData = list.sort((a, b) => {
                        return a.sort - b.sort;
                    });
                    this.tableData = this.defaultData;
                    this.mealTotal = this.complexMealChangeNum;
                    this.pageNum = 1;
                    this.visibleData = this.tableData.slice(0, this.pageNum * this.pageSize);
                }
                if (this.complexGroupNum) {
                    this.tabIndex = 0;
                } else {
                    this.tabIndex = 1;
                }
            }
        }
    },
    computed: {
        complexMealChangeNum() {
            return this.complexDatas.meals?.length;
        },
        complexGroupNum() {
            return this.complexDatas.groups?.length;
        }
    },
    data() {
        return {
            visible: false,
            tableData: [],
            menuData: [],
            defaultData: [],
            tabIndex: 0,
            visibleData: [],
            pageSize: 30,
            pageNum: 0,
            mealKeyword: '',
            mealTotal: 0
        };
    },
    methods: {
        paginationFun(val) {
            this.pageNum = val.pageNum;
            this.pageSize = val.pageSize;
            this.visibleData = this.tableData.slice((this.pageNum - 1) * this.pageSize, this.pageNum * this.pageSize);
        },
        searchIt() {
            this.tableData = this.defaultData.filter((meal) => meal.mealName.toLowerCase().includes(this.mealKeyword.trim().toLowerCase()));
            this.mealTotal = this.tableData.length;
            this.pageNum = 1;
            this.visibleData = this.tableData.slice(0, this.pageNum * this.pageSize);
        }
    }
};
</script>
<style lang="scss" scoped>
::v-deep .el-table::before {
    display: none !important;
}
::v-deep .el-table .el-table__cell {
    padding: 5px 0 !important;
}
.modal-tabs {
    ::v-deep .nav-tabs {
        background-color: #ebeef5 !important;
    }
}
.meal-box {
    display: flex;
    align-items: center;
}
</style>
