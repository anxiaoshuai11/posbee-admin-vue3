<template>
    <div class="default-card mt-12 p-20">
        <b-form-group>
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('menuAuthorization')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="localValue.menuAuthorization" name="check-button" switch inline @change="handleChange(true)"></b-form-checkbox>
            </div>
            <div v-if="localValue.menuAuthorization" class="p-16">
                <p class="text-muted mb-16" style="font-size: 14px; line-height: 1.5">{{ $t('menuAuthorizationDesc') }}</p>
                <div class="d-flex align-items-start mb-16">
                    <label class="form-label mb-0 mr-16" style="min-width: 220px">
                        {{ $t('requirePinMenus') }}
                        <span class="text-danger">*</span>
                    </label>
                    <div class="flex-grow-1">
                        <div v-if="!loading && menuList.length === 0" class="text-muted">
                            {{ $t('noData') }}
                        </div>
                        <b-form-checkbox-group v-else v-model="localValue.requirePinMenus" stacked @input="handleCheckboxChange">
                            <b-form-checkbox v-for="menu in menuList" :key="menu.value" :value="menu.value" class="mb-8">{{ menu.text }}</b-form-checkbox>
                        </b-form-checkbox-group>
                        <div class="error-message-container">
                            <small class="text-danger">{{ validationError }}</small>
                        </div>
                    </div>
                </div>
            </div>
            <SubmitButton class="w-120 mt-4" :loading.sync="saveLoading" :disabled="isSaveDisabled" @click="handleSave" :text="$t('save')" />
        </b-form-group>
    </div>
</template>

<script>
import { menu_list } from '@/api/modules/product';
import { mapState } from 'vuex';
import SubmitButton from '@/components/SubmitButton/SubmitButton.vue';

