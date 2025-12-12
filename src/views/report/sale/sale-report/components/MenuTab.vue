<template>
    <div class="menuTab-mobile">
        <div v-for="(item, index) in options" :key="index">
            <div class="flex-box">
                <div class="title">
                    <div class="d-flex" v-if="item.name === 'all'">
                        <b-form-checkbox id="allCheck" :indeterminate="isIndeterminate" :checked="checkAll" @change="changeAllCheck" />
                        {{ $t(item.name) }}
                    </div>
                </div>
                <div class="item-box">
                    <div class="item" @change="changeCheckBox(it)" v-for="(it, i) in item.list" :key="i">
                        <b-form-checkbox :checked="selectArr.indexOf(it.id) != -1" />
                        <div class="flex-row align-items-center tab-item-label">{{ $t(it.label) }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        defaultChoose: {
            type: null | Array,
            default: null
        }
    },
    data() {
        return {
            show: false,
            checkAll: false,
            selectArr: [],
            options: [
                {
                    name: 'all',
                    list: [
                        {
                            id: '0',
                            type: 'item',
                            label: 'saleOverview' // 销售概览
                        },
                        {
                            id: '1',
                            type: 'item',
                            label: 'orderReport' // 订单报表
                        },
                        {
                            id: '2',
                            type: 'item',
                            label: 'eatWay' // 就餐方式
                        },
                        {
                            id: '3',
                            type: 'item',
                            label: 'payWay' // 支付方式
                        },
                        {
                            id: '4',
                            type: 'item',
                            label: 'cardType' // 信用卡类型
                        },
                        {
                            id: '5',
                            type: 'item',
                            label: 'cardEquipReport' // 刷卡设备
                        },
                        {
                            id: '6',
                            type: 'item',
                            label: 'cashReport' // 现金报表
                        },
                        {
                            id: '7',
                            type: 'item',
                            label: 'reportTax' // 税
                        },
                        {
                            id: '9',
                            type: 'item',
                            label: 'giftCard' // 未付报表
                        },
                        {
                            id: '8',
                            type: 'item',
                            label: 'unPaidReport' // 未付报表
                        }
                    ]
                }
            ],
            isIndeterminate: false,
            isClick: false
        };
    },
    watch: {
        selectArr: function (val) {
            const arr = val.filter((item) => item);
            this.changeIndeterminate(arr);
            const sendArr = [];
            this.options.forEach((item) => {
                item.list.map((it) => {
                    if (this.selectArr.indexOf(it.id) !== -1) {
                        sendArr.push(it);
                    }
                });
            });
            //发送勾选的数组
            this.$emit('change', sendArr);
        },
        defaultChoose: {
            handler(newVal) {
                // 如果 newVal 是数组（包括空数组），则使用它；如果是 null 或 undefined，则全选
                if (Array.isArray(newVal)) {
                    this.selectArr = [...newVal];
                } else if (newVal === null || newVal === undefined) {
                    // 如果没有默认值，则全选
                    this.checkAll = true;
                    this.changeAllCheck(true);
                }
            },
            immediate: true
        }
    },
    methods: {
        changeCheckBox(obj) {
            const index = this.selectArr.indexOf(obj.id);
            if (index === -1) {
                this.selectArr.push(obj.id);
            } else {
                this.selectArr.splice(index, 1);
            }
        },
        changeAllCheck(val) {
            if (val) {
                this.options?.map((item) => {
                    item.list.map((it) => {
                        this.selectArr.push(it.type === 'item' && it.id);
                    });
                });
            } else {
                this.selectArr = [];
            }
        },
        changeIndeterminate(arr) {
            let optionsLength = 0;
            this.options?.map((item) => {
                optionsLength += item.list.filter((item) => item).length;
            });
            this.checkAll = arr.length === optionsLength;
            this.isIndeterminate = arr.length < optionsLength && arr.length > 0;
        }
    },
    created() {
        // 如果 defaultChoose 有值，使用它；否则全选
        if (Array.isArray(this.defaultChoose) && this.defaultChoose.length > 0) {
            this.selectArr = [...this.defaultChoose];
        } else {
            this.checkAll = true;
            this.changeAllCheck(true);
        }
    }
};
</script>

<style lang="scss">
.menuTab-mobile {
    width: 100%;
    background: #fff;
    z-index: 999;
    .flex-box {
        .title {
            display: flex;
            justify-content: space-between;
            background: #f5f5f5;
            padding: 0.7083rem 1.25rem;
        }
        .item {
            display: flex;
            padding: 1.25rem;
        }
    }
}
@media screen and (max-width: 750px) {
    .item-box {
        display: flex;
        flex-wrap: wrap;
    }
}
</style>
