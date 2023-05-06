<template>
    <PSidebar :visible.sync="visible" title="税" route="菜单/一级菜单分组/二级菜单分组">
        <div class="wrapper">
            <div class="contentWrp">
                <validation-observer class="formWrp" ref="formWrp" tag="form">
                    <!-- 基础设置 -->
                    <div class="default-card mt-12 menuGroup">
                        <LineTitle title="基础设置" class="mb-2"></LineTitle>
                        <b-row>
                            <b-col lg="10" md="12" sm="12">
                                <!-- 方式一(税率) -->
                                <b-table v-show="checkedStatus === false" class="border-e6e6e6 w-100" :items="taxList1"
                                    responsive="lg" :fields="taxTableColumns1" show-empty primary-key="id" no-sort-reset
                                    hover :empty-text="$t('tableNoData')">
                                    <template #cell(index)="{ item, index }">
                                        <div v-if="index + 1 == taxList1.length">免税</div>
                                        <div v-else>{{ index + 1 }}</div>
                                    </template>
                                    <!-- 税名称 -->
                                    <template #cell(taxName)="{ item }">
                                        <b-form-input v-model="item.taxName" placeholder="税名称" />
                                    </template>
                                    <!-- 税率 -->
                                    <template #cell(lv)="{ item }">
                                        <b-input-group append="%" class="input-group-merge">
                                            <b-form-input :readonly="item.readonly" type="number" v-model="item.lv"
                                                :placeholder="$t('enterContent')" />
                                        </b-input-group>
                                    </template>
                                    <!-- 备注 -->
                                    <template #cell(notes)="{ item }">
                                        <b-form-input v-model="item.notes" placeholder="备注" />
                                    </template>
                                    <!-- 操作 -->
                                    <template #cell(actions)="{ item, index }">
                                        <b-form-checkbox v-if="item.id === '免税'" v-model="item.status" name="check-button"
                                            switch inline>
                                        </b-form-checkbox>
                                        <b-button v-else variant="flat-danger" class="p-0"
                                            @click="deleteGroup(index)">删除</b-button>
                                    </template>
                                </b-table>
                                <!-- 方式二(堂食、自提、外卖) -->
                                <b-table v-show="checkedStatus === true" class="border-e6e6e6 w-100" :items="taxList2"
                                    responsive="lg" :fields="taxTableColumns2" show-empty primary-key="id" no-sort-reset
                                    hover :empty-text="$t('tableNoData')">
                                    <template #cell(index)="{ item, index }">
                                        <div v-if="index + 1 == taxList2.length">免税</div>
                                        <div v-else>{{ index + 1 }}</div>
                                    </template>
                                    <!-- 税名称 -->
                                    <template #cell(taxName)="{ item }">
                                        <b-form-input v-model="item.taxName" placeholder="税名称" />
                                    </template>
                                    <!-- 堂食 -->
                                    <template #cell(a)="{ item }">
                                        <b-input-group append="%" class="input-group-merge">
                                            <b-form-input :readonly="item.readonly" type="number" v-model="item.a"
                                                :placeholder="$t('enterContent')" />
                                        </b-input-group>
                                    </template>
                                    <!-- 自提/车道自提 -->
                                    <template #cell(b)="{ item }">
                                        <b-input-group append="%" class="input-group-merge">
                                            <b-form-input :readonly="item.readonly" type="number" v-model="item.b"
                                                :placeholder="$t('enterContent')" />
                                        </b-input-group>
                                    </template>
                                    <!-- 外卖 -->
                                    <template #cell(c)="{ item }">
                                        <b-input-group append="%" class="input-group-merge">
                                            <b-form-input :readonly="item.readonly" type="number" v-model="item.c"
                                                :placeholder="$t('enterContent')" />
                                        </b-input-group>
                                    </template>
                                    <!-- 备注 -->
                                    <template #cell(notes)="{ item }">
                                        <b-form-input v-model="item.notes" placeholder="备注" />
                                    </template>
                                    <!-- 操作 -->
                                    <template #cell(actions)="{ item, index }">
                                        <b-form-checkbox v-if="item.id === '免税'" v-model="item.status" name="check-button"
                                            switch inline>
                                        </b-form-checkbox>
                                        <b-button v-else variant="flat-danger" class="p-0"
                                            @click="deleteGroup(index)">删除</b-button>

                                    </template>
                                </b-table>
                            </b-col>
                        </b-row>
                        <!-- 新建税 -->
                        <b-button variant="outline-primary" class="w-280" @click="addNewGroup">新建税</b-button>
                        <!-- 按就餐方式分开设置 -->
                        <div class="d-sm-flex align-items-center mt-2">
                            <b-form-checkbox v-model="checkedStatus" value="true" unchecked-value="false"
                                @change="selectCheckChange">按就餐方式分开设置</b-form-checkbox>
                        </div>
                    </div>
                    <!-- 计算方式 -->
                    <div class="default-card mt-12 menuGroup">
                        <LineTitle title="计算方式"></LineTitle>
                        <div class="d-flex mt-28">
                            <b-form-radio v-for="item in modeOptions" v-model="selectMode" class="mr-20" :value="item.value"
                                :key="item.value">
                                {{ item.text }}
                            </b-form-radio>
                        </div>
                    </div>
                    <!-- 取整方式 -->
                    <div class="default-card mt-12 menuGroup">
                        <LineTitle title="取整方式"></LineTitle>
                        <div class="font-medium-1 my-16">{{ $t('roundingMode') }}</div>
                        <div class="font-small-4 color999">{{ $t('roundingModeRemark') }}</div>
                        <b-form-radio class="mt-20" v-for="item in roundingModeOptions" v-model="roundingModeValue"
                            name="menu-print-indep" :value="item.value" :key="item.value" @change="roundingModeChange">
                            {{ item.text }}
                        </b-form-radio>
                        <div class="mt-2 d-flex">
                            <b-card v-for="(item, index) in roundingCardOptions" :key="index" class="roundingCard"
                                :class="roundingCardActive == index + 1 ? 'roundingCardActive' : ''" :title="item.title">
                                <div class="card-text">{{ item.a }}</div>
                                <div class="card-text">{{ item.a }}</div>
                                <div class="card-text">{{ item.a }}</div>
                            </b-card>
                        </div>
                    </div>
                </validation-observer>
            </div>
            <div class="footerWrp">
                <div class="btnWrp pt-20 d-flex justify-content-end align-items-center">
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="submitBtn">保存
                    </b-button>
                </div>
            </div>
        </div>
    </PSidebar>
