<template>
    <div class="w-100">
        <div class="py-20 font-weight-bold">口味加料库</div>
        <div class="line"></div>
        <div class="p-20 bg-FAFAFA mt-24">
            <b-form-checkbox
                v-model="isCheckAll"
                :indeterminate="indeterminate"
                @change="checkAllChange"
            >全部口味加料库
            </b-form-checkbox>
        </div>
        <div class="line bg-FAFAFA"></div>
        <div class="px-40 bg-FAFAFA py-20">
            <b-form-checkbox v-model="tableChecked" @change="">口味加料库</b-form-checkbox>
            <div class="pl-40 mt-20">
                <span class="mr-20">斜眼笑</span>
                <span class="mr-20">斜眼笑</span>
                <span class="mr-20">斜眼笑</span>
            </div>
        </div>
    </div>
</template>

<script>
    import {printing_all_material_list} from '@/api/modules/print'
    import {mapState} from 'vuex'

    export default {
        data() {
            return {
                tableData: [],
                tableChecked: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            isCheckAll: {
                get() {
                    const {tableData, tableChecked} = this
                    return tableData.length === tableChecked.length
                },
                set(val) {
                    if(val) {
                        this.tableChecked = this.tableData.map(item => item.value)
                    }
                }
            },
            indeterminate() {
                return false
                const {tableData, tableChecked} = this
                return (tableData.length && tableChecked.length < tableData.length)
            }
        },
        created() {
            this.printingAllMaterialList()
        },
        methods: {
            printingAllMaterialList() {
                printing_all_material_list(this.merchantDetail.merchantId).then(res => {
                    // this.tableData = res || []
                })
            },
            checkAllChange() {

            }
        }
    }

</script>

<style>

</style>
