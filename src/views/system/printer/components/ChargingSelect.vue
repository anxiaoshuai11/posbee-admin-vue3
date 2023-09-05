<template>
    <div class="w-100">
        <div class="pb-20 font-weight-bold">{{ $t('charge') }}</div>
        <div class="line"></div>
        <div class="p-20 bg-FAFAFA mt-24 user-select-none">
            <b-form-checkbox
                v-model="isCheckAll"
                @change="checkAllChangeFun"
                :indeterminate="indeterminate"
            >{{$t('allCharge')}}
            </b-form-checkbox>
        </div>
        <div class="line bg-FAFAFA"></div>
        <vue-perfect-scrollbar :settings="{maxScrollbarLength: 150}" style="height: 60vh">
            <div class="px-40 bg-FAFAFA py-20" v-for="(charging, charIndex) in tableData" :key="charIndex">
                <b-form-checkbox
                    v-model="tableChecked"
                    :value="charging.id"
                >{{charging.name}}
                </b-form-checkbox>
                <div class="pl-40 d-flex flex-wrap">
                    <span
                        class="mr-32 mt-20"
                        v-for="(option, opIndex) in charging.optionList"
                        :key="opIndex"
                    >{{option.name}}
                    </span>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
    import {printing_all_material_list} from '@/api/modules/printer'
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
            ...mapState('printer', ['schemeDetail', 'submitParams']),
            isCheckAll: {
                get() {
                    return this.tableData.length === this.tableChecked.length
                },
                set(val) {
                    if(val) {
                        this.tableChecked = val ? this.tableData.map(item => item.id) : []
                    }
                }
            },
            indeterminate() {
                const {tableData, tableChecked} = this
                return Boolean(tableChecked.length !== 0 && tableChecked.length < tableData.length)
            }
        },
        watch: {
            schemeDetail: {
                handler(newVal) {
                    this.tableChecked = newVal.materialIds || []
                },
                deep: true
            },
            tableChecked(newVal) {
                let assPrintingDTO = this.submitParams?.assPrintingDTO || {}
                assPrintingDTO.materialIds = newVal
                //判断方案类型，如果是前台打印，则mealIds为空
                if(this.schemeDetail.type === 1) {
                    assPrintingDTO.mealIds = []
                }
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    assPrintingDTO
                })
            }
        },
        created() {
            printing_all_material_list(this.merchantDetail.merchantId).then(res => {
                this.tableData = res || []
            })
        },
        methods: {
            checkAllChangeFun(val) {
                if(!val) {
                    this.tableChecked = []
                }
            }
        }
    }

</script>

<style>

</style>
