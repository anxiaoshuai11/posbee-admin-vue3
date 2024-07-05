<!-- 口味加料 -->
<template>
    <div class="default-card mt-12 py-40" id="SpecificationPrice">
        <div class="color333 font-weight-bolder font-medium-4 px-40">
            {{ $t('specificationAndPrice') }}
        </div>
        <b-row class="mx-0" style="padding-left: 26px">
            <b-col lg="12" md="12" sm="12">
                <b-table
                    ref="dragTable"
                    class="w-100 mt-20 mb-0"
                    :items="sizeList"
                    responsive="lg"
                    :borderless="true"
                    :fields="priceColumns"
                    show-empty
                    primary-key="id"
                    :empty-text="$t('tableNoData')"
                >
                    <template v-slot:head(name)="data">
                        <span class="star">{{ data.label }}</span>
                    </template>
                    <template #cell(name)="{ item }">
                        <b-form-input maxlength="50" v-model="item.name" :placeholder="$t('sizePlaceholder')" disabled />
                    </template>
                    <template v-slot:head(priceLh)="data">
                        <span class="star">{{ data.label }}</span>
                    </template>
                    <template #cell(priceLh)="{ item }">
                        <validation-provider #default="{ errors, invalid }" :name="$t('cost') + index" rules="required">
                            <b-input-group prepend="$" append="" class="input-group-merge">
                                <b-form-input
                                    type="number"
                                    @input="handleInput(item, 'priceLh')"
                                    v-model="item.priceLh"
                                    :placeholder="$t('enterPrice')"
                                    @mousewheel.native.prevent
                                    @DOMMouseScroll.native.prevent
                                ></b-form-input>
                            </b-input-group>
                            <span v-if="invalid && errors[0]" class="text-danger">{{ langReplace($t('cannotEmpty'), $t('cost')) }}</span>
                        </validation-provider>
                    </template>

                    <template #cell(repertoryTypeLhObj)="{ item }">
                        <v-select v-model="item.repertoryTypeLhObj" class="w-lg-200 w-md-200 w-98" :options="repertoryOptions" :clearable="false" />
                    </template>
                    <template #cell(repertoryNumLh)="{ item }">
                        <b-form-input
                            v-if="isLimitInventory(item.repertoryTypeLhObj)"
                            type="number"
                            @keydown="(event) => keyDownFun2(event)"
                            v-model="item.repertoryNumLh"
                            :placeholder="$t('quantityInStock')"
                            @mousewheel.native.prevent
                            @DOMMouseScroll.native.prevent
                        />
                    </template>
                </b-table>
            </b-col>
        </b-row>
    </div>
</template>

<script>
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';
import { positiveIntegerFractionalPart, positiveInteger, validatorNum } from '@/utils/validators';
import { sortTable } from '@/mixins/sortTable';
import draggable from 'vuedraggable';

export default {
    components: {
        draggable
    },
    props: {
        initData: {
            type: Object,
            default: () => {}
        }
    },
    mixins: [sortTable],
    data() {
        this.options = [
            { text: i18n.t('singlePrice'), value: 1 },
            { text: i18n.t('variantsPrice'), value: 2 },
            { text: i18n.t('timePrice'), value: 3 }
        ];
        this.priceColumns = [
            //选项标题
            { key: 'name', label: i18n.t('mealStrate'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
            { key: 'priceLh', label: i18n.t('cost'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
            { key: 'repertoryTypeLhObj', label: i18n.t('inventory'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
            { key: 'repertoryNumLh', label: '', thClass: 'custom-table-thead', tdClass: 'custom-table-td' }
        ];
        return {
            //库存选项
            repertoryOptions: [
                { label: i18n.t('haveAndNolimit'), value: 1 },
                { label: i18n.t('haveAndLimit'), value: 2 },
                { label: i18n.t('outOfStock'), value: 3 }
            ],
            //规格数组
            sizeList: [{ name: 'Small', priceLh: '', repertoryTypeLhObj: { label: i18n.t('haveAndNolimit'), value: 1 } }]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
        //提交的表单信息
    },
    created() {
        this.$nextTick(() => {
            this.initSort(this.$refs.dragTable);
        });
    },
    watch: {
        initData: {
            handler(newVal) {
                const { mealSpecificationLhList } = newVal;
                const list = mealSpecificationLhList.map((item) => {
                    //选中的LUNCH HOUR库存
                    item.repertoryTypeLhObj = this.repertoryOptions.find((obj) => obj.value === item.repertoryTypeLh);
                    item.priceLh = item.priceLh / 100;
                    return item;
                });
                this.sizeList = JSON.parse(JSON.stringify(list));
            }
        },
        sizeList: {
            handler(newVal) {
                newVal.forEach((item) => {
                    // 检查每个元素的 repertoryTypeLhObj 是否存在，并更新 repertoryTypeLh
                    if (item.repertoryTypeLhObj && item.repertoryTypeLhObj.value) {
                        item.repertoryTypeLh = item.repertoryTypeLhObj.value;
                    }
                });
            },
            deep: true
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        handleInput(item, key) {
            validatorNum(item, key);
        },
        keyDownFun(event, val) {
            positiveIntegerFractionalPart(event, val);
        },
        keyDownFun2(event) {
            positiveInteger(event);
        },
        //判断是否限库存
        isLimitInventory(obj) {
            return obj?.value === this.repertoryOptions[1].value;
        }
    }
};
</script>

<style lang="scss" scoped>
.h-76 {
    height: 76px;
}

.h-40 {
    height: 40px;
}

::v-deep .custom-radio {
    margin-top: 20px;
}

.tax-extend {
    width: fit-content;
}
/*必填项前加红色星号*/
.star {
    padding-left: 12px;
}

.star:before {
    color: red;
    content: '*';
    position: absolute;
    margin-left: -12px;
}
</style>
