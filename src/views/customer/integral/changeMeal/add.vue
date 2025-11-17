<template>
    <div :key="$route.fullPath">
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('addPointsExchange')" :isSelfBack="true" @selfBack="handleCancel"></SubTitle>
        </div>
        <div class="default-card mt-1 change-meal-container">
            <div class="tips">
                {{ $t('mealConfigurationTips') }}
            </div>
            <b-button variant="primary" @click="handleAddUser">
                <span class="text-nowrap">{{ $t('addPointsItem') }}</span>
            </b-button>
            <div class="meal-list">
                <el-table :data="mealList" border class="meal-table" height="500px">
                    <el-table-column prop="realName" :label="$t('mealName')"></el-table-column>
                    <el-table-column prop="groupName" :label="$t('mealGroup')"></el-table-column>
                    <el-table-column :label="$t('requiredPoints')">
                        <template #default="scope">
                            <el-input
                                v-model="scope.row.point"
                                :placeholder="$t('pleaseEnter')"
                                type="number"
                                :min="0"
                                :max="999999"
                                @input="handlePointInput($event, scope.row)"
                                @blur="handlePointBlur(scope.row)"
                            ></el-input>
                        </template>
                    </el-table-column>
                    <!-- <el-table-column :label="$t('purchaseLimitNumber')">
                        <template #default="scope">
                            <el-select v-model="scope.row.purchaseLimit"
                                @change="handlePurchaseLimitChange($event, scope.row)">
                                <el-option v-for="item in purchaseLimitNumberList" :key="item.id" :label="item.name"
                                    :value="item.id"></el-option>
                            </el-select>
                            <el-input-number v-model="scope.row.limitNum" :min="1"
                                @change="handleLimitNumChange($event, scope.row)"></el-input-number>
                        </template>
                    </el-table-column> -->
                    <el-table-column :label="$t('actions')" width="120">
                        <template #default="scope">
                            <b-button size="sm" variant="flat-primary" @click="removeMeal(scope.$index)">
                                {{ $t('delete') }}
                            </b-button>
                        </template>
                    </el-table-column>
                </el-table>
                <div class="footer-btn d-flex justify-content-end">
                    <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="handleCancel">{{ $t('cancel') }}</b-button>
                    <SubmitButton :text="$t('confirmBtn')" :loading="isLoading" @click="handleSave" />
                </div>
            </div>
        </div>
        <RelevancyMealModal ref="RelevancyMealModal" :no-weight="true" :is-count="true" @confirm="relevancyMeal"></RelevancyMealModal>
    </div>
</template>

