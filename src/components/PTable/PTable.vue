<template>
    <div>
        <b-table :items="items" responsive="lg" :fields="columns" show-empty primary-key="id" no-sort-reset :sort-by.sync="sortBy" :sort-desc.sync="sortDesc" hover :empty-text="$t('tableNoData')">
            <template v-slot:head(check)="{ item }">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
                    <b-form-checkbox :value="item.id"></b-form-checkbox>
                </b-form-checkbox-group>
            </template>
            <template #cell(actions)="{ item }">
                <b-button variant="flat-primary" class="p-0" @click="">{{ $t('edit') }}</b-button>
                <b-button variant="flat-primary" class="p-0 ml-24" @click="">{{ $t('delete') }}</b-button>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => {}" />
    </div>
</template>

<script>
/*暂时没用到，之后考虑封装*/
export default {
    props: {
        //table列表的数据
        items: {
            type: Array,
            default: () => []
        },
        columns: {
            type: Array,
            default: () => []
        },
        //排序类型
        sortBy: {
            type: String,
            default: ''
        },
        //默认降序
        sortDesc: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            tableColumns: [],
            selectedArr: []
        };
    },
    computed: {
        isCheckAll: {
            get() {
                const { tableData, selectedArr } = this;
                return tableData?.length && selectedArr?.length === tableData?.length;
            },
            set(val) {
                if (val) {
                    this.selectedArr = this.tableData.map((item) => {
                        return item.id;
                    });
                }
            }
        }
    },
    methods: {
        checkAllChange(val) {
            //取消全选的时候清除selectedArr
            if (!val) {
                this.selectedArr = [];
            }
        },
        checkboxChangeFun(val) {}
    }
};
</script>

<style></style>
