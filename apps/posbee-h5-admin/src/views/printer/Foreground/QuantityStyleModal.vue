<template>
    <Modal v-model="visible" :title="$t('quantityDisplayStyle')" size="lg" :confirmText="$t('sure')" :cancelText="$t('cancel')" @confirm="submitFun" @cancel="visible = false">
        <div class="version-tip py-12">{{ $t('stationVersionLimit') }}</div>
        <b-row class="py-24">
            <b-col lg="6" md="6" sm="12">
                <div class="font-medium-1 font-weight-bold">{{ $t('dishQuantityStyle') }}：</div>
                <b-form-radio-group v-model="mealQuantityStyle">
                    <b-form-radio class="d-block mt-12" :value="1">{{ $t('mealQty') }} {{ $t('mealItem') }}</b-form-radio>
                    <b-form-radio class="d-block mt-12" :value="2">{{ $t('mealQty') }} X {{ $t('mealItem') }}</b-form-radio>
                    <b-form-radio class="d-block mt-12" :value="3">{{ $t('mealQty') }} * {{ $t('mealItem') }}</b-form-radio>
                </b-form-radio-group>
                <!-- 多语言时是否分别显示数量-->
                <div class="mt-20 d-flex align-items-center">
                    <span class="font-small-4 mr-12">{{ $t('showMealQuantityByLanguage') }}</span>
                    <b-form-checkbox v-model="showMealQuantityByLanguage" name="check-button" switch inline></b-form-checkbox>
                </div>
                <hr class="my-24" />
                <div class="font-medium-1 font-weight-bold">{{ $t('modifierQuantityStyle') }}：</div>
                <b-form-radio-group v-model="modifierQuantityStyle">
                    <div class="d-flex align-items-center mt-12">
                        <!--数量 Modifier-->
                        <b-form-radio class="d-block" :value="1">+{{ $t('mealQty') }} Modifier</b-form-radio>
                        <p-select v-model="showModifierQuantity" class="ml-12">
                            <!--始终显示数量-->
                            <p-option :label="$t('alwaysShowQuantity')" :value="1"></p-option>
                            <!--数量为1时不显示-->
                            <p-option :label="$t('hideWhenQuantityIsOne')" :value="0"></p-option>
                        </p-select>
                    </div>
                    <b-form-radio class="d-block mt-12" :value="2">{{ $t('mealQty') }} * {{ $t('mealItem') }}</b-form-radio>
                    <b-form-radio class="d-block mt-16" :value="3">{{ $t('mealQty') }} X Modifier</b-form-radio>
                    <b-form-radio class="d-block mt-16" :value="4">+{{ $t('mealQty') }} X Modifier</b-form-radio>
                </b-form-radio-group>
            </b-col>
            <!--小票样式-->
            <b-col lg="6" md="6" sm="12">
                <div class="border px-20 py-24 bg-white box-shadow-1">
                    <div class="d-flex justify-content-between">
                        <span class="font-weight-bold font-medium-3">#1</span>
                        <span class="font-weight-bold font-medium-3">DINE IN</span>
                    </div>
                    <div class="d-flex justify-content-between mt-8">
                        <span>12/8/2022 7:58:11 AM</span>
                        <span>Server: Owner</span>
                    </div>
                    <div class="dashed-line my-12"></div>
                    <div class="d-flex font-weight-bold font-medium-3">
                        <div>1</div>
                        <div class="text-center mx-8">{{ quantityStyleText }}</div>
                        <div>14.CHICKEN LO MEIN</div>
                    </div>
                    <div class="d-flex font-weight-bold font-medium-3" v-if="showMealQuantityByLanguage">
                        <div>1</div>
                        <div class="text-center mx-8">{{ quantityStyleText }}</div>
                        <div>14.鸡肉拌面</div>
                    </div>
                    <div class="d-flex font-weight-bold font-medium-3 mt-12">
                        <div>1</div>
                        <div class="text-center mx-8">{{ quantityStyleText }}</div>
                        <div>14.CHICKEN LO MEIN</div>
                    </div>
                    <div class="d-flex font-weight-bold font-medium-3" v-if="showMealQuantityByLanguage">
                        <div>1</div>
                        <div class="text-center mx-8">{{ quantityStyleText }}</div>
                        <div>14.鸡肉拌面</div>
                    </div>
                    <div class="d-flex font-weight-bold font-medium-3 mt-12">
                        <div>1</div>
                        <div class="text-center mx-8">{{ quantityStyleText }}</div>
                        <div>S2.ORANGE GHINKEN</div>
                    </div>
                    <div class="d-flex font-weight-bold font-medium-3" v-if="showMealQuantityByLanguage">
                        <div>1</div>
                        <div class="text-center mx-8">{{ quantityStyleText }}</div>
                        <div>S2.橙子鸡</div>
                    </div>
                    <div class="d-flex">
                        <div style="width: 20px"></div>
                        <div class="mx-8"></div>
                        <div class="font-weight-normal font-small-4">
                            <div class="mt-8">{{ setModifierText(1, 'Modifier') }}</div>
                            <div class="mt-8">{{ setModifierText(1, 'milk') }}</div>
                            <div class="mt-8">{{ setModifierText(2, 'coffee jelly') }}</div>
                        </div>
                    </div>
                    <div class="dine-in">Dine In</div>
                    <div class="text-center mt-12">PEPRINTED: {{ Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'MM/DD/YYYY hh:mm A' }) }}</div>
                </div>
                <div class="text-center mt-12 color999">{{ $t('receiptDisplayExample') }}</div>
            </b-col>
        </b-row>
    </Modal>