export default {
    name: 'MenuAuthorization',
    components: {
        SubmitButton
    },
    props: {
        value: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            localValue: {
                menuAuthorization: false,
                requirePinMenus: []
            },
            menuAuthError: '',
            menuList: [], // 从接口获取的菜单列表
            loading: false,
            saveLoading: false, // 保存按钮的loading状态
            pendingMenuIds: null // 待设置的菜单ID数组（在菜单列表加载完成后设置）
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        // 判断保存按钮是否应该被禁用
        isSaveDisabled() {
            // 如果菜单列表为空，不进行校验，不禁用保存按钮
            if (this.menuList.length === 0) {
                return false;
            }
            // 如果开启了菜单授权但没有选择任何菜单，禁用保存按钮
            if (this.localValue.menuAuthorization && (!this.localValue.requirePinMenus || this.localValue.requirePinMenus.length === 0)) {
                return true;
            }
            return false;
        },
        // 实时检查并返回错误提示
        validationError() {
            // 如果菜单列表为空，不显示错误提示
            if (this.menuList.length === 0) {
                return '';
            }
            // 如果开启了菜单授权但没有选择任何菜单，显示错误提示
            if (this.localValue.menuAuthorization && (!this.localValue.requirePinMenus || this.localValue.requirePinMenus.length === 0)) {
                return this.$t('menuIsRequired');
            }
            return '';
        }
    },
    watch: {
        value: {
            immediate: true,
            deep: true,
            handler(newVal) {
                if (newVal) {
                    this.localValue = {
                        menuAuthorization: newVal.menuAuthorization || false,
                        requirePinMenus: newVal.requirePinMenus || []
                    };
                    // 如果 value 中有 menuIds，需要转换为菜单名称
                    if (newVal.menuIds && newVal.menuIds.length > 0) {
                        // 如果菜单列表已加载，立即设置；否则等待加载完成
                        if (this.menuList.length > 0 && !this.loading) {
                            this.setMenuIds(newVal.menuIds);
                        } else {
                            // 保存 menuIds，等待菜单列表加载完成后设置
                            this.pendingMenuIds = newVal.menuIds;
                        }
                    }
                }
            }
        },
        'merchantDetail.merchantId': {
            handler(merchantId) {
                if (merchantId) {
                    this.loadMenuList();
                }
            },
            immediate: true
        }
    },
    created() {
        // 如果已有商户ID，立即加载菜单列表
        if (this.merchantDetail && this.merchantDetail.merchantId) {
            this.loadMenuList();
        }
    },
    methods: {
        // 加载菜单列表
        async loadMenuList() {
            if (!this.merchantDetail || !this.merchantDetail.merchantId) {
                return;
            }
            try {
                this.loading = true;
                const res = await menu_list({
                    merchantId: this.merchantDetail.merchantId,
                    menuType: 1
                });
                // 将接口返回的菜单列表转换为组件需要的格式 { text, value }
                if (res && Array.isArray(res)) {
                    this.menuList = res.map((menu) => ({
                        text: menu.name || '',
                        value: menu.name || '',
                        id: menu.id
                    }));
                } else {
                    this.menuList = [];
                }

                // 菜单列表加载完成后，如果有待设置的 menuIds，转换为菜单名称
                if (this.pendingMenuIds && this.pendingMenuIds.length > 0) {
                    this.setMenuIds(this.pendingMenuIds);
                    this.pendingMenuIds = null;
                } else if (this.value && this.value.menuIds && this.value.menuIds.length > 0) {
                    // 如果 value 中有 menuIds，也尝试设置
                    this.setMenuIds(this.value.menuIds);
                }
            } catch (error) {
                console.error('获取菜单列表失败:', error);
                this.menuList = [];
            } finally {
                this.loading = false;
            }
        },
        handleChange(isSwitchChange = false) {
            // switch 切换时，只更新数据，不触发保存接口
            // 只有点击保存按钮时才调用接口
            this.$emit('input', { ...this.localValue });
        },

        // checkbox 变化时的处理（不触发保存，只更新数据）
        handleCheckboxChange() {
            // checkbox 变化时，只更新数据，不触发保存接口
            this.$emit('input', { ...this.localValue });
        },

        // 校验方法，提供给父组件调用
        validate() {
            // 如果菜单列表为空，不进行校验，直接通过
            if (this.menuList.length === 0) {
                return { valid: true };
            }
            // 验证：如果开启了菜单授权但没选任何菜单，提示必选
            if (this.localValue.menuAuthorization && (!this.localValue.requirePinMenus || this.localValue.requirePinMenus.length === 0)) {
                return { valid: false, error: this.$t('menuIsRequired') };
            }

            return { valid: true };
        },

        handleSave({ showSubmitLoading }) {
            // 调用校验方法
            const result = this.validate();
            if (!result.valid) {
                return; // 校验失败，显示错误信息，不触发保存
            }

            // 校验通过，将数据传递给父组件，由父组件调用接口
            // 传递菜单名称数组和对应的ID数组
            const selectedMenuNames = this.localValue.requirePinMenus || [];
            const selectedMenuIds = [];
            selectedMenuNames.forEach((menuName) => {
                const menu = this.menuList.find((m) => m.value === menuName);
                if (menu && menu.id) {
                    selectedMenuIds.push(menu.id);
                }
            });

            this.$emit('save', {
                ...this.localValue,
                menuIds: selectedMenuIds,
                _skipValidation: false,
                showSubmitLoading
            });
        },

        // 根据菜单ID数组设置选中的菜单名称（由父组件调用）
        setMenuIds(menuIds = []) {
            if (!menuIds || menuIds.length === 0) {
                this.localValue.requirePinMenus = [];
                this.$emit('input', { ...this.localValue });
                return;
            }

            // 等待菜单列表加载完成
            if (this.menuList.length === 0 || this.loading) {
                // 如果菜单列表还未加载，保存待设置的 menuIds
                this.pendingMenuIds = menuIds;
                return;
            }

            // 根据菜单ID找到对应的菜单名称
            // 注意：menuId 可能是字符串或数字，需要做类型转换比较
            const menuNames = [];
            menuIds.forEach((menuId) => {
                // 将 menuId 转换为字符串和数字两种格式进行比较
                const menuIdStr = String(menuId);
                const menuIdNum = Number(menuId);
                const menu = this.menuList.find((m) => {
                    // 同时比较字符串和数字格式
                    return String(m.id) === menuIdStr || Number(m.id) === menuIdNum;
                });
                if (menu && menu.value) {
                    menuNames.push(menu.value);
                }
            });

            this.localValue.requirePinMenus = menuNames;
            this.$emit('input', { ...this.localValue });
        }
    }
};
</script>

<style lang="scss" scoped>
.form-label {
    font-weight: 500;
    font-size: 16px;
    color: #333333;
}

.error-message-container {
    line-height: 20px;
    min-height: 20px;
    margin-top: 4px;
}
</style>
