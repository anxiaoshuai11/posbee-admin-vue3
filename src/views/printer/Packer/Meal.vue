<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :contraction="contraction">
                    <template slot="content">
                        <span>{{ $t('mealInformation') }}</span>
                        <b-button variant="flat-primary" class="ml-20 p-0" @click.stop="openStyleModalFun">设置样式</b-button>
                    </template>
                </CollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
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
import QuantityStyleModal from '@/views/printer/Foreground/QuantityStyleModal.vue';
export default {
    components: {
        QuantityStyleModal,
        CollapseHeader
    },
    data() {
        this.mealOptions = [
            { label: this.$t('mealsNumber'), value: 'quantity' },
            { label: this.$t('mealName'), value: 'mealName' },
            { label: this.$t('mealTotalPrice'), value: 'mealPrice' },
            //Modifier单价（20251222产品要求暂时隐藏掉）
            // { label: this.$t('modifierPrice'), value: 'modifierPrice' },
            //单品折扣
            { label: this.$t('itemDiscount'), value: 'itemDiscount' },
            { label: this.$t('itemNotes'), value: 'note' },
            { label: this.$t('divingLine'), value: 'partingLine' },
            { label: this.$t('orderNotes'), value: 'orderNote' },
            //数量合计
            { label: this.$t('totalItems'), value: 'totalItems' },
            //餐具
            { label: this.$t('cutlery'), value: 'cutlery' }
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
                return this.mealChecked.length === this.mealOptions.length;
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
                const { ticketConfig } = newVal;
                this.contraction = true;
                this.defaultVisible = true;
                this.mealChecked = [];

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
                if (ticketConfig.totalItems?.showPart) {
                    this.mealChecked.push('totalItems');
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
                //meal中不需要totalItems
                if (!['totalItems', 'cutlery'].includes(key)) {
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
            this.$bus.$emit('updateTicketConfig', 'totalItems', {
                showPart: newVal.includes('totalItems')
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
