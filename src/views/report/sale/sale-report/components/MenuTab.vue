<template>
    <div class="menuTab-mobile">
        <div v-for="(item, index) in options" :key="index">
            <div class="flex-box">
                <div class="title">
                    <div>{{ $t(item.name) }}</div>
                    <div v-if="item.name === 'all'">
                        <b-form-checkbox id="allCheck" :indeterminate="isIndeterminate" :checked="checkAll" @change="changeAllCheck" />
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
            isIndeterminate: false,
            isClick: false,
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
                // {
                //     name: 'paymentRelated',
                //     list: [
                //         {
                //             id: 5,
                //             type: 'item',
                //             label: 'paymentMethods'
                //         },
                //         {
                //             id: 6,
                //             type: 'item',
                //             label: 'cardType'
                //         },
                //         {
                //             id: 7,
                //             type: 'item',
                //             label: 'integral'
                //         },
                //         {
                //             id: 13,
                //             type: 'item',
                //             label: 'couponD',
                //             tip: 'orderTimeStatistics'
                //         },
                //         {
                //             id: 8,
                //             type: 'item',
                //             label: 'tax',
                //             tip: 'orderTimeStatistics'
                //         }
                //     ]
                // },
                // {
                //     name: 'menuAbout',
                //     list: [
                //         {
                //             id: 10,
                //             type: 'item',
                //             label: 'meal',
                //             tip: 'orderTimeStatistics'
                //         },
                //         {
                //             id: 11,
                //             type: 'item',
                //             label: 'charge',
                //             tip: 'orderTimeStatistics'
                //         },
                //         {
                //             id: 12,
                //             type: 'item',
                //             label: 'saleClass',
                //             tip: 'orderTimeStatistics'
                //         }
                //     ]
                // }
            ]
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
                if (newVal) {
                    this.selectArr = newVal;
                }
            }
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
        this.checkAll = true;
        this.changeAllCheck(true);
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
        .item-box {
            display: flex;
            flex-wrap: wrap;
            .item {
                display: flex;
                padding: 1.25rem;
            }
        }
    }
}
</style>
