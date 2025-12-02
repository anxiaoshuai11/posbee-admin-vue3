<template>
    <div class="milk-tea" v-loading="loading">
        <div class="d-flex align-items-center" @click="goBack">
            <svg width="30" height="30" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <h2 class="title mr-20">{{ $t('smartBubbleTeaMachineMimap') }}</h2>
        </div>
        <div class="default-card mt-1">
            <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" :disabled="disabledArray"></Tab>
        </div>

        <BaseSetting ref="baseSetting" v-show="activeIndex === 0" :defaultValue="data" :status-info="statusInfo" @freahData="getBaseSetting" class="mt-10"></BaseSetting>
        <ConnectMeal ref="connectMeal" v-show="activeIndex === 1" :defaultValue="data" @freahData="getBaseSetting" class="mt-10"></ConnectMeal>
    </div>
</template>

<script>
import BaseSetting from './BaseSetting.vue';
import ConnectMeal from './ConnectMeal.vue';
import { get_milk_tea_setting_status } from '@/api/modules/bubble';
import { mapState } from 'vuex';
export default {
    name: 'MilkTeaSetting',
    components: {
        BaseSetting,
        ConnectMeal
    },
    data() {
        return {
            data: {},
            statusInfo: null,
            tabArr: [{ text: this.$t('baseConfigure') }, { text: this.$t('relatedItems') }],
            activeIndex: 0,
            loading: false,
            suppressTabWatch: false
        };
    },
    beforeRouteLeave(to, from, next) {
        if (this.activeIndex === 1) {
            next();
            return;
        }
        const blockLeavingBase = this.shouldBlockLeavingBase();
        if (blockLeavingBase) {
            this.promptPendingCodes(
                () => {
                    this.checkConnectMealBeforeLeave(next);
                },
                () => next(false)
            );
            return;
        }
        this.checkConnectMealBeforeLeave(next);
    },
    created() {
        this.getBaseSetting();
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        disabledArray() {
            return this.data.isOpen == 0 || this.data.machineType != 2 ? [1] : [];
        }
    },
    watch: {
        activeIndex(newVal, oldVal) {
            if (oldVal === undefined) return;
            if (this.suppressTabWatch) {
                this.suppressTabWatch = false;
                return;
            }
            // 切换到 ConnectMeal tab 时不需要做校验
            if (oldVal === 0 && newVal === 1) {
                return;
            }
            if (oldVal === 0 && newVal !== 0 && this.shouldBlockLeavingBase()) {
                this.promptPendingCodes(
                    () => {
                        // user confirmed leave, nothing to do
                    },
                    () => {
                        this.suppressTabWatch = true;
                        this.activeIndex = oldVal;
                    }
                );
            }
        }
    },
    methods: {
        getBaseSetting() {
            this.loading = true;
            const params = {
                merchantId: this.merchantDetail.merchantId
            };
            get_milk_tea_setting_status(params)
                .then((res) => {
                    // 从 res.data 中获取配置数据
                    this.data = res || {};
                    this.statusInfo = {
                        machineType: res?.machineType ?? null,
                        isOpen: res?.isOpen ?? 0
                    };
                })
                .catch(() => {})
                .finally(() => {
                    this.loading = false;
                });
        },
        goBack() {
            this.$router.push('/milk-tea');
        },
        checkConnectMealBeforeLeave(next) {
            const connectMeal = this.$refs.connectMeal;
            if (!connectMeal) {
                next();
                return;
            }
            if (connectMeal.mealList.filter((tar) => tar.drinkRecipeNumber).length == connectMeal.mealList.length) {
                next();
            } else {
                this.$confirm(this.$t('levelTip'), this.$t('confirmRemind'), {
                    confirmButtonText: this.$t('confirmBtn'),
                    cancelButtonText: this.$t('cancel')
                })
                    .then(() => {
                        next();
                    })
                    .catch(() => {
                        next(false);
                    });
            }
        },
        shouldBlockLeavingBase() {
            return this.$refs.baseSetting?.hasPendingCodes?.();
        },
        promptPendingCodes(onConfirm, onCancel) {
            this.$confirm(this.$t('milkTea.codeEditIncompleteConfirm'), this.$t('confirmRemind'), {
                confirmButtonText: this.$t('confirmBtn'),
                cancelButtonText: this.$t('cancel')
            })
                .then(() => {
                    onConfirm && onConfirm();
                })
                .catch(() => {
                    onCancel && onCancel();
                });
        }
    }
};
</script>

<style lang="scss" scoped>
.title {
    font-weight: bold;
    font-size: 24px;
}

.mt-10 {
    margin-top: 5px;
}
</style>
