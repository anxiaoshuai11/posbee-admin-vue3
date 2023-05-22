<template>
    <Modal v-model="visible" title="编辑小费" @confirm="confirm" @cancel="visible = false">
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-table class="border-e6e6e6 w-560 mt-2 tipTable" :items="tipTable" responsive="lg"
                    :fields="tipTableColumns" show-empty primary-key="id" no-sort-reset hover
                    :empty-text="$t('tableNoData')">
                    <template #cell(options)="{ item, index }">
                        <validation-provider #default="{ errors }" name="tip" rules="positive|integer">
                            <div v-if="index === 3 || index === 4">{{ item.options }}</div>
                            <b-input-group append="%" v-else>
                                <b-form-input v-model="item.options"></b-form-input>
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </template>
                    <template #cell(dineInTip)="{ item }">
                        <b-form-checkbox v-model.sync="item.dineInTip" @change="$emit('update:item.dineInTip')" />
                    </template>
                    <template #cell(pickupTip)="{ item }">
                        <b-form-checkbox v-model="item.pickupTip" @change="$emit('update:item.pickupTip')" />
                    </template>
                    <template #cell(deliveryTip)="{ item }">
                        <b-form-checkbox v-model="item.deliveryTip" @change="$emit('update:item.deliveryTip')" />
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <div class="mt-12 tipTable">
            <div class="d-flex mt-28">
                <div class="mr-2 font-weight-bolder font-medium-2">小费计算方式</div>
                <b-form-radio v-for="item in modeOptions" v-model="calculateType" class="mr-20" :value="item.value"
                    :key="item.value">
                    {{ item.text }}
                </b-form-radio>
            </div>
        </div>
    </Modal>
</template>
<script>
import { mapState, mapActions } from 'vuex'
export default {
    data() {
        this.tipTableColumns = [
            { key: 'options', label: '小费选项' },
            { key: 'dineInTip', label: '堂食' },
            { key: 'pickupTip', label: '自提/车道自提' },
            { key: 'deliveryTip', label: '外卖' },
        ]
        return {
            visible: false,
            tipTable: [
                { options: "18", dineInTip: "true", pickupTip: "true", deliveryTip: "true" },
                { options: "20", dineInTip: "true", pickupTip: "true", deliveryTip: "true" },
                { options: "25", dineInTip: "true", pickupTip: "true", deliveryTip: "true" },
                { options: "无小费", dineInTip: "true", pickupTip: "true", deliveryTip: "true" },
                { options: "自定义小费", dineInTip: "true", pickupTip: "true", deliveryTip: "true" },
            ],
            modeOptions: [
                { text: "按税前金额计算", value: 1 },
                { text: "按税后金额计算", value: 2 }
            ],
            calculateType: 1
        };
    },
    computed: {
        // ...mapState('user', ['userInfo']),
        ...mapState('user', ['merchantList']),
        ...mapState('pay', ['list']),
    },
    watch:{
        'list.tipVO':{
            handler(newVal){
                this.getSetting(newVal)
            }
        }
    },
    created(){
        this.getList({ merchantId: this.merchantList[1].merchantId })
    },
    methods: {
        ...mapActions('pay', ['getList']),
        confirm({ hideModal, showSubmitLoading }) {
            let dineInTip = new Map()
            let pickupTip = new Map()
            let deliveryTip = new Map()
            this.tipTable.map(i => { dineInTip.set(i.options, i.dineInTip) })
            this.tipTable.map(i => { pickupTip.set(i.options, i.pickupTip) })
            this.tipTable.map(i => { deliveryTip.set(i.options, i.deliveryTip) })
            let data = {
                calculateType: this.calculateType,
                dineInTip: JSON.stringify(Object.fromEntries(dineInTip)),
                pickupTip: JSON.stringify(Object.fromEntries(pickupTip)),
                deliveryTip: JSON.stringify(Object.fromEntries(deliveryTip))
            }
            this.$emit('confirm', { hideModal, showSubmitLoading }, data);
        },
        getSetting(tipVO) {
            let arr1 = [], arr2 = [], arr3 = []
            let a = JSON.parse(tipVO.dineInOption)
            let b = JSON.parse(tipVO.pickupOption)
            let c = JSON.parse(tipVO.deliveryOption)
            for (const key in a) {
                let obj = {
                    options: key,
                    dineInTip: a[key]
                }
                arr1.push(obj)
            }
            for (const key in b) {
                let obj = {
                    options: key,
                    pickupTip: b[key]
                }
                arr2.push(obj)
            }
            for (const key in c) {
                let obj = {
                    options: key,
                    deliveryTip: c[key]
                }
                arr3.push(obj)
            }
            let aa = arr1.concat(arr2, arr3)
            this.tipTable = aa.map((item, index, aa) => {
                const i = aa.find(_item => item.options === _item.options)
                if (i !== item) {
                    let vv = Object.assign(i, item)
                    return undefined
                } else {
                    let cc = Object.assign(i, item)
                    return cc
                }
            }).filter(item => item !== undefined)
           

        }
    }
}


</script>

<style lang="scss" scoped>
.tipTable {
    margin: 0 120px;
}
</style>