<script>
import SubTitle from '@/components/SubTitle/SubTitle.vue';
import { mapState } from 'vuex';
import RelevancyMealModal from '@/views/milkTea/component/RelevancyMealModal.vue';
import { add_points_exchange } from '@/api/modules/customer';
import SubmitButton from '@/components/SubmitButton/SubmitButton.vue';
export default {
    name: 'AddPointsExchange',
    components: {
        SubTitle,
        RelevancyMealModal,
        SubmitButton
    },
    data() {
        return {
            mealList: [],
            arrayIdList: [],
            specIdList: [],
            purchaseLimitNumberList: [
                {
                    id: 0,
                    name: 'noPurchase'
                },
                {
                    id: 1,
                    name: 'everyDay'
                },
                {
                    id: 2,
                    name: 'everyMonth'
                },
                {
                    id: 3,
                    name: 'everyYear'
                },
                {
                    id: 4,
                    name: 'forever'
                }
            ],
            isLoading: false
        };
    },
    beforeRouteLeave(to, from, next) {
        // 其他路由跳转（如浏览器后退、直接输入URL等）仍然需要确认
        if (!this.mealList.length) {
            next();
        } else {
            this.$confirm(this.$t('pointLevelToast'), this.$t('confirmRemind'), {
                confirmButtonText: this.$t('confirmBtn'),
                cancelButtonText: this.$t('cancel')
            })
                .then(() => {
                    next();
                })
                .catch(() => {
                    next(false); // 明确阻止路由跳转
                });
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        // 初始化数据
        const specIdList = this.$route.query.specIdList;

        if (specIdList) {
            this.arrayIdList = JSON.parse(specIdList);
            this.specIdList = JSON.parse(specIdList);
        }
        this.handleAddUser();
    },
    methods: {
        handleCancel() {
            // 如果有数据，先确认再离开
            if (this.mealList.length) {
                this.$confirm(this.$t('pointLevelToast'), this.$t('confirmRemind'), {
                    confirmButtonText: this.$t('confirmBtn'),
                    cancelButtonText: this.$t('cancel')
                })
                    .then(() => {
                        // 清空数据，避免 beforeRouteLeave 再次显示确认弹窗
                        this.mealList = [];
                        // 使用 $nextTick 确保数据清空后再执行导航
                        this.$nextTick(() => {
                            if (window.history.length > 1) {
                                this.$router.go(-1);
                            } else {
                                this.$router.push({ name: 'integral-changeMeal' });
                            }
                        });
                    })
                    .catch(() => {
                        // 用户取消，不做任何操作
                    });
            } else {
                // 尝试不同的导航方法
                if (window.history.length > 1) {
                    this.$router.go(-1);
                } else {
                    this.$router.push({ name: 'integral-changeMeal' });
                }
            }
        },
        handleAddUser() {
            this.arrayIdList = [...this.specIdList];
            this.mealList.map((tar) => {
                this.arrayIdList.push(tar.specId);
            });
            this.$refs.RelevancyMealModal.open(this.arrayIdList, true);
        },
        relevancyMeal(data) {
            const array = [];
            data.map((tar) => {
                if (!this.arrayIdList.includes(tar.id)) {
                    const newItem = {
                        ...tar,
                        groupName: tar.paths.split('/').pop(),
                        realName: tar.name ? `${tar.mealName}(${tar.name})` : tar.mealName,
                        specId: tar.id,
                        purchaseLimit: 0,
                        point: '',
                        limitNum: 1
                    };
                    array.push(newItem);
                }
            });
            this.mealList.push(...array);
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
        },

        handleLimitNumChange(value, row) {
            this.$set(row, 'limitNum', value || 1);
        },

        handlePurchaseLimitChange(value, row) {
            this.$set(row, 'purchaseLimit', value);
        },

        removeMeal(index) {
            this.mealList.splice(index, 1);
        },

        handleSave() {
            if (this.mealList.some((tar) => tar.point.length === 0 || tar.point === ' ' || tar.point === null || tar.point === undefined)) {
                this.$message.error(this.langReplace(this.$t('cannotEmpty'), [this.$t('canUsePointsName')]));
                return;
            }
            const param = {
                pointToMealDTOS: []
            };
            this.mealList.map((tar) => {
                param.pointToMealDTOS.push({
                    status: 1,
                    speId: tar.specId,
                    speName: tar.name,
                    point: tar.point,
                    merchantId: this.merchantDetail.merchantId,
                    mealId: tar.mealId,
                    mealName: tar.mealName,
                    limitType: 0,
                    limitNum: 0,
                    isDel: 0
                });
            });
            this.isLoading = true;
            add_points_exchange(param)
                .then((res) => {
                    this.$message.success();
                    // 清空数据，避免 beforeRouteLeave 显示确认弹窗
                    this.mealList = [];
                    // 使用 $nextTick 确保数据清空后再执行导航
                    this.$nextTick(() => {
                        if (window.history.length > 1) {
                            this.$router.go(-1);
                        } else {
                            this.$router.push({ name: 'integral-changeMeal' });
                        }
                    });
                })
                .catch((error) => {
                    console.error('保存失败:', error);
                })
                .finally(() => {
                    this.isLoading = false;
                });
        }
    }
};
</script>
<style lang="scss" scoped>
.change-meal-container {
    padding: 20px;
    height: 80vh;

    .tips {
        margin-bottom: 20px;
        color: #666;
        font-size: 14px;
    }

    .meal-list {
        margin-top: 20px;

        .meal-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .footer-btn {
            margin-top: 20px;
        }
    }
}
</style>
