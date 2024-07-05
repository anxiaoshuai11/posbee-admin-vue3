<!-- 规格售价 -->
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
                    <template #cell(sort)="{}" v-if="sizeList.length > 1">
                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer mr-12" />
                    </template>
                    <template v-slot:head(name)="data" v-if="sizeList.length > 1">
                        <span class="star">{{ data.label }}</span>
                    </template>
                    <template #cell(name)="{ item, index }" v-if="sizeList.length > 1">
                        <validation-provider #default="{ errors, invalid }" :name="$t('mealStrate') + index" :rules="{ required: true }">
                            <b-form-input maxlength=" 50" v-model="item.name" :placeholder="$t('sizePlaceholder')" />
                            <span v-if="invalid && errors[0]" class="danger-text">{{ langReplace($t('cannotEmpty'), $t('mealStrate')) }}</span>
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
                            <span v-if="invalid && errors[0]" class="danger-text">{{ langReplace($t('cannotEmpty'), $t('cost')) }}</span>
                        </validation-provider>
                    </template>
                    <template #cell(repertoryType)="{ item }">
                        <v-select v-model="item.repertoryTypeObj" class="w-lg-200 w-md-200 w-98" :options="repertoryOptions" :clearable="false" />
                    </template>
                    <template #cell(repertoryNum)="{ item }">
                        <b-form-input
                            v-if="isLimitInventory(item.repertoryTypeObj)"
                            type="number"
                            @keydown="(event) => keyDownFun2(event)"
                            v-model="item.repertoryNum"
                            :placeholder="$t('quantityInStock')"
                        />
                        <span class="color999 cp" @click="copyIt(item.pluId)" v-if="thirdPluChannels && sizeList.length > 1">PLU: {{ item.pluId || '-' }}</span>
                    </template>
                    <template #cell(actions)="{ item, index }" v-if="sizeList.length > 1">
                        <feather-icon icon="Trash2Icon" size="16" @click="deleteSpecFun(item, index)" />
                    </template>
                </b-table>
                <div class="w-100 h-76 d-flex align-items-center justify-content-start">
                    <b-button style="min-width: 200px" variant="outline-primary" @click="addSpecFun">{{ $t('addSize') }}</b-button>
                </div>
            </b-col>
        </b-row>
    </div>
</template>

<script>
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';
import { positiveIntegerFractionalPart, positiveInteger, validatorNum } from '@/utils/validators';
import draggable from 'vuedraggable';
import { Sortable } from 'sortablejs';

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
    data() {
        this.options = [
            { text: i18n.t('singlePrice'), value: 1 },
            { text: i18n.t('variantsPrice'), value: 2 },
            { text: i18n.t('timePrice'), value: 3 }
        ];
        this.defaultColumns = [
            { key: 'sort', label: '', thClass: 'custom-table-thead', tdClass: 'p-0' },
            { key: 'name', label: i18n.t('mealStrate'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
            { key: 'price', label: i18n.t('cost'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
            { key: 'repertoryType', label: i18n.t('inventory'), thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
            { key: 'repertoryNum', label: '', thClass: 'custom-table-thead', tdClass: 'custom-table-td' },
            { key: 'actions', label: '', thClass: 'custom-table-thead', tdClass: 'custom-table-td' }
        ];
        return {
            tableColumns: [],
            priceColumns: [...this.defaultColumns],
            repertoryOptions: [
                { label: i18n.t('haveAndNolimit'), value: 1 },
                { label: i18n.t('haveAndLimit'), value: 2 },
                { label: i18n.t('outOfStock'), value: 3 }
            ],
            sizeList: [{ name: 'Small', price: '', repertoryTypeObj: { label: i18n.t('haveAndNolimit'), value: 1 }, fid: Math.random() * new Date().getTime(), materialList: [], sort: 1 }]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['thirdPluChannels']),
        mealSpecificationList() {
            return this.sizeList;
        }
    },
    created() {
        this.$nextTick(() => {
            this.initSort(this.$refs.dragTable);
        });
    },
    watch: {
        initData(newVal) {
            const { mealSpecificationList } = newVal;
            const list = mealSpecificationList.map((item) => {
                //选中的库存
                item.repertoryTypeObj = this.repertoryOptions.find((i) => i.value === item.repertoryType) || null;
                if (item.price) item.price /= 100;
                item.fid = Math.random() * new Date().getTime(); //生成唯一标识符
                return item;
            });
            this.sizeList = JSON.parse(JSON.stringify(list));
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
                        return !['sort', 'name'].includes(item.key);
                    });
                } else {
                    this.priceColumns = [...this.defaultColumns];
                }
            },
            deep: true
        },
        mealSpecificationList: {
            handler(newVal) {
                this.$emit('getSizeForm', newVal);
            },
            deep: true
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        //添加规格
        addSpecFun() {
            this.sizeList.push({
                name: '',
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
        copyIt(link) {
            if (link) {
                this.$copyText(link)
                    .then(() => {
                        this.$message.success(this.$t('copySuccess'));
                    })
                    .catch((err) => {
                        this.$message.error(this.$t('copyFailed'));
                    });
            }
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

.danger-text {
    // position: absolute !important;
    // bottom: -16px;
    // right: 0;
    color: red;
    font-size: 12px;
}

.cp {
    cursor: pointer;
}
</style>
