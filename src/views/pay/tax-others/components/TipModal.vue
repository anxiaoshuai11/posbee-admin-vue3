<template>
    <Modal v-model="visible" :title="$t('editTip')" @confirm="confirm" @cancel="visible = false">
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <validation-observer ref="modalTable21212" #default="{ invalid }">
                    <b-table class="border-e6e6e6 w-100 mt-2 tipTable ws-noWrp" :items="tipTable" responsive :fields="tipTableColumns" primary-key="id" hover>
                        <template #cell(options)="{ item, index }">
                            <div v-if="index === 3 || index === 4">{{ item.options }}</div>
                            <validation-provider v-else #default="{ errors }" :vid="item.rules" :name="item.rules" rules="postiveinteger">
                                <b-input-group append="%" class="d-flex flex-nowrap">
                                    <b-form-input :id="item.rules" v-model="item.options" type="number" style="min-width: 70px" />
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
                </validation-observer>
            </b-col>
        </b-row>
        <div class="mt-12 tipTable">
            <div class="d-flex mt-28">
                <div class="mr-2 font-weight-bolder font-medium-2">{{ $t('tipCalu') }}</div>
                <b-form-radio v-for="item in modeOptions" v-model="calculateType" class="mr-20" :value="item.value" :key="item.value">
                    {{ item.text }}
                </b-form-radio>
            </div>
        </div>
    </Modal>
</template>
<script>
import { mapState, mapActions } from 'vuex';
export default {
    data() {
        this.tipTableColumns = [
            { key: 'options', label: this.$t('tipOP') },
            { key: 'dineInTip', label: this.$t('dine') },
            { key: 'pickupTip', label: this.$t('pickupAndCar') },
            { key: 'deliveryTip', label: this.$t('delivery') }
        ];
        return {
            visible: false,
            tipTable: [
                { options: '18', dineInTip: 'true', pickupTip: 'true', deliveryTip: 'true', rules: 'op1' },
                { options: '20', dineInTip: 'true', pickupTip: 'true', deliveryTip: 'true', rules: 'op2' },
                { options: '25', dineInTip: 'true', pickupTip: 'true', deliveryTip: 'true', rules: 'op3' },
                { options: this.$t('noTip'), dineInTip: 'true', pickupTip: 'true', deliveryTip: 'true' },
                { options: this.$t('diyTip'), dineInTip: 'true', pickupTip: 'true', deliveryTip: 'true' }
            ],
            modeOptions: [
                { text: this.$t('beforeTax'), value: 1 },
                { text: this.$t('afterTax'), value: 2 }
            ],
            calculateType: 1
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('pay', ['list'])
    },
    watch: {
        'list.tipVO': {
            handler(newVal) {
                this.getSetting(newVal);
            }
        }
    },
    created() {
        this.getList({ merchantId: this.userInfo.merchantId });
    },
    methods: {
        ...mapActions('pay', ['getList']),
        confirm({ hideModal, showSubmitLoading }) {
            this.$refs.modalTable21212.validate().then((success) => {
                if (!success) {
                    return;
                }
                let dineInTip = new Map();
                let pickupTip = new Map();
                let deliveryTip = new Map();
                let table = JSON.parse(JSON.stringify(this.tipTable));
                table.map((v, i) => {
                    if (v.options == this.$t('noTip')) {
                        v.options = 'noTip';
                    } else if (v.options == this.$t('diyTip')) {
                        v.options = 'diyTip';
                    }
                    dineInTip.set(`${v.options}_${i}`, v.dineInTip);
                });
                table.map((v, i) => {
                    if (v.options == this.$t('noTip')) {
                        v.options = 'noTip';
                    } else if (v.options == this.$t('diyTip')) {
                        v.options = 'diyTip';
                    }
                    pickupTip.set(`${v.options}_${i}`, v.pickupTip);
                });
                table.map((v, i) => {
                    if (v.options == this.$t('noTip')) {
                        v.options = 'noTip';
                    } else if (v.options == this.$t('diyTip')) {
                        v.options = 'diyTip';
                    }
                    deliveryTip.set(`${v.options}_${i}`, v.deliveryTip);
                });
                let data = {
                    calculateType: this.calculateType,
                    dineInTip: JSON.stringify(Object.fromEntries(dineInTip)),
                    pickupTip: JSON.stringify(Object.fromEntries(pickupTip)),
                    deliveryTip: JSON.stringify(Object.fromEntries(deliveryTip))
                };
                this.$emit('confirm', { hideModal, showSubmitLoading }, data);
            });
        },
        getSetting(tipVO) {
            if (tipVO) {
                this.calculateType = tipVO.calculateType;

                let arr1 = [],
                    arr2 = [],
                    arr3 = [];
                let a = JSON.parse(tipVO.dineInOption);
                let b = JSON.parse(tipVO.pickupOption);
                let c = JSON.parse(tipVO.deliveryOption);
                for (const key in a) {
                    let obj = {
                        options: key,
                        dineInTip: a[key]
                    };

                    arr1.push(obj);
                }
                for (const key in b) {
                    let obj = {
                        options: key,
                        pickupTip: b[key]
                    };
                    arr2.push(obj);
                }
                for (const key in c) {
                    let obj = {
                        options: key,
                        deliveryTip: c[key]
                    };
                    arr3.push(obj);
                }
                let aa = arr1.concat(arr2, arr3);
                let temp = aa
                    .map((item, index, aa) => {
                        const i = aa.find((_item) => item.options === _item.options);
                        if (i !== item) {
                            let vv = Object.assign(i, item);
                            return undefined;
                        } else {
                            let cc = Object.assign(i, item);
                            return cc;
                        }
                    })
                    .filter((item) => item !== undefined);
                this.tipTable = temp.map((el) => {
                    el.options = el.options.split('_')[0];
                    if (el.options.includes('noTip')) {
                        el.options = this.$t('noTip');
                    } else if (el.options.includes('diyTip')) {
                        el.options = this.$t('diyTip');
                    }
                    return el;
                });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.tipTable {
    margin: 0 auto;
}
</style>
