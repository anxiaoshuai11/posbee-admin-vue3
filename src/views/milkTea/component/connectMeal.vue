<template>
    <div class="connect-meal-page">
        <div class="title">{{ $t('itemsSetting') }}</div>
        <div class="action-bar">
            <b-button variant="primary" class="add-btn" @click="addMeal">{{ $t('addMenuItems') }}</b-button>
        </div>
        <el-table :data="mealList" border class="meal-table" height="500px">
            <el-table-column prop="realName" :label="$t('mealName')"></el-table-column>
            <el-table-column prop="groupName" :label="$t('mealGroup')"></el-table-column>
            <el-table-column :label="$t('bubbleTeaId')">
                <template #default="scope">
                    <el-input
                        v-model="scope.row.drinkRecipeNumber"
                        :placeholder="$t('pleaseEnter')"
                        @blur="blurCode(scope.row)"
                        @focus="inputFocus(scope.row)"
                        :class="{ 'is-duplicate': scope.row.isFail && !scope.row.isFocus }"
                        min="1"
                        max="999"
                        @input="handleInput($event, scope.row)"
                    ></el-input>
                </template>
            </el-table-column>
            <el-table-column :label="$t('actions')" width="80">
                <template #default="scope">
                    <span class="remove-btn" @click="removeMeal(scope.$index)">{{ $t('remove') }}</span>
                </template>
            </el-table-column>
            <template v-slot:empty>
                <img src="@/assets/image/common/no-data.svg" alt="no-data" class="no-data-img" />
                <div class="empty-text">{{ $t('noMealFound') }}</div>
            </template>
        </el-table>
        <RelevancyMealModal ref="RelevancyMealModal" :is-count="true" @confirm="relevancyMeal"></RelevancyMealModal>
        <Modal v-model="deleteVisible" ref="deleteModal" :title="$t('sure')" :confirm-text="$t('confirmBtn')" :cancel-text="$t('cancel')" @cancel="deleteVisible = false" @confirm="deleteConfirm">
            <div class="delete-modal-content">
                {{ $t('confirm.delete') }}
            </div>
        </Modal>
    </div>
</template>

<script>
import RelevancyMealModal from './RelevancyMealModal.vue';
import { update_milk_tea_meal_setting, get_milk_tea_setting_status } from '@/api/modules/bubble';
import { mapState } from 'vuex';
export default {
    components: {
        RelevancyMealModal
    },
    props: {
        defaultValue: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            mealList: [],
            deleteVisible: false,
            deleteIndex: null,
            arrayIdList: []
        };
    },
    watch: {
        defaultValue(newVal) {
            if (newVal) {
                this.getMealList();
            }
        }
    },
    created() {},
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        addMeal() {
            const array = [];
            this.mealList.map((tar) => {
                array.push(tar.specId);
            });
            this.arrayIdList = array;
            this.$refs.RelevancyMealModal.open(this.arrayIdList, true);
        },
        removeMeal(index) {
            this.$refs.deleteModal.visible = true;
            this.deleteIndex = index;
        },
        deleteConfirm() {
            this.mealList.splice(this.deleteIndex, 1);
            this.deleteVisible = false;
            this.blurCode();
        },
        relevancyMeal(list) {
            const array = [];
            list.map((tar) => {
                if (!this.arrayIdList.includes(tar.id)) {
                    tar.groupName = tar.paths.split('/').pop();
                    tar.realName = tar.name ? `${tar.mealName}(${tar.name})` : tar.mealName;
                    tar.specId = tar.id;
                    array.push(tar);
                }
            });
            this.mealList.push(...array);
        },
        inputFocus(row) {
            this.$set(row, 'isFocus', true);
        },
        blurCode() {
            const data = {
                merchantId: this.merchantDetail.merchantId,
                mealSettings: []
            };
            this.mealList.map((tar) => {
                this.$set(tar, 'isFocus', false);
                this.$set(tar, 'isFail', this.isDuplicateValue(tar.drinkRecipeNumber, this.mealList.indexOf(tar)));
                if (tar.drinkRecipeNumber) {
                    data.mealSettings.push({
                        mealId: tar.specId ? tar.specId : tar.id ? tar.id : tar.mealId,
                        drinkRecipeNumber: Number(tar.drinkRecipeNumber)
                    });
                }
            });
            update_milk_tea_meal_setting(data).then((res) => {});
        },
        getMealList() {
            const res = this.deepClone(this.defaultValue);
            const array = [];
            res.mealSettings?.map((tar) => {
                array.push({
                    mealId: tar.mealId,
                    drinkRecipeNumber: tar.drinkRecipeNumber,
                    name: tar.mealName,
                    groupName: tar.groupName,
                    isEdit: false,
                    realName: tar.specName ? `${tar.mealName}(${tar.specName})` : tar.mealName,
                    ...tar
                });
            });
            this.mealList = array;
        },
        handleInput(value, row) {
            // 移除非数字字符
            value = value.replace(/[^\d]/g, '');
            // 如果为空，设置为空字符串
            if (!value) {
                row.drinkRecipeNumber = '';
                return;
            }
            // 转换为数字并限制范围
            let num = parseInt(value);
            if (num > 999) {
                num = 999;
            }

            if (num == 0) {
                num = '';
            }

            row.drinkRecipeNumber = num.toString();
        },
        isDuplicateValue(value, currentIndex) {
            if (!value) return false;
            return this.mealList.some((item, index) => index !== currentIndex && item.drinkRecipeNumber == value);
        }
    }
};
</script>

<style lang="scss" scoped>
.connect-meal-page {
    background: #fff;
    height: 70vh;
    padding: 32px 24px;
    border-radius: 8px;
}
.title {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 24px;
}
.action-bar {
    margin-bottom: 16px;
}
.add-btn {
    background: #6c63ff;
    border: none;
    color: #fff;
}
.meal-table {
    background: #fff;
}
.remove-btn {
    color: #6c63ff;
    cursor: pointer;
    transition: color 0.2s;
}
.remove-btn:hover {
    color: #a084ff;
}

.delete-modal-content {
    padding: 30px;
}

.is-duplicate {
    border: 1px solid red !important;
}
</style>