</template>
<script>
export default {
    data() {
        return {
            visible: false,
            checkedStatus: false,
            taxTableColumns1: [
                { key: 'index', label: '#' },
                { key: 'taxName', label: '税名称' },
                { key: 'lv', label: '税率' },
                { key: 'notes', label: '备注' },
                { key: 'actions', label: '操作' },
            ],
            taxTableColumns2: [
                { key: 'index', label: '#' },
                { key: 'taxName', label: '税名称' },
                { key: 'a', label: '堂食' },
                { key: 'b', label: '自提/车道自提' },
                { key: 'c', label: '外卖' },
                { key: 'notes', label: '备注' },
                { key: 'actions', label: '操作' },
            ],
            taxList1: [
                { id: 1, taxName: 'Tax1', lv: "", notes: "销售税" },
                { id: 2, taxName: 'Tax2', lv: "", notes: "当地酒类" },
                { id: 3, taxName: 'Tax3', lv: "", notes: "当地健康、环境等" },
                { id: "免税", taxName: '免税', lv: "0", notes: "免税", status: true, readonly: true },
            ],
            taxList2: [
                { id: 1, taxName: 'Tax1', a: "", b: '', c: "", notes: "销售税" },
                { id: 2, taxName: 'Tax1', a: "", b: '', c: "", notes: "当地酒类" },
                { id: 3, taxName: 'Tax1', a: "", b: '', c: "", notes: "当地健康、环境等" },
                { id: "免税", taxName: '免税', a: "", b: '', c: "", notes: "免税", status: true, readonly: true },
            ],
            modeOptions: [
                { text: "按优惠前金额计算", value: 1 },
                { text: "按优惠后金额计算", value: 2 }
            ],
            selectMode: 2,
            roundingModeOptions: [
                { text: "半偶数舍入", value: 1 },
                { text: "四舍五入", value: 2 },
                { text: "向下取整", value: 3 },
                { text: "向上取整", value: 4 },
            ],
            roundingModeValue: 2,
            roundingCardOptions: [
                { title: "半偶数舍入", a: "$1.112 -> $1.11" },
                { title: "四舍五入", a: "$1.112 -> $1.11" },
                { title: "向下取整", a: "$1.112 -> $1.11" },
                { title: "向上取整", a: "$1.112 -> $1.11" },
            ],
            roundingCardActive: 2,
        };
    },
    // watch: {
    //     checkedStatus: {
    //         handler(newVal) {
    //             this.checkedStatus = newVal
    //         },
    //         immediate: true,
    //     },
    // },
    methods: {
        //新建一行税
        addNewGroup() {
            if (this.checkedStatus === true) {
                this.taxList2.splice(this.taxList2.length - 1, 0, {
                    id: this.taxList2.length - 1 + 1,
                    taxName: '',
                    a: '',
                    b: '',
                    c: '',
                    notes: ''
                })
            } else {
                // 表一
                this.taxList1.splice(this.taxList1.length - 1, 0, {
                    id: this.taxList1.length - 1 + 1,
                    taxName: '',
                    notes: ''
                })
            }
        },
        //删除一行税
        deleteGroup(index) {
            if (this.checkedStatus === true) {
                //表二
                this.taxList2.splice(index, 1)
            } else {
                this.taxList1.splice(index, 1)
            }
        },
        //按就餐方式
        selectCheckChange(value) {
            if (value === "true") {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: "重要提示",
                    colorFF3A3A: true,
                    modalType: "onlyOK",
                    //重要提示
                    content: "请谨慎配置税配置项中每一个输入框及按钮，它将会影响您的税收入",
                    confirmCallback: () => {
                        console.log('0000');
                        this.checkedStatus = true;
                        this.$bus.$emit('confirmModal', { visible: false })

                    },
                })
            } else {
                this.checkedStatus = false;
            }
        },
        //取整方式
        roundingModeChange(e) {
            this.roundingCardActive = e
        },
        //保存
        submitBtn() {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: "重要提示",
                //重要提示
                content: "是否已经认真检查过？确认要保存吗？",
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false })
                },
            })
        }

    }
}

