<template>
    <div>
        <div class="w-100 d-flex justify-content-between">
            <!-- :remark="$t('pointToMealToast')"-->
            <SubTitle :title="$t('pointsRedeem')"></SubTitle>
            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" class="mr-1" variant="danger" style="height: 50px" @click.stop="publishUpdate">
                <div>
                    {{ $t('publishUpdate') }}
                </div>
            </b-button>
        </div>
        <div class="default-card pb-24 mt-20">
            <!-- 搜索栏 -->
            <b-form class="px-40 pt-20">
                <b-row>
                    <b-col lg="2" md="3" sm="12">
                        <!-- 餐品名称 -->
                        <b-form-group :label="$t('mealName')" label-for="meal-name">
                            <b-form-input v-model="searchForm.mealName" :placeholder="$t('pleaseEnter')" />
                        </b-form-group>
                    </b-col>
                    <b-col lg="2" md="2" sm="12">
                        <!-- 分组 -->
                        <b-form-group :label="$t('group')" label-for="group">
                            <v-select v-model="searchForm.group" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="groupOptions" :clearable="false" />
                        </b-form-group>
                    </b-col>
                    <b-col lg="2" md="2" sm="12">
                        <!-- 状态 -->
                        <b-form-group :label="$t('status')" label-for="status">
                            <v-select v-model="searchForm.status" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="label" :options="statusOptions" :clearable="false" />
                        </b-form-group>
                    </b-col>
                    <b-col lg="4" md="5" sm="12">
                        <b-form-group :label="$t('pointsRange')" label-for="points-range">
                            <div class="d-flex align-items-center">
                                <b-form-input v-model="searchForm.minPoints" :placeholder="$t('pleaseEnter')" class="mr-2" />
                                <span>-</span>
                                <b-form-input v-model="searchForm.maxPoints" :placeholder="$t('pleaseEnter')" class="ml-2" />
                            </div>
                        </b-form-group>
                    </b-col>
                    <b-col lg="2" md="3" sm="6" class="d-flex justify-content-lg-end align-items-center">
                        <!-- 添加积分兑换 -->
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="addPointsExchange">
                            {{ $t('addPointsItem') }}
                        </b-button>
                    </b-col>
                    <b-col lg="4" md="4" sm="6" class="d-flex justify-content-between" style="align-items: center">
                        <div class="d-flex">
                            <!-- 查询 -->
                            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94 mr-2" @click="queryList">
                                {{ $t('query') }}
                            </b-button>
                            <!-- 重置 -->
                            <b-button class="w-94 cancel-btn" v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="outline-primary" @click="resetSearch">
                                {{ $t('reset') }}
                            </b-button>
                        </div>
                    </b-col>
                </b-row>
            </b-form>

            <!-- 表格 -->
            <div class="table-container">
                <b-table :items="tableData" :fields="tableFields" hover show-empty responsive :empty-text="$t('tableNoData')" class="my-table">
                    <template #empty>
                        <div class="meal-empty-area">
                            <div class="content-box">
                                <svg width="72" height="72" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path opacity="0.6" d="M25 44H75L89 58H11L25 44Z" fill="#8C929A" />
                                    <path d="M24 21C24 18.7909 25.7909 17 28 17H74C76.2091 17 78 18.7909 78 21V64C78 66.2091 76.2091 68 74 68H28C25.7909 68 24 66.2091 24 64V21Z" fill="white" />
                                    <path
                                        opacity="0.6"
                                        fill-rule="evenodd"
                                        clip-rule="evenodd"
                                        d="M30 28C30 26.8954 30.8954 26 32 26H70C71.1046 26 72 26.8954 72 28V40C72 41.1046 71.1046 42 70 42H32C30.8954 42 30 41.1046 30 40V28ZM30 47.5C30 46.6716 30.6716 46 31.5 46H70.5C71.3284 46 72 46.6716 72 47.5C72 48.3284 71.3284 49 70.5 49H31.5C30.6716 49 30 48.3284 30 47.5ZM31.5 54C30.6716 54 30 54.6716 30 55.5C30 56.3284 30.6716 57 31.5 57H50.5C51.3284 57 52 56.3284 52 55.5C52 54.6716 51.3284 54 50.5 54H31.5Z"
                                        fill="#DCE1E7"
                                    />
                                    <path
                                        d="M11 58H28.9914C29.8844 58 30.6691 58.592 30.9144 59.4506L32.0856 63.5494C32.3309 64.408 33.1156 65 34.0086 65H65.9914C66.8844 65 67.6691 64.408 67.9144 63.5494L69.0856 59.4506C69.3309 58.592 70.1156 58 71.0086 58H89V80C89 82.2091 87.2091 84 85 84H15C12.7909 84 11 82.2091 11 80V58Z"
                                        fill="#DBE1EB"
                                    />
                                </svg>
                                <div class="noData">{{ $t('noPointMealToast') }}</div>
                            </div>
                        </div>
                    </template>
                    <template #cell(mealName)="data">
                        <div>{{ data.item.speName ? `${data.item.mealName}(${data.item.speName})` : data.item.mealName }}</div>
                    </template>
                    <template #cell(groupName)="data">
                        {{ data.item.menuName }}
                    </template>
                    <template #cell(requiredPoints)="data">
                        {{ data.item.point }}
                    </template>
                    <template #cell(status)="data">
                        {{ data.item.status === 1 ? $t('enable') : $t('deactivate') }}
                    </template>
                    <template #cell(actions)="data">
                        <b-button size="sm" variant="flat-primary" class="mr-1 p-0" @click="editItem(data.item)">
                            {{ $t('edit') }}
                        </b-button>
                        <b-button size="sm" variant="flat-primary" class="mr-1 p-0" @click="toggleStatus(data.item)">
                            {{ data.item.status === 1 ? $t('deactivate') : $t('enable') }}
                        </b-button>
                        <b-button size="sm" variant="flat-primary" class="p-0" @click="deleteItem(data.item)">
                            {{ $t('delete') }}
                        </b-button>
                    </template>
                </b-table>
            </div>
            <Modal ref="editModal" :title="$t('editPointMeal')" :visible.sync="modalVisible" :width="300" @confirm="editPointMeal" @cancel="cancelEdit">
                <div class="custom-descriptions margin-top">
                    <div class="descriptions-row">
                        <div class="descriptions-item">
                            <div class="descriptions-item__label">{{ $t('mealName') }}</div>
                            <div class="descriptions-item__content">{{ editForm.mealName }} {{ editForm.speName ? `(${editForm.speName})` : '' }}</div>
                        </div>
                        <div class="descriptions-item">
                            <div class="descriptions-item__label">{{ $t('group') }}</div>
                            <div class="descriptions-item__content">{{ editForm.menuName }}</div>
                        </div>
                    </div>
                    <div class="descriptions-row">
                        <div class="descriptions-item descriptions-item--span-2">
                            <div class="descriptions-item__label">{{ $t('requiredPoints') }}</div>
                            <div class="descriptions-item__content">
                                <el-input
                                    v-model="editForm.point"
                                    :placeholder="$t('pleaseEnter')"
                                    type="number"
                                    :min="0"
                                    :max="999999"
                                    @input="handlePointInput($event, editForm)"
                                    @blur="handlePointBlur(editForm)"
                                ></el-input>
                            </div>
                        </div>
                    </div>
                    <div class="descriptions-row">
                        <div class="descriptions-item descriptions-item--span-2">
                            <div class="descriptions-item__label">{{ $t('pointMealStatus') }}</div>
                            <div class="descriptions-item__content">
                                <div class="custom-radio-group">
                                    <label class="custom-radio">
                                        <input type="radio" v-model="editForm.status" :value="1" class="custom-radio__input" />
                                        <span class="custom-radio__label">{{ $t('enable') }}</span>
                                    </label>
                                    <label class="custom-radio">
                                        <input type="radio" v-model="editForm.status" :value="0" class="custom-radio__input" />
                                        <span class="custom-radio__label">{{ $t('deactivate') }}</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>
            <!-- 分页 -->
            <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { get_points_exchange, add_points_exchange, delete_points_exchange, get_points_exchange_menu, publish_points_exchange } from '@/api/modules/customer';
