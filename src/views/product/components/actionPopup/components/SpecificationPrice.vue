<!-- 规格售价 -->
<template>
    <div>
        <div class="default-card mt-12 py-40" id="SpecificationPrice">
            <div class="color333 font-weight-bolder font-medium-4 px-40 weight-flex">
                {{ $t('specificationAndPrice') }}

                <div class="weight-flex--items">
                    <span class="mr-20">{{ $t('weightOrNot') }}</span>
                    <el-radio-group v-model="weightVegetable" @change="(val) => $emit('getWeightEnable', val)">
                        <el-radio :label="1">{{ $t('weightVegetable') }}</el-radio>
                        <el-radio :label="0">{{ $t('noWeightVegetable') }}</el-radio>
                    </el-radio-group>
                </div>
            </div>
            <b-row class="mx-0" style="padding-left: 26px">
                <b-col lg="12" md="12" sm="12">
                    <!-- 称重菜 -->
                    <b-table v-if="weightVegetable" class="w-100 mt-20 mb-0" :items="unitList" responsive="lg" :borderless="true" :fields="tableColumns" primary-key="id">
                        <template v-slot:head(weightUnitId)="data">
                            <span class="star">{{ data.label }}</span>
                        </template>
                        <template #cell(weightUnitId)="{ item }">
                            <validation-provider v-slot="{ errors, invalid }" :name="$t('measuringUnit')" rules="required">
                                <el-select v-model="item.weightUnitId" style="width: 100%" :placeholder="stringJoint($t('selectPlease'), ' ', $t('measuringUnit'))">
                                    <el-option v-for="it in weightUnitList" :key="it.id" :label="it.unit" :value="it.id"></el-option>
                                </el-select>
                                <div v-if="invalid && errors[0]" class="danger-box">
                                    <div class="danger-text">{{ langReplace($t('cannotEmpty'), $t('measuringUnit')) }}</div>
                                </div>
                            </validation-provider>
                        </template>
                        <template v-slot:head(price)="data">
                            <span class="star">{{ data.label }}</span>
                        </template>
                        <template #cell(price)="{ item, index }">
                            <validation-provider v-slot="{ errors, invalid }" :name="$t('cost') + index" rules="required">
                                <b-input-group prepend="$" append="" class="input-group-merge">
                                    <b-form-input type="text" v-model="item.price" @input="handleInput(item, 'price')" :placeholder="$t('enterPrice')"></b-form-input>
                                </b-input-group>
                                <div v-if="invalid && errors[0]" class="danger-box">
                                    <span class="danger-text">{{ langReplace($t('cannotEmpty'), $t('cost')) }}</span>
                                </div>
                            </validation-provider>
                        </template>
                        <template #cell(repertoryType)="{ item }">
                            <el-select v-model="item.repertoryType" class="w-lg-200 w-md-200 w-98">
                                <el-option v-for="it in repertoryOptions" :key="it.value" :label="it.label" :value="it.value"></el-option>
                            </el-select>
                        </template>
                        <template #cell(repertoryWeight)="{ item }">
                            <b-form-input
                                v-show="item.repertoryType == 2"
                                type="number"
                                @input="(val) => repertoryWeightFun(item, 'repertoryWeight')"
                                v-model="item.repertoryWeight"
                                :placeholder="$t('quantityInStock')"
                            />
                        </template>
                    </b-table>
                    <!-- 非称重菜 -->
                    <b-table
                        v-else
                        ref="dragTable"
                        class="w-100 mt-20 mb-0 priceTable"
                        :items="sizeList"
                        responsive="lg"
                        :borderless="true"
                        :fields="priceColumns"
                        show-empty
                        primary-key="id"
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(sort)="{}" v-if="sizeList.length > 1">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer mr-12" />
                        </template>
                        <!-- 商品规格名称 -->
                        <template v-slot:head(name)="data" v-if="sizeList.length > 1">
                            <span class="star">{{ data.label }}</span>
                        </template>
                        <template #cell(name)="{ item, index }" v-if="sizeList.length > 1">
                            <validation-provider #default="{ errors, invalid }" :name="$t('mealStrate') + index" :rules="{ required: true }">
                                <b-form-input v-trim maxlength="50" v-model="item.name" :placeholder="$t('sizePlaceholder')" />
                                <div v-if="invalid && errors[0]" class="danger-box">
                                    <span class="danger-text">{{ langReplace($t('cannotEmpty'), $t('mealStrate')) }}</span>
                                </div>
                            </validation-provider>
                        </template>
                        <!-- Alt Name -->
                        <template v-slot:head(altName)="data" v-if="sizeList.length > 1">
                            <span>{{ data.label + `（${firstLanguageName}）` }}</span>
                        </template>
                        <template #cell(altName)="{ item }" v-if="sizeList.length > 1">
                            <b-form-input v-trim maxlength="50" v-model="item.altName" placeholder="Alt Name" />
                        </template>
                        <!-- 售价 -->
                        <template v-slot:head(price)="data">
                            <span class="star">{{ data.label }}</span>
                        </template>
                        <template #cell(price)="{ item, index }">
                            <validation-provider v-slot="{ errors, invalid }" :name="$t('cost') + index" rules="required">
                                <b-input-group prepend="$" append="" class="input-group-merge">
                                    <b-form-input type="text" v-model="item.price" @input="handleInput(item, 'price')" :placeholder="$t('enterPrice')"></b-form-input>
                                </b-input-group>
                                <div v-if="invalid && errors[0]" class="danger-box">
                                    <span class="danger-text">{{ langReplace($t('cannotEmpty'), $t('cost')) }}</span>
                                </div>
                            </validation-provider>
                        </template>
                        <!-- 库存 -->
                        <template #cell(repertoryType)="{ item }">
                            <v-select v-model="item.repertoryTypeObj" class="w-lg-200 w-md-200 w-98" :options="repertoryOptions" :clearable="false" />
                        </template>
                        <!-- 库存数量 -->
                        <template #cell(repertoryNum)="{ item }">
                            <b-form-input
                                v-if="isLimitInventory(item.repertoryTypeObj)"
                                type="number"
                                @keydown="(event) => keyDownFun2(event)"
                                v-model="item.repertoryNum"
                                :placeholder="$t('quantityInStock')"
                            />
                        </template>
                        <template #cell(pluId)="{ item }">
                            <div class="color999 cp" @click="$copyFun(item.pluId)" v-if="thirdPluChannels && sizeList.length > 1">PLU: {{ item.pluId || '-' }}</div>
                        </template>
                        <template #cell(actions)="{ item, index }" v-if="sizeList.length > 1">
                            <feather-icon icon="Trash2Icon" size="16" @click="deleteSpecFun(item, index)" />
                        </template>
                    </b-table>
                    <div class="w-100 h-76 d-flex align-items-center justify-content-start" v-if="!weightVegetable">
                        <b-button style="min-width: 200px" variant="outline-primary" @click="addSpecFun">{{ $t('addSize') }}</b-button>
                    </div>
                </b-col>
            </b-row>
        </div>

        <!--口味加料-->
        <!-- 称重菜专属 -->
        <Charging :id="weightVegetable ? 'Charging' : 'Charging1'" v-show="weightVegetable" class="mealAddPos" :initData="initData" :specificationList="specificationList1"></Charging>
        <!-- 非称重专属 -->
        <Charging :id="!weightVegetable ? 'Charging' : 'Charging2'" v-show="!weightVegetable" class="mealAddPos" :initData="initData" :specificationList="specificationList2"></Charging>
    </div>
