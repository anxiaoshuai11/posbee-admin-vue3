<template>
    <div>
        <div class="w-100">
            <div class="d-flex align-items-center justify-content-between">
                <div class="subWrp d-flex align-items-center">
                    <div class="cursor-pointer" @click="close">
                        <svg width="30" height="30" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </div>
                    <div class="title">{{ id ? $t('editTipPool') : $t('createTipPool') }}</div>
                </div>
                <div>
                    <b-button variant="outline-primary" class="mr-12" @click="close">{{ $t('cancel') }}</b-button>
                    <SubmitButton :loading="submitLoading" @click="saveBtn(0)" />
                </div>
            </div>
        </div>
        <div class="default-card p-40 p-xs-28 mt-1">
            <validation-observer ref="form">
                <div class="d-flex align-items-center mb-1">
                    <b-form-group class="form-group-required mr-12" :label="$t('tipToolName')">
                        <validation-provider #default="{ errors }" :name="$t('tipToolName')" vid="tipToolName" rules="required">
                            <b-input-group>
                                <b-form-input v-model="params.name" :placeholder="$t('tipToolName')" maxlength="100" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-group>
                    <b-form-group class="form-group-required" :label="$t('statisticalTime')">
                        <div class="d-flex align-items-center">
                            <validation-provider #default="{ errors }" :name="$t('startTime')" vid="startTime" rules="required">
                                <el-time-picker v-model="params.startTime" format="hh:mm A" value-format="hh:mm A" :placeholder="$t('startTime')" style="width: 160px"></el-time-picker>
                                <div>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </div>
                            </validation-provider>
                            <span class="ml-12 mr-12">-</span>
                            <validation-provider #default="{ errors }" :name="$t('endTime')" vid="endTime" rules="required">
                                <el-time-picker v-model="params.endTime" format="hh:mm A" value-format="hh:mm A" :placeholder="$t('endTime')" style="width: 160px"></el-time-picker>
                                <div>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </div>
                            </validation-provider>
                        </div>
                    </b-form-group>
                </div>
                <!-- 小费池贡献者 -->
                <div class="d-flex align-items-center justify-content-between bg-FAFAFA pt-8 pb-8">
                    <LineTitle :title="$t('tipToolContributor')"></LineTitle>
                </div>
                <b-table ref="dragTable" class="w-100 mb-0 priceTable" :items="visibleContributors" responsive="lg" :borderless="true" :fields="columns" primary-key="id">
                    <template v-slot:head(contributor)="data">
                        <div class="d-flex align-items-center">
                            {{ data.label }}
                            <div id="references-tip" class="popover-icon ml-8"></div>
                            <b-popover target="references-tip" triggers="hover" placement="top">
                                <div>{{ $t('tipToolContributorTip') }}</div>
                            </b-popover>
                        </div>
                    </template>
                    <template #cell(contributor)="{ item, index }">
                        <div class="d-flex align-items-center">
                            <b-form-radio-group
                                v-model="item.contributorType"
                                class="mr-12"
                                button-variant="outline-primary"
                                :options="[
                                    { text: $t('forRole'), value: 1 },
                                    { text: $t('forEmployee'), value: 2 }
                                ]"
                                buttons
                                name="radios-btn-default"
                                @change="(value) => handleContributorTypeChange(value, getOriginalIndex(index))"
                            />
                            <!-- 按角色 -->
                            <div v-if="item.contributorType == 1" style="flex: 1">
                                <validation-provider class="w-full" #default="{ errors }" :name="$t('role')" :vid="`role${getOriginalIndex(index)}`" rules="required">
                                    <div class="w-full">
                                        <p-select class="w-full" :key="`role${getOriginalIndex(index)}`" v-model="item.contributorId" :placeholder="$t('role')" @change="updateRoleDisabledStatus">
                                            <p-option v-for="ob in contributorRoleList" :key="ob.roleId" :label="ob.name" :value="ob.roleId" :disabled="ob.disabled"></p-option>
                                        </p-select>
                                    </div>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </div>
                            <!-- 按员工 -->
                            <div v-if="item.contributorType == 2" style="flex: 1">
                                <validation-provider class="w-full" :immediate="false" #default="{ errors }" :name="$t('employee')" :vid="`employee${getOriginalIndex(index)}`" rules="required">
                                    <div class="w-full">
                                        <p-select
                                            class="w-full purple-multiple-select"
                                            :key="`employee${getOriginalIndex(index)}`"
                                            v-model="item.userId"
                                            :placeholder="$t('employee')"
                                            multiple
                                            collapse-tags
                                            adaptive-collapse
                                            @change="(value) => handleEmployeeChange(value, getOriginalIndex(index))"
                                        >
                                            <p-option
                                                v-for="ob in allEmployeeList"
                                                :key="ob.accountId"
                                                :label="ob.nickName"
                                                :value="ob.accountId"
                                                :disabled="ob.disabled && !item.userId.includes(ob.accountId)"
                                            ></p-option>
                                        </p-select>
                                    </div>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </div>
                        </div>
                    </template>
                    <template #cell(ratio)="{ item, index }">
                        <div class="d-flex align-items-center">
                            <validation-provider
                                style="flex: 1"
                                #default="{ errors }"
                                :name="$t('contributorRatio')"
                                :vid="`contributorRatio${getOriginalIndex(index)}`"
                                rules="required|threedigits|between:0.001,100"
                                class="mr-12"
                            >
                                <b-input-group class="w-full">
                                    <b-form-input class="w-full" v-model="item.contributionRate" :placeholder="$t('contributorRatio')" />
                                    <b-input-group-append is-text>%</b-input-group-append>
                                </b-input-group>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </div>
                    </template>
                    <template #cell(source)="{ item, index }">
                        <div class="d-flex align-items-center">
                            <validation-provider style="flex: 1" #default="{ errors }" :name="$t('resource')" :vid="`resource${getOriginalIndex(index)}`" rules="required" class="mr-12">
                                <div class="w-full">
                                    <p-cascader
                                        class="w-full"
                                        v-model="item.sourceType"
                                        :options="getResourceListForRow(getOriginalIndex(index))"
                                        :show-all-levels="false"
                                        :props="props"
                                        clearable
                                        collapse-tags
                                        @change="(selectedValues) => handleChange(selectedValues, getOriginalIndex(index))"
                                        @visible-change="(visible) => handleVisibleChange(visible, getOriginalIndex(index))"
                                    ></p-cascader>
                                </div>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </div>
                    </template>
                    <template #cell(actions)="{ index }">
                        <feather-icon v-show="visibleContributors.length > 1" icon="MinusCircleIcon" size="20" @click="deleteBtn(getOriginalIndex(index))" />
                    </template>
                </b-table>
                <b-button class="p-0 mb-20 mt-8" variant="flat-primary" @click="addBtn">+ {{ $t('addContributor') }}</b-button>
                <!-- 小费池获得者 -->
                <div class="d-flex align-items-center justify-content-between bg-FAFAFA pt-8 pb-8">
                    <LineTitle :title="$t('tipWinner')"></LineTitle>
                    <b-form-radio-group v-model="params.groupRules.distributionType" aria-controls="ex-disabled-readonly" @change="handleDistributionTypeChange">
                        <b-form-radio :value="1">{{ $t('pressRatio') }}</b-form-radio>
                        <b-form-radio :value="2">{{ $t('pressWeight') }}</b-form-radio>
                    </b-form-radio-group>
                </div>
                <div>
                    <div v-for="(item, index) in visibleBeneficiaries" class="d-flex align-items-center mt-12 mb-20" :key="index">
                        <validation-provider #default="{ errors }" :name="$t('role')" :vid="`tipWinnerRole${getOriginalBeneficiaryIndex(index)}`" rules="required">
                            <div>
                                <p-select v-model="item.roleId" :placeholder="$t('role')" @change="updateRoleDisabledStatus">
                                    <p-option v-for="ob in beneficiaryRoleList" :key="ob.roleId" :label="ob.name" :value="ob.roleId" :disabled="ob.disabled"></p-option>
                                </p-select>
                            </div>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <div class="ml-12 mr-12">{{ $t('obtain') }}</div>
                        <!-- 比例 -->
                        <validation-provider
                            v-if="params.groupRules.distributionType == 1"
                            #default="{ errors }"
                            :name="$t('ratio')"
                            :vid="`ratio${getOriginalBeneficiaryIndex(index)}`"
                            rules="required|threedigits|between:0.001,100"
                            class="mr-12"
                        >
                            <b-input-group>
                                <b-form-input v-model="item.distributionValue" :placeholder="$t('ratio')" />
                                <b-input-group-append is-text>%</b-input-group-append>
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <!-- 权重 -->
                        <validation-provider
                            v-if="params.groupRules.distributionType == 2"
                            #default="{ errors }"
                            :name="$t('weight')"
                            :vid="`weight${getOriginalBeneficiaryIndex(index)}`"
                            rules="required|postiveinteger|between:1,10"
                            class="mr-12"
                        >
                            <div>
                                <b-form-input v-model="item.distributionValue" :placeholder="$t('weight')" />
                            </div>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        {{ params.groupRules.distributionType == 1 ? $t('winnerTipForCurrent') : $t('weightTipForCurrent') }}
                        <feather-icon class="ml-40" v-show="visibleBeneficiaries.length > 1" icon="MinusCircleIcon" size="20" @click="deleteWinnerBtn(getOriginalBeneficiaryIndex(index))" />
                    </div>
                    <b-button class="p-0 mb-20" variant="flat-primary" @click="addWinnerBtn">+ {{ $t('addWinner') }}</b-button>
                </div>
                <!-- 分配规则 -->
                <div class="d-flex align-items-center justify-content-between bg-FAFAFA pt-8 pb-8">
                    <LineTitle :title="$t('allocateRule')"></LineTitle>
                </div>
                <div class="mt-20 mb-20">
                    {{ $t('allocateRuleTitle') }}
                </div>
                <b-form-radio-group stacked v-model="params.groupRules.distributionRule" aria-controls="ex-disabled-readonly">
                    <b-form-radio :value="1" class="mb-20">
                        {{ $t('allocateRuleOption1') }}
                        <small class="color666 ml-12">{{ $t('allocateRuleOption1Tip') }}</small>
                    </b-form-radio>
                    <b-form-radio :value="2" class="mb-20">
                        {{ $t('allocateRuleOption2') }}
                        <small class="color666 ml-12">{{ $t('allocateRuleOption2Tip') }}</small>
                    </b-form-radio>
                    <b-form-radio :value="3">
                        {{ $t('allocateRuleOption3') }}
                        <small class="color666 ml-12">{{ $t('allocateRuleOption3Tip') }}</small>
                    </b-form-radio>
                </b-form-radio-group>
            </validation-observer>
        </div>
    </div>
