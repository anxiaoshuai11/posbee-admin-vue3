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
                    :checked="charging.check"
                    :indeterminate="setIndeterminate(charging.optionList)"
                    @change="(check) => checkChargingFun(check, charging)"
                >{{ charging.name }}
                </b-form-checkbox>
                <div class="pl-40 d-flex flex-wrap">
                    <b-form-checkbox
                        class="mt-20"
                        v-model="optionChecked"
                        :value="option.id"
                        :key="opIndex"
                        @change="(val) => optionChecked=val"
                        v-for="(option, opIndex) in charging.optionList"
                    >
                        <span class="mr-32">{{ option.name }}</span>
                    </b-form-checkbox>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
import { printing_all_material_list } from '@/api/modules/printer'
import { mapState } from 'vuex'

export default {
    data() {
        return {
            tableData: [],
            optionChecked: [],
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['schemeDetail', 'submitParams']),
        isCheckAll: {
            get() {
                return this.tableData.every(item=>item.check===true)
            },
            set(val) {
                if(val){
                    this.tableData.map(item=>{
                        this.checkChargingFun(true,item)
                    })
                }
            }
        },
        indeterminate() {
            const {
                tableData,
                isCheckAll
            } = this
            return Boolean(!isCheckAll && tableData.some(item=>item.check===true))
        },
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                console.log(newVal.materialOptionIds)
                this.optionChecked = newVal.materialOptionIds || []
            },
            deep: true
        },
        optionChecked(newVal) {
            this.tableData=this.tableData.map(item=>{
                if(item.optionList.every(option=>newVal.indexOf(option.id)!==-1)){
                    item.check = true
                }
                if(item.optionList.every(option=>newVal.indexOf(option.id)===-1)){
                    item.check = false
                }
                return item
            })
            let assPrintingDTO = this.submitParams?.assPrintingDTO || {}
            assPrintingDTO.materialOptionsIds = newVal
            //判断方案类型，如果是前台打印，则mealIds为空
            if (this.schemeDetail.type === 1) {
                assPrintingDTO.mealIds = []
            }
            this.$store.commit('printer/SUBMIT_PARAMS', {
                assPrintingDTO
            })
        }
    },
    created() {
        printing_all_material_list(this.merchantDetail.merchantId)
            .then(res => {
                this.tableData = res || []
            })
    },
    methods: {
        checkAllChangeFun(val) {
            if (!val) {
                this.optionChecked = []
            }
        },
        setIndeterminate(optionList) {
            const {optionChecked} = this
            if(optionList.every((item)=>optionChecked.includes(item.id))){
                return false
            }
            return optionList.some((item)=>optionChecked.includes(item.id))
        },
        checkChargingFun(check, charging) {
            const {optionList} = charging
            if(check){
                optionList.forEach((item)=>{
                    if(this.optionChecked.indexOf(item.id)===-1){
                        this.optionChecked.push(item.id)
                    }
                })
            }else {
                optionList.forEach((item)=>{
                    const index=this.optionChecked.indexOf(item.id)
                    if(index!==-1){
                        this.optionChecked.splice(index,1)
                    }
                })
            }
        }
    }
}

</script>

<style>

</style>