</script>


<style lang="scss" scoped>
.menuGroup {
    padding: 2.85rem 8.5rem;
}

::v-deep .modal-body {
    color: #FF3A3A !important;
}

.roundingCard {
    width: 180px;
    height: 150px;
    margin-right: 1.5rem;
    background-color: #fafafa !important;

    .card-text {
        text-align: center;
        margin: 4px 0;
    }
}

.roundingCardActive {
    border: 1px solid #ccc;
    background-color: #fff !important;
}

.wrapper {
    width: 100%;
    height: 100vh;
    // padding: 0 120px;
    box-sizing: border-box;

    .contentWrp {
        height: calc(100vh - 140px);
        // margin-left: 60px;
        overflow-x: hidden;
        overflow-y: scroll;
        -ms-overflow-style: none;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }

    .formWrp {
        width: 100%;
        padding-bottom: 98px;
    }

    .footerWrp {
        width: 100%;
        height: 98px;
        position: absolute;
        bottom: 0;
        left: 0;
        box-sizing: border-box;
        z-index: 20;
        // padding-left: 60px;
        filter: drop-shadow(0px -1px 20px rgba(0, 0, 0, 0.05));

        .btnWrp {
            height: inherit;
            background-color: #ffffff;
            padding-right: 60px;
        }
    }
}
</style>