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
            <b-row class="p-0 bg-FAFAFA mx-0 mt-20">
                <b-col cols="12" class="p-20 mx-0">
                    <b-form-checkbox v-model="isCheckAll" :indeterminate="indeterminate" @change="checkAllChange">{{ $t('mealInformation') }}</b-form-checkbox>
                    <div class="d-flex flex-wrap mb-20">
                        <b-form-checkbox
                            class="ml-40 mt-20"
                            v-for="(item, index) in mealOptions"
                            v-model="mealChecked"
                            :disabled="!mealChecked.includes('partingLine') && item.value === 'separatorNumber'"
                            :value="item.value"
                            :key="index"
                            @change="(val) => mealCheckedChange(val, item)"
                        >
                            {{ item.label }}
                        </b-form-checkbox>
                    </div>
                </b-col>
            </b-row>
            <b-row class="bg-FAFAFA mx-0 pb-20">
                <b-col lg="6" md="12" sm="12" class="d-flex align-items-center">
                    <div class="ws-noWrp mr-10">{{ $t('specialDemand') }}</div>
                    <v-select class="w-100 bg-ffffff" v-model="specialRequirements" label="label" :options="specialRequirementsOptions" :placeholder="$t('selectPlease')" :clearable="false" />
                </b-col>
                <b-col lg="6" md="12" sm="12" class="d-flex align-items-center">
                    <div class="ws-noWrp mr-10">{{ $t('modifierStyles') }}</div>
                    <v-select class="w-100 bg-ffffff" v-model="modifierStyles" label="label" :options="modifierStylesOptions" :placeholder="$t('selectPlease')" :clearable="false" />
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
import QuantityStyleModal from './QuantityStyleModal.vue';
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
            //Modifier单价
            { label: this.$t('modifierPrice'), value: 'modifierPrice' },
            //单品折扣
            { label: this.$t('itemDiscount'), value: 'itemDiscount' },
            { label: this.$t('itemNotes'), value: 'note' },
            { label: this.$t('divingLine'), value: 'partingLine' },
            //菜品序号
            { label: this.$t('separatorNumber'), value: 'separatorNumber' },
            { label: this.$t('orderNotes'), value: 'orderNote' },
            //数量合计
            { label: this.$t('totalItems'), value: 'totalItems' }
        ];
        this.defaultMeal = this.mealOptions.map((item) => item.value);
        this.specialRequirementsOptions = [
            { label: this.$t('defaul'), value: 0 },
            { label: this.$t('displayHierarchy'), value: 1 }
        ];
        this.modifierStylesOptions = [
            { label: this.$t('defaul'), value: 0 },
            { label: this.$t('pattern_1'), value: 1 }
        ];
        return {
            contraction: true,
            defaultVisible: true,
            mealChecked: [],
            //特殊要求
            specialRequirements: this.specialRequirementsOptions[0],
            modifierStyles: this.modifierStylesOptions[0]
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
                //餐品中数据合计数据回填
                if (ticketConfig.totalItems?.showPart && !this.mealChecked.includes('totalItems')) {
                    this.mealChecked.push('totalItems');
                }
                //特殊要求
                if (ticketConfig.meal?.hasOwnProperty('specialRequirements')) {
                    this.specialRequirements = this.specialRequirementsOptions?.find((item) => item.value === ticketConfig.meal.specialRequirements);
                }
                if (ticketConfig.meal?.hasOwnProperty('modifierStyles')) {
                    this.modifierStyles = this.modifierStylesOptions?.find((item) => item.value === ticketConfig.meal?.modifierStyles);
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
                obj[key] = newVal.includes(key);
            });
            this.$bus.$emit('updateTicketConfig', 'meal', {
                showPart: newVal.length !== 0,
                ...obj
            });
            this.$bus.$emit('updateTicketConfig', 'note', {
                orderNote: newVal.includes('orderNote')
            });
            //数量合计
            this.$bus.$emit('updateTicketConfig', 'totalItems', {
                showPart: newVal.includes('totalItems')
            });
        },
        specialRequirements(newVal) {
            this.$bus.$emit('updateTicketConfig', 'meal', {
                specialRequirements: newVal.value
            });
        },
        modifierStyles(newVal) {
            this.$bus.$emit('updateTicketConfig', 'meal', {
                modifierStyles: newVal.value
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
        mealCheckedChange(val, obj) {
            //勾选了分割线, 菜品需要也要勾选上
            if (obj.value === 'partingLine') {
                if (val.includes('partingLine')) {
                    this.mealChecked.push('separatorNumber');
                } else {
                    //取消勾选
                    this.mealChecked = val.filter((key) => key !== 'separatorNumber');
                }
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
