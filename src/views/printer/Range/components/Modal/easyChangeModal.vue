<template>
    <Modal
        v-model="visible"
        :title="langReplace($t('pleaseCheckAgain'), [simpleGroupNum + simpleMealNum + simpleModifierGroupNum + simpleModifierNum])"
        size="lg"
        :confirmText="$t('saveChanges')"
        @cancel="visible = false"
        @confirm="$emit('confirm')"
    >
        <b-tabs v-model="tabIndex" class="modal-tabs">
            <b-tab :title="`${$t('confirmCheckTable.group')}(${simpleGroupNum})`" :title-item-class="!simpleGroupNum ? 'd-none' : ''">
                <el-table :data="simpleDatas.groups" style="width: 100%" height="380" :cell-style="{ padding: '5px 0' }">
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
            <b-tab :title="`${$t('meal')}(${simpleMealNum})`" :title-item-class="!simpleMealNum ? 'd-none' : ''">
                <el-table class="fixed-header-table" :data="visibleData" style="width: 100%" height="380" :cell-style="{ padding: '5px 0' }">
                    <el-table-column prop="mealName" :label="$t('confirmCheckTable.mealName')" width="280">
                        <template slot-scope="{ row }">
                            <div>
                                {{ row.mealName }}
                                <span v-show="row.specificationsName" style="color: gray">({{ row.specificationsName }})</span>
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column prop="groupName" :label="$t('confirmCheckTable.groupName')" width="180"></el-table-column>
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
                <Pagination
                    style="margin: 0px !important; padding-left: 0px !important; padding-right: 0px !important"
                    :tableData="visibleData"
                    :totalRows="mealTotal"
                    :pageSize="50"
                    @pagination="paginationFun"
                />
            </b-tab>
            <b-tab :title="`${$t('charge')}(${simpleModifierGroupNum})`" :title-item-class="!simpleModifierGroupNum ? 'd-none' : ''">
                <el-table :data="simpleDatas.modifierGroups" style="width: 100%" height="380" :cell-style="{ padding: '5px 0' }">
                    <el-table-column prop="modifierGroupName" :label="$t('charge')"></el-table-column>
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
            <b-tab :title="`${$t('confirmCheckTable.modifier')}(${simpleModifierNum})`" :title-item-class="!simpleModifierNum ? 'd-none' : ''">
                <el-table :data="modifierList" style="width: 100%" height="380" :cell-style="{ padding: '5px 0' }">
                    <el-table-column prop="modifierName" :label="$t('confirmCheckTable.modifier')"></el-table-column>
                    <el-table-column prop="modifierGroupName" :label="$t('charge')"></el-table-column>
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
        </b-tabs>
        <div v-show="tabIndex == 1" style="position: absolute; right: 22px; top: 13px">
            <b-form-input style="width: 180px; height: 33px" v-model="mealKeyword" type="text" :placeholder="$t('mealName')" @keyup.enter.native="searchIt" />
        </div>
    </Modal>
</template>
<script>
export default {
    props: {
        simpleDatas: {
            type: Object,
            default: {
                modifiers: [],
                meals: [],
                groups: [],
                modifierGroups: []
            }
        }
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                const list = JSON.parse(JSON.stringify(this.simpleDatas.modifiers));
                if (this.simpleModifierNum) {
                    this.modifierList = list.sort((a, b) => {
                        return a.sort - b.sort;
                    });
                    this.tabIndex = 3;
                }
                if (this.simpleModifierGroupNum > 0) {
                    this.tabIndex = 2;
                }
                const list2 = JSON.parse(JSON.stringify(this.simpleDatas.meals));
                this.mealKeyword = '';
                if (this.simpleMealNum > 0) {
                    this.tabIndex = 1;
                    this.defaultData = list2.sort((a, b) => {
                        return a.sort - b.sort;
                    });
                    this.mealData = this.defaultData;
                    this.mealTotal = this.simpleMealNum;
                    this.pageNum = 1;
                    this.visibleData = this.mealData.slice(0, this.pageNum * this.pageSize);
                }
                if (this.simpleGroupNum) {
                    this.tabIndex = 0;
                }
            }
        }
    },
    computed: {
        simpleMealNum() {
            return this.simpleDatas.meals?.length;
        },
        simpleGroupNum() {
            return this.simpleDatas.groups?.length;
        },
        simpleModifierGroupNum() {
            return this.simpleDatas.modifierGroups?.length;
        },
        simpleModifierNum() {
            return this.simpleDatas.modifiers?.length;
        }
    },
    data() {
        return {
            visible: false,
            mealKeyword: '',
            mealData: [],
            tabIndex: 0,
            visibleData: [],
            defaultData: [],
            modifierList: [],
            pageSize: 50,
            pageNum: 0,
            mealTotal: 0
        };
    },
    methods: {
        paginationFun(val) {
            this.pageNum = val.pageNum;
            this.pageSize = val.pageSize;
            this.visibleData = this.mealData.slice((this.pageNum - 1) * this.pageSize, this.pageNum * this.pageSize);
        },
        searchIt() {
            this.mealData = this.defaultData.filter((meal) => meal.mealName.toLowerCase().includes(this.mealKeyword.trim().toLowerCase()));
            this.mealTotal = this.mealData.length;
            this.pageNum = 1;
            this.visibleData = this.mealData.slice(0, this.pageNum * this.pageSize);
        }
    }
};
</script>
<style lang="scss" scoped>
::v-deep .el-table::before {
    display: none !important;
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