export default {
    data() {
        return {
            searchForm: {
                mealName: '',
                group: { label: this.$t('all'), value: '' },
                status: { label: this.$t('all'), value: '' },
                minPoints: '',
                maxPoints: ''
            },
            pageVO: {
                pageNum: 1,
                pageSize: 10
            },
            totalRows: 0,
            tableData: [],
            groupOptions: [],
            statusOptions: [
                { label: this.$t('all'), value: '' },
                { label: this.$t('enable'), value: 1 },
                { label: this.$t('deactivate'), value: 0 }
            ],
            modalVisible: false,
            editForm: {},
            tableDataAll: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        tableFields() {
            return [
                { key: 'mealName', label: this.$t('mealName') },
                { key: 'menuName', label: this.$t('group') },
                { key: 'requiredPoints', label: this.$t('requiredPoints') },
                { key: 'status', label: this.$t('status') },
                // { key: 'purchaseLimit', label: this.$t('purchaseLimitSettings') },
                { key: 'actions', label: this.$t('operation'), thStyle: { width: '240px' }, tdStyle: { width: '240px' } }
            ];
        }
    },
    mounted() {
        this.getPointsExchangeList();
        this.getPointsExchangeMenu();
    },
    methods: {
        getPointsExchangeMenu() {
            get_points_exchange_menu({
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                let array = [
                    {
                        label: this.$t('all'),
                        value: ''
                    },
                    ...res.map((item) => {
                        return {
                            label: `${item.pmenuName} - ${item.name}`,
                            value: item.id
                        };
                    })
                ];
                this.groupOptions = array;
            });
        },
        getPointsExchangeList() {
            const param = {
                pageVO: {
                    pageNum: this.pageVO.pageNum,
                    pageSize: this.pageVO.pageSize
                },
                merchantId: this.merchantDetail.merchantId,
                mealName: this.searchForm.mealName,
                menuId: this.searchForm.group.value,
                status: this.searchForm.status.value,
                minPoint: this.searchForm.minPoints,
                maxPoint: this.searchForm.maxPoints
            };
            get_points_exchange(param).then((res) => {
                this.tableData = res.records;
                this.totalRows = res.total;
                this.getPointsExchangeListAll();
            });
        },
        //获取全部积分兑换餐品
        getPointsExchangeListAll() {
            const param = {
                pageVO: {
                    pageNum: 1,
                    pageSize: 99999
                },
                merchantId: this.merchantDetail.merchantId,
                mealName: this.searchForm.mealName,
                menuId: this.searchForm.group.value,
                status: this.searchForm.status.value,
                minPoint: this.searchForm.minPoints,
                maxPoint: this.searchForm.maxPoints
            };
            get_points_exchange(param).then((res) => {
                this.tableDataAll = res.records;
            });
        },
        queryList() {
            this.pageVO.pageNum = 1;
            this.getPointsExchangeList();
        },
        resetSearch() {
            this.searchForm = {
                mealName: '',
                group: { label: this.$t('all'), value: '' },
                status: { label: this.$t('all'), value: '' },
                minPoints: '',
                maxPoints: ''
            };
            this.pageVO.pageNum = 1;
            this.getPointsExchangeList();
        },
        addPointsExchange() {
            // 跳转到添加页面或打开模态框
            const specIdList = this.tableDataAll.map((item) => item.speId);
            this.$router.push({
                path: '/integral/changeMeal/add',
                query: {
                    specIdList: JSON.stringify(specIdList)
                }
            });
        },
        editItem(item) {
            this.editForm = JSON.parse(JSON.stringify(item));
            this.$refs.editModal.visible = true;
        },
        toggleStatus(item) {
            // 切换状态
            item.status = item.status ? 0 : 1;
            add_points_exchange({
                pointToMealDTOS: [
                    {
                        ...item
                    }
                ]
            }).then((res) => {
                this.$message.success();
                this.getPointsExchangeList();
            });
        },
        deleteItem(item) {
            this.$confirm(this.$t('confirm.delete'), this.$t('confirmTitle'), {
                confirmButtonText: this.$t('sure'),
                cancelButtonText: this.$t('cancel'),
                type: 'warning'
            })
                .then(() => {
                    delete_points_exchange({
                        id: item.id,
                        merchantId: this.merchantDetail.merchantId
                    }).then((res) => {
                        this.$message.success();
                        this.getPointsExchangeList();
                    });
                })
                .catch(() => {
                    // 用户取消删除操作
                });
        },
        paginationFun(val) {
            this.pageVO = val;
            this.getPointsExchangeList();
        },
        cancelEdit() {
            this.editForm = {};
            this.getPointsExchangeList();
            this.$refs.editModal.visible = false;
        },
        editPointMeal() {
            // 验证积分值不能为0或小于1
            if (
                !this.editForm.point ||
                parseInt(this.editForm.point) < 1 ||
                this.editForm.point === ' ' ||
                this.editForm.point.length === 0 ||
                this.editForm.point === null ||
                this.editForm.point === undefined
            ) {
                this.$message.error(this.langReplace(this.$t('cannotEmpty'), [this.$t('canUsePointsName')]));
                return;
            }

            add_points_exchange({
                pointToMealDTOS: [this.editForm]
            }).then((res) => {
                this.$message.success();
                this.cancelEdit();
            });
        },
        // 验证整数输入
        validateIntegerInput(event) {
            let value = event.target.value;

            // 移除非数字字符
            value = value.replace(/[^\d]/g, '');

            // 限制最小值为1，最大值为999999
            if (parseInt(value) < 1) {
                value = '1';
            } else if (parseInt(value) > 999999) {
                value = '999999';
            }

            // 更新输入框的值
            this.editForm.point = value;
        },
        // 只允许数字输入
        onlyAllowNumbers(event) {
            const charCode = event.which ? event.which : event.keyCode;

            // 只允许数字键 (0-9) 和退格键、删除键、方向键等
            if (charCode > 31 && (charCode < 48 || charCode > 57)) {
                event.preventDefault();
            }
        },
        publishUpdate() {
            publish_points_exchange(this.merchantDetail.merchantId).then((res) => {
                this.$message.success();
                this.getPointsExchangeList();
            });
        },
        handlePointInput(value, row) {
            // 只允许输入数字
            const numValue = value.toString().replace(/[^0-9]/g, '');

            // 限制最多6位数
            if (numValue.length > 6) {
                this.$set(row, 'point', parseInt(numValue.substring(0, 6)));
            } else {
                this.$set(row, 'point', numValue === '' ? '' : parseInt(numValue));
            }
        },

        handlePointBlur(row) {
            // 失焦时确保是有效数字
            if (row.point === '' || row.point === null || row.point === undefined) {
                this.$set(row, 'point', ' ');
            } else {
                this.$set(row, 'point', parseInt(row.point) || '');
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.table-container {
    margin: 20px 40px;
}

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 80px 20px;
    background-color: #fff;

    .empty-illustration {
        position: relative;
        width: 120px;
        height: 120px;
        margin-bottom: 20px;

        .cloud-base {
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 80px;
            height: 40px;
            background-color: #e8e4ff;
            border-radius: 40px;
        }

        .gift-box {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            width: 60px;
            height: 60px;
            background-color: #b3d9ff;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;

            .lightning-icon {
                color: white;
                font-size: 24px;
            }
        }

        .cloud-1,
        .cloud-2 {
            position: absolute;
            width: 20px;
            height: 20px;
            background-color: #b3d9ff;
            border-radius: 20px;
        }

        .cloud-1 {
            top: 10px;
            left: 20px;
        }

        .cloud-2 {
            top: 20px;
            right: 20px;
        }
    }

    .empty-text {
        color: #666;
        font-size: 14px;
        text-align: center;
    }
}

.pt-20 {
    padding-top: 20px;
}

// 自定义描述列表样式
.custom-descriptions {
    width: 100%;

    border-radius: 4px;
    background-color: #fff;
}

.descriptions-row {
    display: flex;
}

.descriptions-row:last-child {
    border-bottom: none;
}

.descriptions-item {
    flex: 1;
    display: flex;
    align-items: center;
    padding: 12px 16px;
    min-height: 44px;
    box-sizing: border-box;
}

.descriptions-item--span-2 {
    flex: 2;
}

.descriptions-item__label {
    min-width: 80px;
    color: #606266;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    margin-right: 16px;
    flex-shrink: 0;
}

.descriptions-item__content {
    flex: 1;
    color: #303133;
    font-size: 14px;
    line-height: 1.4;
    word-break: break-all;
}

// 自定义输入框样式
.custom-input {
    width: 100%;
    height: 32px;
    line-height: 32px;
    padding: 0 12px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    font-size: 14px;
    color: #606266;
    background-color: #fff;
    transition: border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
    box-sizing: border-box;
}

.custom-input:focus {
    outline: none;
    border-color: #409eff;
}

.custom-input:hover {
    border-color: #c0c4cc;
}

// 自定义单选框组样式
.custom-radio-group {
    display: flex;
    align-items: center;
    gap: 16px;
}

.custom-radio {
    display: flex;
    align-items: center;
    cursor: pointer;
    font-size: 14px;
    color: #606266;
    user-select: none;
}

.custom-radio__input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
}

.custom-radio__label {
    position: relative;
    padding-left: 20px;
    line-height: 1;
}

.custom-radio__label::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 14px;
    height: 14px;
    border: 1px solid #dcdfe6;
    border-radius: 50%;
    background-color: #fff;
    transition: all 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}

.custom-radio__label::after {
    content: '';
    position: absolute;
    left: 3px;
    top: 50%;
    transform: translateY(-50%);
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #409eff;
    opacity: 0;
    transition: opacity 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}

.custom-radio__input:checked + .custom-radio__label::before {
    border-color: #409eff;
}

.custom-radio__input:checked + .custom-radio__label::after {
    opacity: 1;
}

.custom-radio:hover .custom-radio__label::before {
    border-color: #409eff;
}

.noData {
    color: #999;
}

// 移除原有的 Element UI 样式
::v-deep .el-descriptions-item__container {
    align-items: center;
}

::v-deep .my-table {
    overflow-y: auto;
    /* 表头固定样式 */

    .table td {
        word-wrap: break-word;
        min-width: 60px !important;
        max-width: 150px !important;
    }
    .meal-empty-area {
        height: 100%;
        margin: 0 auto;
        .content-box {
            height: calc(100vh - 550px);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            .btn {
                width: 220px !important;
            }
        }
    }
}
</style>
