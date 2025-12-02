<template>
    <div class="connect-meal-page">
        <div class="title">{{ $t('itemsSetting') }}</div>
        <div class="action-bar">
            <b-button variant="primary" class="add-btn" @click="addMeal">{{ $t('addMenuItems') }}</b-button>
        </div>
        <div class="table-wrapper">
            <b-table :items="mealList" :fields="tableFields" bordered class="meal-table" show-empty>
                <template #cell(mealName)="{ item }">
                    {{ item.realName }}
                </template>
                <template #cell(mealGroup)="{ item }">
                    {{ item.groupName }}
                </template>
                <template #cell(bubbleTeaId)="{ item }">
                    <b-form-input v-model="item.drinkRecipeNumber" :placeholder="$t('pleaseEnter')" maxlength="10" @blur="handleBlur(item, 'drinkRecipeNumber')" />
                </template>
                <template #cell(bubbleTeaCupId)="{ item }">
                    <b-form-input v-model="item.drinkRecipeCupNumber" :placeholder="$t('pleaseEnter')" maxlength="10" @blur="handleBlur(item, 'drinkRecipeCupNumber')" />
                </template>
                <template #cell(actions)="{ index }">
                    <span class="remove-btn" @click="removeMeal(index)">{{ $t('remove') }}</span>
                </template>
                <template #empty>
                    <div class="empty-wrapper">
                        <img src="@/assets/image/common/no-data.svg" alt="no-data" class="no-data-img" />
                        <div class="empty-text">{{ $t('noMealFound') }}</div>
                    </div>
                </template>
            </b-table>
        </div>
        <RelevancyMealModal ref="RelevancyMealModal" :is-count="true" defaultItemDisabled @confirm="relevancyMeal"></RelevancyMealModal>
        <Modal v-model="deleteVisible" ref="deleteModal" :title="$t('sure')" :confirm-text="$t('confirmBtn')" :cancel-text="$t('cancel')" @cancel="deleteVisible = false" @confirm="deleteConfirm">
            <div class="delete-modal-content">
                {{ $t('milkTea.delete') }}
            </div>
        </Modal>
    </div>
</template>

