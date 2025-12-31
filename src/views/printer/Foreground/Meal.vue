<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :contraction="contraction">
                    <template slot="content">
                        <span>{{ $t('mealInformation') }}</span>
                        <b-button variant="flat-primary" class="ml-20 p-0" @click.stop="openStyleModalFun">{{ $t('styleSettings') }}</b-button>
                    </template>
                </CollapseHeader>
            </template>
            <b-row class="p-0 bg-FAFAFA mx-0 mt-20">
                <b-col cols="12" class="p-20 mx-0">
                    <b-form-checkbox v-model="isCheckAll" :indeterminate="indeterminate" @change="checkAllChange">{{ $t('mealInformation') }}</b-form-checkbox>
                    <div class="d-flex flex-wrap mb-40">
                        <b-form-checkbox class="ml-40 mt-20" v-for="(item, index) in mealOptions" v-model="mealChecked" :value="item.value" :key="index">{{ item.label }}</b-form-checkbox>
                    </div>
                </b-col>
            </b-row>
        </AppCollapseItem>
        <!-- 设置数量显示样式 -->
        <QuantityStyleModal ref="QuantityStyleModal" />
    </AppCollapse>
</template>

<script>
import CollapseHeader from '../components/CollapseHeader';
import { mapState } from 'vuex';
import i18n from '@/libs/i18n';
import QuantityStyleModal from './QuantityStyleModal.vue';
export default {
    components: {
        CollapseHeader,
        QuantityStyleModal
    },
    data() {
        this.mealOptions = [
            { label: i18n.t('mealsNumber'), value: 'quantity' },
            { label: i18n.t('mealName'), value: 'mealName' },
            { label: i18n.t('mealTotalPrice'), value: 'mealPrice' },
            //单品折扣
            { label: i18n.t('itemDiscount'), value: 'itemDiscount' },
            { label: i18n.t('itemNotes'), value: 'note' },
            { label: i18n.t('divingLine'), value: 'partingLine' },
            //餐具
            { label: i18n.t('cutlery'), value: 'cutlery' },
            { label: i18n.t('orderNotes'), value: 'orderNote' }
        ];
        this.defaultMeal = this.mealOptions.map((item) => item.value);
        return {
            contraction: true,
            defaultVisible: true,
            mealChecked: []
        };
    },
    computed: {
        ...mapState('printer', ['schemeDetail', 'submitParams']),
        isCheckAll: {
            get() {
                const { mealChecked, mealOptions } = this;
                return mealChecked.length === mealOptions.length;
            },
            set(val) {
                if (val) {
                    this.mealChecked = this.mealOptions.map((item) => item.value);
                }
            }
        },
        indeterminate() {
            const { mealChecked, mealOptions } = this;
            return Boolean(mealChecked.length && mealChecked.length < mealOptions.length);
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                if (!newVal.ticketConfig) {
                    //没有数据时使用默认值
                    if (newVal.type === 1) {
                        this.mealChecked = [...this.defaultMeal];
                    } else if (newVal.type === 2) {
                        this.mealChecked = ['quantity', 'mealName', 'note', 'orderNote'];
                    }
                    return;
                }
                Object.assign(this.$data, this.$options.data());
                const { ticketConfig } = newVal;
                this.defaultMeal.map((val) => {
                    if (ticketConfig.meal[val]) {
                        if (!this.mealChecked.includes(val)) {
                            this.mealChecked.push(val);
                        }
                    } else {
                        this.mealChecked = this.mealChecked.filter((key) => key !== val);
                    }
                });
                //数据回填
                if (!ticketConfig.note.orderNote) {
                    this.mealChecked = this.mealChecked.filter((val) => val !== 'orderNote');
                } else {
                    //是否有orderNote
                    if (!this.mealChecked?.includes('orderNote')) {
                        this.mealChecked.push('orderNote');
                    }
                }
                //餐具
                if (ticketConfig.cutlery?.showPart) {
                    this.mealChecked.push('cutlery');
                }
                if (!this.mealChecked.length) {
                    this.defaultVisible = false;
                    this.contraction = false;
                }
            },
            immediate: true
        },
        mealChecked(newVal) {
            let obj = {};
            this.defaultMeal.map((key) => {
                if (key !== 'cutlery') {
                    obj[key] = newVal.includes(key);
                }
            });
            this.$bus.$emit('updateTicketConfig', 'meal', {
                showPart: newVal.length !== 0,
                ...obj
            });
            this.$bus.$emit('updateTicketConfig', 'cutlery', {
                showPart: newVal.includes('cutlery')
            });
            this.$bus.$emit('updateTicketConfig', 'note', {
                orderNote: newVal.includes('orderNote')
            });
        }
    },
    methods: {
        visibleChange(val) {
            this.contraction = val;
        },
        checkAllChange(val) {
            if (!val) {
                this.mealChecked = [];
            }
        },
        openStyleModalFun() {
            this.$refs.QuantityStyleModal.visible = true;
        }
    }
};
</script>

<style lang="scss" scoped>
.titleWrp {
    height: 64px;
    border-bottom: 1px solid #e6e6e6;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.contraction {
    transform: rotate(-90deg);
}
</style>
