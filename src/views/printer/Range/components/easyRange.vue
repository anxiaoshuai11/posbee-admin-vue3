<template>
    <div class="easy-range">
        <div class="header-box">
            <b-tabs v-model="tabIndex" @input="onTabChange">
                <b-tab style="font-weight: bold" :title="$t('meal')"></b-tab>
                <b-tab :title="$t('modifier')" :title-item-class="!hasModifier ? 'd-none' : ''"></b-tab>
            </b-tabs>
            <div class="d-flex align-items-center" style="margin-bottom: 7px">
                <b-form-input v-model.lazy="inputValue" class="search" :placeholder="tabIndex ? $t('flavorAdditionOptions') : $t('mealName')" @keyup.enter.native="searchIt" />
                <modalSelect class="ml-20" />
            </div>
        </div>
        <div class="content-box">
            <easyRangeMeal ref="easyRangeMeal" @load="getLoad" v-show="tabIndex == 0" />
            <easyRangeModifier ref="easyRangeModifier" @load="getLoad" v-show="tabIndex == 1" />
        </div>
        <div class="footer-box" v-if="currentScheme.id">
            <b-button variant="outline-primary" @click="reset">{{ $t('reset') }}</b-button>
            <SubmitButton class="ml-20" :text="$t('save')" @click="submitFun" />
        </div>
    </div>
</template>
<script>
import easyRangeMeal from './easyRange-meal.vue';
import easyRangeModifier from './easyRange-modifier.vue';
import modalSelect from './modalSelect.vue';
import { save_simple_meal_printer_range, save_simple_modifier_printer_range, get_meal_printer_status, get_modifier_printer_status } from '@/api/modules/printer.js';
import { mapState } from 'vuex';
export default {
    computed: {
        ...mapState('printer', ['currentScheme']),
        ...mapState('user', ['userInfo']),
        hasModifier() {
            return this.currentScheme.type == 2 || !this.currentScheme.type;
        }
    },
    components: {
        easyRangeMeal,
        easyRangeModifier,
        modalSelect
    },
    data() {
        return {
            tabIndex: 0,
            inputValue: '',
            overLoad: {
                meal: true,
                modifer: true
            }
        };
    },
    methods: {
        searchIt() {
            this.$store.commit('printer/SET_KEYWORD', this.inputValue);
            if (this.tabIndex == 1) {
                this.$refs.easyRangeModifier.searchIt();
            } else {
                this.$refs.easyRangeMeal.searchIt();
            }
        },
        reset() {
            this.inputValue = '';
            this.$store.commit('printer/SET_KEYWORD', this.inputValue);
            // 默认为0的话就给他调用下
            this.tabIndex != 0 ? '' : this.$refs.easyRangeMeal.reset();
            // 置为0会触发tab切换
            this.tabIndex = 0;
            // 是否有modifier模块
            this.hasModifier ? this.$refs.easyRangeModifier.reset() : '';
        },
        submitFun() {
            this.$emit('load', true);
            const buffer = this.$refs.easyRangeMeal.submitFun();
            save_simple_meal_printer_range(buffer)
                .then(() => {
                    this.getMealStatus();
                })
                .catch(() => {
                    this.$emit('load', false);
                });
        },
        saveModifierRange() {
            const buffer = this.$refs.easyRangeModifier.submitFun();
            save_simple_modifier_printer_range(buffer)
                .then(() => {
                    this.getResult(() => {
                        this.$store.commit('printer/SET_OPERATE', false);
                        this.$store
                            .dispatch('printer/getPrinterSchemeList')
                            .finally(() => {
                                this.$message.success('successful');
                                this.reset();
                            })
                            .catch(() => {
                                this.$emit('load', false);
                            });
                    });
                })
                .catch(() => {
                    this.$emit('load', false);
                });
        },
        getMealStatus() {
            get_meal_printer_status(this.userInfo.merchantId)
                .then((data) => {
                    if (data) {
                        // 是否有口味加料tab 有再保存口味加料的
                        if (this.hasModifier) {
                            this.saveModifierRange();
                        } else {
                            // 没有直接走成功逻辑
                            this.$store.commit('printer/SET_OPERATE', false);
                            this.$store
                                .dispatch('printer/getPrinterSchemeList')
                                .finally(() => {
                                    this.$message.success('successful');
                                    this.reset();
                                })
                                .catch(() => {
                                    this.$emit('load', false);
                                });
                        }
                    } else {
                        this.getMealStatus();
                    }
                })
                .catch(() => {
                    this.$emit('load', false);
                });
        },
        // 获取状态
        getResult(Function) {
            get_modifier_printer_status(this.userInfo.merchantId)
                .then((data) => {
                    if (data) {
                        Function();
                    } else {
                        this.getResult(Function);
                    }
                })
                .catch(() => {
                    this.$emit('load', false);
                });
        },
        onTabChange(type) {
            this.inputValue = '';
            this.$store.commit('printer/SET_KEYWORD', this.inputValue);
            // 只重置搜索 不影响
            if (type == 1) {
                this.$refs.easyRangeModifier.getList('search');
            } else {
                this.$refs.easyRangeMeal.getList('search');
            }
        },
        getLoad(val, type) {
            // meal和modifier同时请求的情况下 根据情况是否出现加载界面
            if (type == 'resetMeal') {
                this.overLoad.meal = val;
            } else if (type == 'resetModifier') {
                this.overLoad.modifer = val;
            }
            if (type) {
                //  是否有modifier 没有那就只要判断餐品的
                this.$emit('load', this.hasModifier ? !(!this.overLoad.meal && !this.overLoad.modifer) : !!this.overLoad.meal);
            } else {
                this.$emit('load', val);
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.easy-range {
    ::v-deep .nav-tabs {
        margin-bottom: 2px;
    }
    ::v-deep .nav-tabs .nav-link {
        font-weight: bold;
    }
    .header-box {
        height: 50px;
        background-color: #fff;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        padding: 0 20px;
        border-bottom: 1px solid #ededed;
        .title {
            font-size: 18px;
            font-weight: bold;
        }
        .search {
            width: 200px;
        }
    }
    .footer-box {
        height: 70px;
        padding: 0 20px;
        box-sizing: border-box;
        background-color: #fff;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        box-shadow: 0 5px 25px rgba(34, 41, 47, 0.1);
    }
}
</style>