</template>
<script>
import { mapState } from 'vuex';

export default {
    data() {
        return {
            visible: false,
            //餐品数量样式
            mealQuantityStyle: 1,
            //modifier数量样式
            modifierQuantityStyle: 1,
            //多语言时是否分别显示数量
            showMealQuantityByLanguage: false,
            //数量为1时不显示
            showModifierQuantity: 1
        };
    },
    computed: {
        ...mapState('printer', ['schemeDetail', 'submitParams']),
        quantityStyleText() {
            const styleMap = {
                1: '',
                2: 'X',
                3: '*'
            };
            return styleMap[this.mealQuantityStyle] || '';
        }
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                return;
            }
            //回填数据
            const meal = this.submitParams?.ticketConfig?.meal;
            if (meal) {
                this.mealQuantityStyle = meal.mealQuantityStyle;
                this.modifierQuantityStyle = meal.modifierQuantityStyle;
                this.showMealQuantityByLanguage = meal.showMealQuantityByLanguage;
                this.showModifierQuantity = meal.showModifierQuantity;
            }
        }
    },
    methods: {
        submitFun() {
            this.$bus.$emit('updateTicketConfig', 'meal', {
                mealQuantityStyle: this.mealQuantityStyle,
                modifierQuantityStyle: this.modifierQuantityStyle,
                showMealQuantityByLanguage: this.showMealQuantityByLanguage,
                showModifierQuantity: this.showModifierQuantity
            });
            this.visible = false;
        },
        setModifierText(quantity, text) {
            if (this.modifierQuantityStyle === 1) {
                return this.showModifierQuantity === 1 ? `+${quantity} ${text}` : `+ ${text}`;
            } else if (this.modifierQuantityStyle === 2) {
                return `${quantity} * ${text}`;
            } else if (this.modifierQuantityStyle === 3) {
                return `${quantity} x ${text}`;
            } else if (this.modifierQuantityStyle === 4) {
                return `+${quantity} x ${text}`;
            }
        }
    }
};
</script>

<style scoped lang="scss">
.version-tip {
    background-color: #ecf3fd;
    display: flex;
    align-items: center;
    justify-content: center;
}
.dashed-line {
    width: 100%;
    height: 2px;
    background-image: linear-gradient(to right, #999 0, #999 50%, transparent 50%, transparent 100%);
    background-size: 8px 2px;
    background-repeat: repeat-x;
}
.dine-in {
    background-color: #000000;
    color: #ffffff;
    padding: 8px 0;
    font-weight: bolder;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    margin-top: 24px;
}
</style>