<script>
import RelevancyMealModal from '@/components/NormalMealModal/RelevancyMealModal.vue';
import { update_milk_tea_meal_setting, get_milk_tea_setting_status } from '@/api/modules/bubble';
import { menu_others_list, meal_others_change_list } from '@/api/modules/product';
import { mapState } from 'vuex';
import { except100 } from '@/utils/tools';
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
            arrayIdList: [],
            isSaving: false // 标志位：是否正在保存，用于防止保存成功后触发查询回显
        };
    },
    watch: {
        defaultValue(newVal) {
            // 如果正在保存，不触发查询回显
            if (newVal && !this.isSaving) {
                this.getMealList();
            }
        }
    },
    created() {},
    computed: {
        ...mapState('user', ['merchantDetail']),
        tableFields() {
            return [
                { key: 'mealName', label: this.$t('mealName') },
                { key: 'mealGroup', label: this.$t('mealGroup') },
                { key: 'bubbleTeaId', label: this.$t('bubbleTeaId') },
                { key: 'bubbleTeaCupId', label: this.$t('bubbleTeaCupId') },
                { key: 'actions', label: this.$t('actions'), thStyle: { width: '120px' } }
            ];
        }
    },
    methods: {
        async addMeal() {
            const array = [];
            this.mealList.map((tar) => {
                array.push(tar.specId);
            });
            this.arrayIdList = array;
            this.$refs.RelevancyMealModal.open(this.arrayIdList, true);
            const [allMealList, categories, mealList] = await this.getValues();
            this.$refs.RelevancyMealModal.open(this.arrayIdList, allMealList, categories, mealList);
        },
        // 获取分组列表数据
        async getMenuOthersList() {
            try {
                const data = {
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false
                };
                return await menu_others_list(data);
            } catch (error) {
                console.log(error);
            }
        },
        // 根据菜单分类获取餐品列表
        async getMealOthersChangeList() {
            try {
                const data = {
                    mealName: '',
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false,
                    showWeight: 0
                };
                const res = await meal_others_change_list(data);
                return res;
            } catch (error) {
                console.log(error);
            }
        },
        async getValues() {
            this.loading = true;
            try {
                const [res1, res2] = await Promise.allSettled([this.getMenuOthersList(), this.getMealOthersChangeList()]);
                res2.value.forEach((item) => {
                    const array = [];
                    item.mealSpecificationList.map((tar) => {
                        const target = {
                            mealName: item.name,
                            priceAndSpecification: tar.name ? `${except100(tar.price)}/${tar.name}` : except100(tar.price),
                            paths: item.paths[0]?.join('/') ?? '',
                            check: this.arrayIdList.includes(tar.id),
                            menuId: item.menuId,
                            disabled: this.arrayIdList.includes(tar.id),
                            ...tar
                        };
                        array.push(target);
                    });
                    item.newMealSpecificationList = array;
                    return item;
                });
                res1.value.forEach((item) => {
                    let num = 0;
                    const childSpecificationList = [];
                    item.childList = res2.value.filter((val) => val.menuId === item.menuId);
                    item.childList.map((tar) => {
                        num += tar.newMealSpecificationList.length;
                        childSpecificationList.push(...tar.newMealSpecificationList);
                    });
                    item.childLength = num;
                    item.childSpecificationList = childSpecificationList;
                    return item;
                });
                const array = [];
                res2.value.map((item) => {
                    array.push(...item.newMealSpecificationList);
                });
                return [res2.value, res1.value, array];
                this.loading = false;
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        removeMeal(index) {
            this.$refs.deleteModal.visible = true;
            this.deleteIndex = index;
        },
        deleteConfirm() {
            this.mealList.splice(this.deleteIndex, 1);
            this.deleteVisible = false;
            // 删除后也调用保存接口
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
        blurCode() {
            const data = {
                merchantId: this.merchantDetail.merchantId,
                machineType: 2, // ZEEWAY
                mealSettings: []
            };
            this.mealList.map((tar) => {
                if (tar.drinkRecipeNumber || tar.drinkRecipeCupNumber) {
                    data.mealSettings.push({
                        mealId: tar.specId ? tar.specId : tar.id ? tar.id : tar.mealId,
                        bubbleTeaRecipeCode: tar.drinkRecipeNumber ?? '',
                        cupTypeCode: tar.drinkRecipeCupNumber ?? ''
                    });
                }
            });
            // 设置保存标志，防止保存成功后触发查询回显
            this.isSaving = true;
            update_milk_tea_meal_setting(data)
                .then(() => {
                    // 保存成功后不触发 freahData 事件，避免查询回显
                    // this.$emit('freahData');
                    this.$message.success(this.$t('saveSuccessful'));
                })
                .finally(() => {
                    // 保存完成后重置标志位
                    this.isSaving = false;
                });
        },
        getMealList() {
            const res = this.deepClone(this.defaultValue);
            const array = [];
            res.mealSettings?.map((tar) => {
                array.push({
                    ...tar,
                    mealId: tar.mealId,
                    specId: tar.specId || tar.mealId, // 用于标识，优先使用 specId
                    drinkRecipeNumber: tar.bubbleTeaRecipeCode || tar.drinkRecipeNumber || '',
                    drinkRecipeCupNumber: tar.cupTypeCode || tar.drinkRecipeCupNumber || '',
                    name: tar.mealName,
                    groupName: tar.groupName,
                    isEdit: false,
                    realName: tar.specName ? `${tar.mealName}(${tar.specName})` : tar.mealName
                });
            });
            this.mealList = array;
        },
        isDuplicateValue(value, currentIndex) {
            if (!value) return false;
            return this.mealList.some((item, index) => index !== currentIndex && item.drinkRecipeNumber == value);
        },
        handleBlur(item, fieldName) {
            const fieldValue = item[fieldName];

            // 移除非字母数字字符（只保留 a-z, A-Z, 0-9）
            let value = fieldValue ? fieldValue.replace(/[^a-zA-Z0-9]/g, '') : '';
            // 限制长度
            if (value.length > 10) {
                value = value.substring(0, 10);
            }

            // 更新值
            item[fieldName] = value;

            this.blurCode();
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
.table-wrapper {
    max-height: 500px;
    overflow-y: auto;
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
.empty-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 0;
}
.no-data-img {
    width: 120px;
    height: 120px;
    margin-bottom: 16px;
}
.empty-text {
    color: #999;
    font-size: 14px;
}
</style>