</template>

<script>
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';
import { positiveIntegerFractionalPart, positiveInteger, validatorNum } from '@/utils/validators';
import draggable from 'vuedraggable';
import { Sortable } from 'sortablejs';
import Charging from './Charging';
import { get_weight_unitList } from '@/api/modules/product';

export default {
    components: {
        draggable,
        Charging
    },
    props: {
        initData: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        this.options = [
            { text: i18n.t('singlePrice'), value: 1 },
            { text: i18n.t('variantsPrice'), value: 2 },
            { text: i18n.t('timePrice'), value: 3 }
        ];
        this.defaultColumns = [
            { key: 'sort', label: '', thClass: 'custom-table-thead', tdClass: 'p-0' },
            { key: 'name', label: i18n.t('mealStrate'), thClass: 'custom-table-thead', tdClass: 'custom-table-error-td' },
            { key: 'altName', label: 'Alt Name', thClass: 'custom-table-thead', tdClass: 'custom-table-error-td' },
            { key: 'price', label: i18n.t('cost'), thClass: 'custom-table-thead', tdClass: 'custom-table-error-td' },
            { key: 'repertoryType', label: i18n.t('inventory'), thClass: 'custom-table-thead', tdClass: 'custom-table-error-td' },
            { key: 'repertoryNum', label: '', thClass: 'custom-table-thead', tdClass: 'custom-table-error-td' },
            { key: 'pluId', label: '', thClass: 'custom-table-thead', tdClass: 'custom-table-error-td' },
            { key: 'actions', label: '', thClass: 'custom-table-thead', tdClass: 'custom-table-error-td' }
        ];
        return {
            // 称重菜的table表格排版
            tableColumns: [
                { key: 'weightUnitId', label: i18n.t('measuringUnit'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
                { key: 'price', label: i18n.t('cost'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
                { key: 'repertoryType', label: i18n.t('inventory'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
                { key: 'repertoryWeight', label: '', thClass: 'custom-table-thead', tdClass: 'custom-table-td' }
            ],
            priceColumns: [...this.defaultColumns],
            repertoryOptions: [
                { label: i18n.t('haveAndNolimit'), value: 1 },
                { label: i18n.t('haveAndLimit'), value: 2 },
                { label: i18n.t('outOfStock'), value: 3 }
            ],
            sizeList: [
                { name: 'Small', altName: '', price: '', repertoryTypeObj: { label: i18n.t('haveAndNolimit'), value: 1 }, fid: Math.random() * new Date().getTime(), materialList: [], sort: 1 }
            ],
            unitList: [{ price: '', repertoryType: 1, weightUnitId: '', materialList: [] }],
            weightVegetable: 0,
            weightUnitList: [], // 计量单位下拉循环数据
            specificationList1: [],
            specificationList2: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'firstLanguageName']),
        ...mapState('menuList', ['thirdPluChannels']),
        mealSpecificationList() {
            return this.weightVegetable ? this.unitList : this.sizeList;
        }
    },
    created() {
        this.$emit('getWeightEnable', this.weightVegetable);
        this.$nextTick(() => {
            this.initSort(this.$refs.dragTable);
            this.getUnitList();
        });
    },
    watch: {
        initData(newVal) {
            this.weightVegetable = newVal.weightEnable;
            this.$emit('getWeightEnable', newVal.weightEnable);
            const { mealSpecificationList } = newVal;
            const unit = [];
            const list = mealSpecificationList.map((item, index) => {
                if (index == 0) {
                    unit.push(item);
                }
                //选中的库存
                item.repertoryTypeObj = this.repertoryOptions.find((i) => i.value === item.repertoryType) || null;
                if (item.price) item.price /= 100;
                //if (item.repertoryNum && this.weightVegetable) item.repertoryNum /= 100;
                if (item.weightUnitId == 0) item.weightUnitId = '';
                item.fid = Math.random() * new Date().getTime(); //生成唯一标识符
                return item;
            });
            this.sizeList = JSON.parse(JSON.stringify(list));
            this.unitList = unit;
        },
        sizeList: {
            handler(newVal) {
                newVal.forEach((item, index) => {
                    item.sort = index + 1;
                    // 检查每个元素的 repertoryTypeObj 是否存在，并更新 repertoryType
                    if (item.repertoryTypeObj && item.repertoryTypeObj.value) {
                        item.repertoryType = item.repertoryTypeObj.value;
                    }
                });
                if (newVal.length === 1) {
                    this.priceColumns = this.defaultColumns.filter((item) => {
                        return !['sort', 'name', 'altName', 'pluId'].includes(item.key);
                    });
                } else {
                    this.priceColumns = [...this.defaultColumns];
                }
            },
            deep: true
        },
        mealSpecificationList: {
            handler(newVal) {
                if (this.weightVegetable) {
                    // 称重
                    this.getSizeForm(newVal, 'specificationList1');
                } else {
                    // 非称重
                    this.getSizeForm(newVal, 'specificationList2');
                }
            },
            deep: true
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        getUnitList() {
            get_weight_unitList().then((data) => {
                this.weightUnitList = data;
            });
        },
        //添加规格
        addSpecFun() {
            this.sizeList.push({
                name: '',
                altName: '',
                price: '',
                repertoryTypeObj: { label: i18n.t('haveAndNolimit'), value: 1 },
                fid: Math.random() * new Date().getTime(),
                materialList: [],
                sort: this.sizeList.length + 1
            });
        },
        //删除规格
        deleteSpecFun(val, index) {
            this.sizeList.splice(index, 1);
        },
        handleInput(item, key) {
            if (item[key] > 999999.99) {
                setTimeout(() => {
                    item[key] = 999999.99;
                }, 0);
                return;
            }
            validatorNum(item, key);
        },
        keyDownFun(event, val) {
            positiveIntegerFractionalPart(event, val);
        },
        keyDownFun2(event) {
            positiveInteger(event);
        },
        //初始化排序方法
        initSort(element) {
            this.$nextTick(() => {
                const el = element.$el.querySelectorAll('.table > tbody')[0];
                this.sortable = Sortable.create(el, {
                    ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                    onEnd: ({ newIndex, oldIndex }) => {
                        let newList = [...this.sizeList];
                        this.sizeList = [];
                        let temp = newList[oldIndex];
                        newList.splice(oldIndex, 1);
                        newList.splice(newIndex, 0, temp);
                        this.$nextTick(() => {
                            const sorts = newList.map((item, index) => index + 1);
                            sorts.sort((a, b) => a - b);
                            this.sizeList = newList.map((item, index) => {
                                item.sort = sorts[index];
                                return {
                                    ...item,
                                    index: index + 1
                                };
                            });
                        });
                    },
                    handle: '.cursor-pointer'
                });
            });
        },
        //判断是否限库存
        isLimitInventory(obj) {
            return obj?.value === this.repertoryOptions[1].value;
        },
        getSizeForm(sizeForm, key) {
            //规格售价
            const sizeList = JSON.parse(JSON.stringify(sizeForm));
            this[key] = sizeList.map((obj) => {
                if (obj.price) obj.price *= 100;
                // 称重处理
                // if (key == 'specificationList1') {
                //     if (obj.repertoryNum) obj.repertoryNum *= 100;
                // }
                const { repertoryTypeObj, ...rest } = obj; // 使用解构赋值来排除属性
                return rest; // 返回剩余的属性组成的对象
            });
        },
        repertoryWeightFun(item, key) {
            if (item[key] > 999999.9999) {
                setTimeout(() => {
                    item[key] = 999999.9999;
                }, 0);
                return;
            }
            this.$nextTick(() => {
                validatorNum(item, key, 4);
            });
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
.danger-box {
    position: relative;
    .danger-text {
        color: red;
        font-size: 12px;
        position: absolute;
        top: 0;
        left: 0;
    }
}

.weight-flex {
    display: flex;
    justify-content: space-between;
    &--items {
        font-size: 15px;
    }
}

.cp {
    cursor: pointer;
}
</style>