</template>
<script>
import i18n from '@/libs/i18n';
import { get_role_list, get_user_list } from '@/api/modules/employee';
import { get_tip_pool_resource, create_tip_pool, get_tip_pool, update_tip_pool } from '@/api/modules/pay';
import { mapState } from 'vuex';
import SubmitButton from '@/components/SubmitButton/SubmitButton.vue';
export default {
    components: {
        SubmitButton
    },
    data() {
        return {
            props: {
                multiple: true
            },
            resourceList: [],
            rowResourceLists: [], // 为每行存储独立的资源列表
            params: {
                name: '',
                startTime: '12:00 AM',
                endTime: '11:59 PM',
                contributors: [{ contributorType: 1, contributorId: '', userId: [], contributionRate: '', sourceType: [], isDel: 0 }],
                beneficiaries: [{ roleId: '', distributionValue: '', isDel: 0 }],
                groupRules: {
                    distributionType: 1, // 1 比例  2 权重
                    distributionRule: 1 // 分配规则
                },
                status: 1
            },
            columns: [
                { key: 'contributor', label: i18n.t('contributor'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
                { key: 'ratio', label: i18n.t('contributorRatio'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
                { key: 'source', label: i18n.t('resource'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
                { key: 'actions', label: '', thClass: 'custom-table-thead', tdClass: 'custom-table-td' }
            ],
            allRoleList: [],
            allEmployeeList: [],
            submitLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        id() {
            return this.$route?.query?.id;
        },
        // 贡献者角色列表（禁用已选择的贡献者角色）
        contributorRoleList() {
            return (
                this.allRoleList?.map((role) => ({
                    ...role,
                    disabled: role.disabled || role.disabledInContributors
                })) ?? []
            );
        },
        // 获得者角色列表（禁用已选择的获得者角色）
        beneficiaryRoleList() {
            return (
                this.allRoleList?.map((role) => ({
                    ...role,
                    disabled: role.disabled || role.disabledInBeneficiaries
                })) ?? []
            );
        },
        // 过滤掉软删除的贡献者
        visibleContributors() {
            return this.params.contributors.filter((item) => item.isDel !== 1);
        },
        // 过滤掉软删除的获得者
        visibleBeneficiaries() {
            return this.params.beneficiaries.filter((item) => item.isDel !== 1);
        }
    },
    mounted() {
        // 进入页面时滚动到顶部
        this.scrollToTop();
        // 获取角色
        this.getRoleList();
        // 获取员工
        this.getUserList();
        // 获取来源
        this.getResource();
        // 回显
        if (this.id) {
            this.getTipPool(this.id);
        }
    },
    methods: {
        scrollToTop() {
            // 兼容性处理，确保滚动到页面最顶部
            try {
                window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
            } catch (e) {
                // 一些旧浏览器不支持带 options 的 scrollTo
                window.scrollTo(0, 0);
            }
            // 兜底：同时重置 documentElement 与 body 的滚动条
            if (document && document.documentElement) document.documentElement.scrollTop = 0;
            if (document && document.body) document.body.scrollTop = 0;
        },
        handleContributorTypeChange(value, index) {
            // 当切换贡献者类型时，清空对方的值
            const contributor = this.params.contributors[index];
            if (value === 1) {
                // 切换到按角色，清空员工选择
                contributor.userId = [];
                contributor.contributorId = ''; // 确保清空角色ID
            } else if (value === 2) {
                // 切换到按员工，清空角色选择
                contributor.contributorId = '';
            }
        },
        handleEmployeeChange(value, index) {
            // 处理员工选择变化，防止取消已选中的禁用员工
            const contributor = this.params.contributors[index];
            const previousValue = contributor.userId || [];

            // 找出被移除的员工ID
            const removedIds = previousValue.filter((id) => !value.includes(id));

            // 检查被移除的员工是否为禁用状态
            const disabledRemovedIds = removedIds.filter((id) => {
                const employee = this.allEmployeeList.find((emp) => emp.accountId === id);
                return employee && employee.disabled;
            });

            // 如果有禁用的员工被移除，则不允许移除，保持原值
            if (disabledRemovedIds.length > 0) {
                this.$message.warning(this.$t('cannotRemoveDisabledEmployee') || '不能移除已禁用的员工');
                // 恢复原值
                this.$set(contributor, 'userId', previousValue);
                return;
            }

            // 更新值
            this.$set(contributor, 'userId', value);
        },
        handleChange(selectedValues, rowIndex) {
            // 确保该行有独立的资源列表
            if (!this.rowResourceLists[rowIndex]) {
                this.$set(this.rowResourceLists, rowIndex, this.deepClone(this.resourceList));
            }

            const currentRowResourceList = this.rowResourceLists[rowIndex];

            // 重置禁用状态
            this.resetDisabled(currentRowResourceList);
            if (!selectedValues || selectedValues.length === 0) return;

            // 取所有选中的值，并转换为父级ID进行冲突检测
            const selectedParentIds = selectedValues.map((arr) => {
                const lastValue = arr[arr.length - 1];
                // 如果是二级数据（拼接的ID），提取父级ID
                if (lastValue >= 10) {
                    return Math.floor(lastValue / 10);
                }
                // 如果是一级数据，直接返回
                return lastValue;
            });

            // 定义资源类型的互斥规则（基于父级ID）
            const conflictRules = {
                1: [3, 4], // 小费：与销售额、含税销售额冲突
                2: [3, 4], // 服务费：与销售额、含税销售额冲突
                3: [1, 2, 4], // 销售额：与其他所有类型冲突
                4: [1, 2, 3] // 含税销售额：与其他所有类型冲突
            };

            currentRowResourceList.forEach((parent) => {
                // 默认启用
                this.$set(parent, 'disabled', false);

                // 检查当前父级选项是否与已选择的选项冲突
                const isConflicted = selectedParentIds.some((selectedParentId) => {
                    const conflicts = conflictRules[selectedParentId] || [];
                    return conflicts.includes(parent.value);
                });

                if (isConflicted) {
                    this.$set(parent, 'disabled', true);
                }

                // 子项的禁用状态跟随父级
                if (parent.children) {
                    parent.children.forEach((child) => {
                        this.$set(child, 'disabled', parent.disabled);
                    });
                }
            });
        },

        handleVisibleChange(visible, rowIndex) {
            // 当下拉框显示时，设置禁用状态
            if (visible) {
                const contributor = this.params.contributors[rowIndex];
                if (contributor.sourceType && contributor.sourceType.length > 0) {
                    this.handleChange(contributor.sourceType, rowIndex);
                }
            }
        },

        resetDisabled(list) {
            list.forEach((item) => {
                this.$set(item, 'disabled', false);
                // 子级不处理，不禁用
                if (item.children) item.children.forEach((child) => this.$set(child, 'disabled', false));
            });
        },

        // 获取指定行的资源列表
        getResourceListForRow(rowIndex) {
            if (!this.rowResourceLists[rowIndex]) {
                this.$set(this.rowResourceLists, rowIndex, this.deepClone(this.resourceList));
            }
            return this.rowResourceLists[rowIndex];
        },

        // 深拷贝方法
        deepClone(obj) {
            if (obj === null || typeof obj !== 'object') return obj;
            if (obj instanceof Date) return new Date(obj.getTime());
            if (obj instanceof Array) return obj.map((item) => this.deepClone(item));
            if (typeof obj === 'object') {
                const clonedObj = {};
                for (const key in obj) {
                    if (obj.hasOwnProperty(key)) {
                        clonedObj[key] = this.deepClone(obj[key]);
                    }
                }
                return clonedObj;
            }
        },

        // 处理资源数据，将二级数据的 value 拼接一级和二级的 ID
        processResourceData(data) {
            return data.map((parentItem) => {
                const processedParent = { ...parentItem };

                if (parentItem.children && parentItem.children.length > 0) {
                    // 处理子项，将 value 拼接为 父级ID + 子级ID
                    processedParent.children = parentItem.children.map((childItem) => ({
                        ...childItem,
                        value: parseInt(`${parentItem.value}${childItem.value}`)
                    }));
                }

                return processedParent;
            });
        },

        // 保存时将拼接的 ID 还原为原始格式
        convertSourceTypeForSave(sourceType) {
            if (!sourceType || !Array.isArray(sourceType)) return sourceType;

            return sourceType.map((arr) => {
                if (!Array.isArray(arr) || arr.length === 0) return arr;

                const lastValue = arr[arr.length - 1];

                // 如果是二级数据（拼接的ID），需要还原
                if (lastValue >= 10) {
                    const parentId = Math.floor(lastValue / 10);
                    const childId = lastValue % 10;
                    return [parentId, childId];
                }

                // 如果是一级数据，直接返回
                return arr;
            });
        },

        // 显示时将原始格式转换为拼接的 ID 格式
        convertSourceTypeForDisplay(sourceType) {
            if (!sourceType || !Array.isArray(sourceType)) return sourceType;

            return sourceType.map((arr) => {
                if (!Array.isArray(arr) || arr.length === 0) return arr;

                // 如果是二级数据 [parentId, childId]，转换为拼接的ID
                if (arr.length === 2) {
                    const parentId = arr[0];
                    const childId = arr[1];
                    return [parentId, parseInt(`${parentId}${childId}`)];
                }

                // 如果是一级数据，直接返回
                return arr;
            });
        },

        close() {
            this.$router.replace({
                name: 'pay-set',
                params: {
                    tabIndex: 4
                }
            });
        },
        getRoleList() {
            get_role_list({
                merchantId: this.merchantDetail.merchantId,
                showOwner: 1
            }).then((data) => {
                this.allRoleList = data;
            });
        },
        getUserList() {
            get_user_list({
                merchantId: this.merchantDetail.merchantId,
                status: '0,1,3,4'
            }).then((data) => {
                this.allEmployeeList = [...data, { accountId: 'sys_online', nickName: 'Online' }, { accountId: 'sys_kiosk', nickName: 'Kiosk' }];
            });
        },
        addBtn() {
            const newIndex = this.params.contributors.length;
            this.params.contributors.push({ contributorType: 1, contributorId: '', userId: [], contributionRate: '', sourceType: [], isDel: 0 });
            // 为新行初始化独立的资源列表
            this.$set(this.rowResourceLists, newIndex, this.deepClone(this.resourceList));
            // 更新角色禁用状态
            this.updateRoleDisabledStatus();
        },
        addWinnerBtn() {
            this.params.beneficiaries.push({ roleId: '', distributionValue: '', isDel: 0 });
            // 更新角色禁用状态
            this.updateRoleDisabledStatus();
        },
        deleteBtn(index) {
            // 软删除：设置isDel为1
            this.$set(this.params.contributors[index], 'isDel', 1);
            // 更新角色禁用状态
            this.updateRoleDisabledStatus();
        },
        deleteWinnerBtn(index) {
            // 软删除：设置isDel为1
            this.$set(this.params.beneficiaries[index], 'isDel', 1);
            // 更新角色禁用状态
            this.updateRoleDisabledStatus();
        },
        saveBtn(isCheckTime) {
            this.$refs.form.validate().then((success) => {
                if (!success) return;

                // 校验分配比例总和是否为100（只计算未软删除的获得者）
                if (this.params.groupRules.distributionType == 1) {
                    const totalRatio = this.params.beneficiaries
                        .filter((item) => item.isDel !== 1)
                        .reduce((sum, item) => {
                            const ratio = parseFloat(item.distributionValue) || 0;
                            return sum + ratio;
                        }, 0);

                    if (Math.abs(totalRatio - 100) > 0.001) {
                        this.$message.error(this.$t('distributionRatioMustBe100'));
                        return;
                    }
                }

                this.submitLoading = true;

                let params = {
                    ...this.params,
                    merchantId: this.merchantDetail.merchantId,
                    isCheckTime,
                    // 处理下员工的值
                    contributors: this.params.contributors.map((it) => ({
                        ...it,
                        contributorId: it.contributorType == 2 ? it.userId.join(',') : it.contributorId,
                        sourceType: JSON.stringify(this.convertSourceTypeForSave(it.sourceType))
                    })),
                    // 塞一下distributionType，后端要
                    beneficiaries: this.params.beneficiaries.map((it) => ({
                        ...it,
                        distributionType: this.params.groupRules.distributionType
                    }))
                };

                const Joggle = this.id ? update_tip_pool({ ...params, id: this.id }) : create_tip_pool(params);
                Joggle.then((data) => {
                    this.submitLoading = false;
                    if (data === false) {
                        // 时间重叠啦 repeatTipPoolTimeTip
                        this.$confirm(this.$t('repeatTipPoolTimeTip'), this.$t('confirmRemind'), {
                            confirmButtonText: this.$t('confirmBtn'),
                            cancelButtonText: this.$t('cancel')
                        }).then(() => {
                            this.saveBtn(1);
                        });
                    } else {
                        this.$message.success();
                        this.close();
                    }
                }).catch(() => {
                    this.submitLoading = false;
                });
            });
        },
        getResource() {
            get_tip_pool_resource({ merchantId: this.merchantDetail.merchantId }).then((data) => {
                // 处理数据，将二级数据的 value 拼接一级和二级的 ID
                this.resourceList = this.processResourceData(data);
                // 为现有的贡献者行初始化独立的资源列表
                this.params.contributors.forEach((_, index) => {
                    this.$set(this.rowResourceLists, index, this.deepClone(this.resourceList));
                });
            });
        },
        radioChange() {
            this.params.beneficiaries = this.params.beneficiaries.map((it) => ({ ...it, distributionValue: '' }));
        },
        getTipPool(id) {
            get_tip_pool(id).then((data) => {
                this.params = {
                    ...data,
                    contributors: data.contributors.map((c) => ({
                        ...c,
                        sourceType: this.convertSourceTypeForDisplay(JSON.parse(c.sourceType)),
                        userId:
                            c.contributorType == 2
                                ? c.contributorId.split(',').map((it) => {
                                      // 如果是数字字符串，转换为数字；否则保持字符串（如Online、Kiosk）
                                      return isNaN(Number(it)) ? it : Number(it);
                                  })
                                : [],
                        contributorId: c.contributorType == 1 ? (isNaN(Number(c.contributorId)) ? '' : Number(c.contributorId)) : '',
                        isDel: c.isDel || 0 // 确保有isDel字段，默认为0
                    })),
                    beneficiaries: data.beneficiaries.map((b) => ({
                        ...b,
                        isDel: b.isDel || 0 // 确保有isDel字段，默认为0
                    }))
                };

                // 处理角色和员工列表中缺失的数据
                this.handleMissingData(data);
            });
        },

        handleMissingData(data) {
            // 处理贡献者中缺失的角色和员工数据
            data.contributors.forEach((contributor) => {
                if (contributor.contributorType === 1) {
                    // 按角色：检查角色ID是否在角色列表中
                    const roleId = Number(contributor.contributorId);
                    const roleExists = this.allRoleList.some((role) => role.roleId === roleId);
                    if (!roleExists && contributor.contributorName && contributor.contributorName.length > 0) {
                        // 添加缺失的角色数据，contributorName是数组，取第一个元素
                        this.allRoleList.push({
                            roleId: roleId,
                            name: contributor.contributorName[0],
                            disabled: true, // 设置为禁用状态
                            disabledInContributors: true,
                            disabledInBeneficiaries: false
                        });
                    }
                } else if (contributor.contributorType === 2) {
                    // 按员工：检查员工ID是否在员工列表中
                    const userIds = contributor.contributorId.split(',');
                    const contributorNames = contributor.contributorName || [];

                    userIds.forEach((userId, index) => {
                        const processedUserId = isNaN(Number(userId)) ? userId : Number(userId);
                        const employeeExists = this.allEmployeeList.some((emp) => emp.accountId === processedUserId);
                        if (!employeeExists && contributorNames[index]) {
                            // 添加缺失的员工数据
                            this.allEmployeeList.push({
                                accountId: processedUserId,
                                nickName: contributor.contributorName[index],
                                disabled: true // 设置为禁用状态
                            });
                        }
                    });
                }
            });

            // 处理获得者中缺失的角色数据
            data.beneficiaries.forEach((beneficiary) => {
                const roleId = beneficiary.roleId;
                const roleExists = this.allRoleList.some((role) => role.roleId === roleId);
                if (!roleExists && beneficiary.roleName) {
                    // 添加缺失的角色数据，roleName是字符串
                    this.allRoleList.push({
                        roleId: roleId,
                        name: beneficiary.roleName,
                        disabled: true, // 设置为禁用状态
                        disabledInContributors: false,
                        disabledInBeneficiaries: true
                    });
                }
            });

            // 更新现有角色的禁用状态
            this.updateRoleDisabledStatus();
        },

        updateRoleDisabledStatus() {
            // 获取贡献者中已选择的角色ID（只考虑未软删除的）
            const selectedContributorRoles = this.params.contributors.filter((c) => c.contributorType === 1 && c.isDel !== 1).map((c) => c.contributorId);

            // 获取获得者中已选择的角色ID（只考虑未软删除的）
            const selectedBeneficiaryRoles = this.params.beneficiaries.filter((b) => b.isDel !== 1).map((b) => b.roleId);

            // 更新角色列表的禁用状态
            this.allRoleList.forEach((role) => {
                // 检查该角色是否在贡献者或获得者中被选择
                const isSelectedInContributors = selectedContributorRoles.includes(role.roleId);
                const isSelectedInBeneficiaries = selectedBeneficiaryRoles.includes(role.roleId);

                // 为角色添加独立的禁用状态标记
                this.$set(role, 'disabledInContributors', isSelectedInContributors);
                this.$set(role, 'disabledInBeneficiaries', isSelectedInBeneficiaries);
            });
        },
        // 获取贡献者在原始数组中的索引
        getOriginalIndex(visibleIndex) {
            const visibleContributors = this.visibleContributors;
            const visibleItem = visibleContributors[visibleIndex];
            return this.params.contributors.findIndex((item) => item === visibleItem);
        },
        // 获取获得者在原始数组中的索引
        getOriginalBeneficiaryIndex(visibleIndex) {
            const visibleBeneficiaries = this.visibleBeneficiaries;
            const visibleItem = visibleBeneficiaries[visibleIndex];
            return this.params.beneficiaries.findIndex((item) => item === visibleItem);
        },
        handleDistributionTypeChange() {
            if (Array.isArray(this.params.beneficiaries)) {
                this.params.beneficiaries = this.params.beneficiaries.map((it) => ({
                    ...it,
                    distributionValue: ''
                }));
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.select-box {
    ::v-deep .el-tag--info {
        background-color: #7367f0 !important;
        border-color: #7367f0 !important;
    }
}
.title {
    font-weight: bold;
    font-size: 24px;
    line-height: 24px;
    color: #333333;
}
.text-danger {
    position: absolute;
}
@media screen and (max-width: 576px) {
    .title {
        font-size: 16px;
    }
}
</style>
