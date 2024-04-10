<template>
    <div>
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-table
                    style="width: 100%"
                    responsive
                    outlined
                    striped
                    hover
                    :fixed="true"
                    class="mt-16 ws-noWrp"
                    :items="taxTable"
                    :fields="tableColumns"
                >
                    <template #cell(dineInRate)="{ item }">
                        <div>{{ formatBy100(item.dineInRate) }} %</div>
                    </template>
                    <template #cell(pickupRate)="{ item }">
                        <div>{{ formatBy100(item.pickupRate) }} %</div>
                    </template>
                    <template #cell(deliveryRate)="{ item }">
                        <div>{{ formatBy100(item.deliveryRate) }} %</div>
                    </template>
                    <template #cell(actions)="{ item }">
                        <b-button variant="flat-primary" class="p-0" @click="openMode(item)">
                          {{ $t('applicableRange') }}
                        </b-button>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <!-- 选择适用范围弹框 -->
        <SelectSuitableScopeModal ref="SelectSuitableScopeModal"></SelectSuitableScopeModal>
    </div>
</template>
<script>
import SelectSuitableScopeModal from '@/views/pay/tax-others/components/SelectSuitableScopeModal.vue'

export default {
    name: 'TaxTable',
    components: { SelectSuitableScopeModal },
    props: {
        actionPopup: {
            type: Object,
            default: () => {},
        },
        taxTable: {
            type: Array,
            default: () => {},
        },
    },
    data() {
        this.tableColumns = [
            { key: 'taxName', label: this.$t('taxName') },
            { key: 'dineInRate', label: this.$t('dine') },
            { key: 'pickupRate', label: this.$t('pickupAndCar') },
            { key: 'deliveryRate', label: this.$t('delivery') },
            { key: 'actions', label: this.$t('actions') },
        ]
        return {}
    },
    methods: {
        openMode(data) {
            this.$refs.SelectSuitableScopeModal.open(data)
        },
        // 拼接选择的范围数组，返回一个由名称组成的数组
        extractNames(data) {
            const {
                detailMaterialOfTaxVOList,
                detailMaterialOptionsOfTaxVOList,
                detailMealOfTaxVOList,
                detailMenuOfTaxVOList,
            } = data.detailAllAssOfTax

            let list = [
                { name: this.$t('mealGroup'), num: detailMenuOfTaxVOList.length },
                { name: this.$t('meal'), num: detailMealOfTaxVOList.length },
                { name: this.$t('charge'), num: detailMaterialOfTaxVOList.length },
                { name: this.$t('flavorToppings'), num: detailMaterialOptionsOfTaxVOList.length },
            ]

            return list.flatMap(({ name, num }) => (num > 0 ? `${name}(${num})` : []))
        },
    },
}
</script>
<style scoped lang="scss">

</style>
