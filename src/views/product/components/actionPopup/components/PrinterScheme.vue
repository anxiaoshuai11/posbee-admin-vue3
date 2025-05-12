<template>
    <!--线上状态-->
    <div class="default-card p-40 mt-12" id="PrinterScheme">
        <div class="mb-24">
            <div class="color333 font-weight-bolder font-medium-4">{{ $t('printerScheme') }}</div>
            <div class="mt-8 color999">{{ $t('template.printerScheme') }}</div>
        </div>
        <b-table ref="dragTable" class="border-e6e6e6 w-100" :items="tableList" responsive="lg" :fields="tableColumns" show-empty :empty-text="$t('tableNoData')">
            <template #cell(printingSchemeNameList)="{ item }">
                <div class="printing-plan-box" v-if="item.printingSchemeNameList.length">
                    <div class="printing-plan" v-for="(printer, index) in item.printingSchemeNameList" :key="index">{{ printer.name }}</div>
                </div>
                <div class="color999" v-else>{{ $t('unrelatedPrintingScheme') }}</div>
            </template>
        </b-table>
    </div>
</template>
<script>
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';

export default {
    props: {
        initData: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            tableList: [],
            tableColumns: []
        };
    },
    computed: {},
    watch: {
        initData(newVal) {
            const SpecList = newVal.mealSpecificationList;
            if (SpecList.length === 1) {
                this.tableList = SpecList;
            } else {
                this.tableList = this.setPrinterScheme(SpecList);
            }

            if (this.tableList.length > 1) {
                this.tableColumns = [
                    { key: 'name', label: i18n.t('specification') },
                    { key: 'printingSchemeNameList', label: i18n.t('printerScheme') }
                ];
            } else {
                this.tableColumns = [{ key: 'printingSchemeNameList', label: i18n.t('printerScheme') }];
            }
        }
    },
    methods: {
        setPrinterScheme(arr) {
            //每个规格的打印方案组内容都相同
            const flag = arr.every(
                (subArr) =>
                    subArr.printingSchemeNameList.length === arr[0].printingSchemeNameList.length && subArr.printingSchemeNameList.every((obj, i) => _.isEqual(obj, arr[0].printingSchemeNameList[i]))
            );
            if (flag) {
                return [arr[0]];
            } else {
                return arr;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.printing-plan-box {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}
.printing-plan {
    padding: 5px;
    background-color: #e0dfdf;
    border: 1px solid #afaeae;
    border-radius: 5px;
}
</style>
