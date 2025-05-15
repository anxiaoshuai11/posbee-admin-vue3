<template>
    <div class="default-card p-40 mt-12">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">{{ $t('printerRelated') }}</div>
        <div class="mt-40">{{ $t('printerModifer') }}</div>
        <div v-for="(option, opIndex) in optionArr" :key="opIndex">
            <div class="mt-40">{{ option.name }}</div>
            <div class="d-flex flex-wrap" style="gap: 50px">
                <b-form-checkbox
                    class="mt-20"
                    v-model="option.printerNums"
                    v-for="(item, index) in kitchenCheckBox"
                    :key="index"
                    :value="item.id"
                    @change="(val) => kitchenCheckChange(val, opIndex, item.id)"
                >
                    {{ item.name }}
                </b-form-checkbox>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { printing_list } from '@/api/modules/printer';

export default {
    props: {
        initData: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            printerNums: [],
            kitchenCheckBox: [],
            optionArr: [],
            filterCheckBox: [] //过滤出没有无需打印的打印机id
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.$bus.$on('transferOptions', (res) => {
            if (res.operate === 'add') {
                const arr = [];
                if (this.kitchenCheckBox[0] && this.kitchenCheckBox[0].id !== 0) {
                    arr.push(this.kitchenCheckBox[0].id);
                }
                this.optionArr.push({
                    ...res.option,
                    printerNums: arr //默认选择第一项
                });
            }
            if (res.operate === 'delete') {
                this.optionArr.splice(res.index, 1);
            }
            if (res.operate === 'update') {
                this.optionArr = this.optionArr.map((item) => {
                    if (item.key === res.key) {
                        item.name = res.name;
                    }
                    return item;
                });
            }
        });
    },
    beforeDestroy() {
        this.$bus.$off('transferOptions');
    },
    watch: {
        initData(newVal) {
            this.optionArr = newVal.optionList.map((item) => {
                if (item.printerNums === null) {
                    item.printerNums = '[]';
                }
                item.key = item.id;
                return {
                    ...item,
                    printerNums: JSON.parse(item.printerNums)
                };
            });
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
            this.productPrintingList();
        },
        kitchenCheckChange(val, index, id) {
            // 无需打印id与其他id互斥
            if (id === 0) {
                val = val.filter((item) => this.filterCheckBox.indexOf(item) === -1);
            } else {
                val = val.filter((item) => item !== 0);
            }
            const arr = [];
            arr.push(val);
            this.optionArr[index].printerNums = typeof val === 'number' ? arr : val;
        },
        //获取商家打印方案列表
        productPrintingList() {
            printing_list({
                dingStyleId: 0,
                merchantId: this.merchantDetail.merchantId,
                name: '',
                //方案类型 1:前台打印机 2:后厨打印机 3:标签打印机
                type: 2
            }).then((res) => {
                this.filterCheckBox = res.map((item) => item.id);
                res.push({
                    dingStyleIds: '',
                    id: 0,
                    name: `${this.$t('noNeedPrinter')}`,
                    //1:网口 2:USB 3:蓝牙
                    printerType: 1
                });
                this.kitchenCheckBox = res;
            });
        }
    }
};
</script>

<style></style>
